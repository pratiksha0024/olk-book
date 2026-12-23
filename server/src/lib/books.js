import { Book } from "../models/Book.js";
import { savePdf, deletePdf } from "./db.js";

export const cleanTitle = (t = "") => t.replace(/^\((?:\d{4}\s*)?E\s*Book\s*\d+\)\s*/i, "").trim() || "Untitled";

/** Fields of a book that the website receives (never the PDF location) */
export const publicBook = (b) => ({
  bookId: b.bookId,
  slug: b.slug,
  number: b.number ?? null,
  title: b.title,
  image: b.image || "",
  price: b.price ?? null,
  oldPrice: b.oldPrice ?? null,
  description: b.description || "",
  shortDescription: b.shortDescription || "",
  language: b.language || "",
  categories: b.categories || [],
  onSale: !!b.onSale,
  totalSales: b.totalSales || 0,
});

/** Turns catalog input into the fields we save */
export const bookFields = (b, index) => {
  const f = {};
  if (b.title !== undefined) f.title = String(b.title || "Untitled");
  if (b.number !== undefined) f.number = b.number === null || b.number === "" ? null : Number(b.number);
  if (b.price !== undefined) f.price = Number(b.price) || 0;
  if (b.oldPrice !== undefined) f.oldPrice = b.oldPrice === null || b.oldPrice === "" ? null : Number(b.oldPrice);
  for (const k of ["language", "image", "description", "shortDescription"]) if (b[k] !== undefined) f[k] = String(b[k] ?? "");
  if (b.categories !== undefined) f.categories = Array.isArray(b.categories) ? b.categories.map(String) : [];
  if (b.onSale !== undefined) f.onSale = !!b.onSale;
  if (b.totalSales !== undefined) f.totalSales = Number(b.totalSales) || 0;
  if (b.active !== undefined) f.active = !!b.active;
  if (index !== undefined) f.sortOrder = index;
  return f;
};

/** Next free unique id for a book number: OAK-0114, then OAK-0114-2, ... */
export async function nextBookId(number) {
  const base = `OAK-${String(number ?? 0).padStart(4, "0")}`;
  let id = base;
  for (let n = 2; await Book.exists({ bookId: id }); n++) id = `${base}-${n}`;
  return id;
}

/**
 * Gives every book in the catalog a unique bookId (OAK-0001, OAK-0002 ...).
 * If two books share a number, the second becomes OAK-0114-2, etc.
 * Running it again keeps existing ids (matched by slug) and only updates title/price.
 */
export async function seedBooks(catalog) {
  const existing = new Map((await Book.find({}, { slug: 1, bookId: 1 }).lean()).map((b) => [b.slug, b.bookId]));
  const used = new Set(existing.values());
  let created = 0, updated = 0;

  for (const [index, b] of catalog.entries()) {
    let bookId = existing.get(b.slug);
    if (!bookId) {
      const base = `OAK-${String(b.number ?? 0).padStart(4, "0")}`;
      bookId = base;
      for (let n = 2; used.has(bookId); n++) bookId = `${base}-${n}`;
      used.add(bookId);
      created++;
    } else updated++;

    await Book.updateOne(
      { slug: b.slug },
      {
        $set: bookFields(b, index),
        $setOnInsert: { bookId, slug: b.slug, active: true },
      },
      { upsert: true }
    );
  }
  return { created, updated, total: catalog.length };
}

/** Stores the PDF in GridFS and links it to the book (replacing any old PDF) */
export async function attachPdfToBook(book, buffer, originalName, source = {}) {
  if (buffer.subarray(0, 5).toString() !== "%PDF-") throw new Error(`${originalName} is not a valid PDF`);
  const fileName = originalName || `${book.bookId}.pdf`;
  const fileId = await savePdf(buffer, fileName, { bookId: book.bookId, slug: book.slug });
  const old = book.pdf?.fileId;
  book.pdf = {
    fileId,
    fileName,
    size: buffer.length,
    uploadedAt: new Date(),
    driveFileId: source.driveFileId ?? null,
    driveModifiedTime: source.driveModifiedTime ?? null,
  };
  await book.save();
  if (old) await deletePdf(old);
  return book;
}
