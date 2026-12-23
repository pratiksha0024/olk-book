import { Router } from "express";
import multer from "multer";
import { requireAdmin } from "../lib/auth.js";
import { Book } from "../models/Book.js";
import { deletePdf } from "../lib/db.js";
import { attachPdfToBook, bookFields, nextBookId, publicBook } from "../lib/books.js";

const r = Router();
r.use(requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    cb(null, file.mimetype === "application/pdf" || /\.pdf$/i.test(file.originalname)),
});

// List all books with their unique id and whether a PDF is uploaded
r.get("/books", async (_req, res) => {
  const books = await Book.find({}, { bookId: 1, slug: 1, number: 1, title: 1, price: 1, pdf: 1 })
    .sort({ number: 1, bookId: 1 })
    .lean();
  res.json({
    total: books.length,
    withPdf: books.filter((b) => b.pdf?.fileId).length,
    books: books.map((b) => ({
      bookId: b.bookId,
      number: b.number,
      slug: b.slug,
      title: b.title,
      price: b.price,
      pdf: b.pdf?.fileId ? { fileName: b.pdf.fileName, size: b.pdf.size, uploadedAt: b.pdf.uploadedAt } : null,
    })),
  });
});

// Add a new book: POST /api/admin/books  { title, number, price, slug?, oldPrice, language, image, description, categories }
r.post("/books", async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.title || b.price === undefined) return res.status(400).json({ error: "title and price are required" });
    const slug = String(b.slug || "").trim() ||
      String(b.title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) + `-${Date.now().toString(36)}`;
    if (await Book.exists({ slug })) return res.status(409).json({ error: "A book with this slug already exists" });
    const last = await Book.findOne({}, { sortOrder: 1 }).sort({ sortOrder: -1 }).lean();
    const book = await Book.create({
      ...bookFields(b, (last?.sortOrder ?? -1) + 1),
      slug,
      bookId: await nextBookId(b.number),
      active: true,
    });
    res.status(201).json({ book: { ...publicBook(book), active: book.active } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Edit a book (price, title, description, hide with active:false ...): PATCH /api/admin/books/OAK-0001
r.patch("/books/:bookId", async (req, res) => {
  const { bookId, slug, pdf, _id, ...rest } = req.body || {};
  const book = await Book.findOneAndUpdate({ bookId: req.params.bookId }, { $set: bookFields(rest) }, { new: true });
  if (!book) return res.status(404).json({ error: "Unknown bookId" });
  res.json({ book: { ...publicBook(book), active: book.active } });
});

// Upload / replace the PDF of one book: POST /api/admin/books/OAK-0001/pdf  (form field "pdf")
r.post("/books/:bookId/pdf", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Send the PDF in a form field named 'pdf'" });
    const book = await Book.findOne({ bookId: req.params.bookId });
    if (!book) return res.status(404).json({ error: "Unknown bookId" });
    await attachPdfToBook(book, req.file.buffer, req.file.originalname);
    res.json({ ok: true, bookId: book.bookId, pdf: book.pdf });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

r.delete("/books/:bookId/pdf", async (req, res) => {
  const book = await Book.findOne({ bookId: req.params.bookId });
  if (!book) return res.status(404).json({ error: "Unknown bookId" });
  if (book.pdf?.fileId) await deletePdf(book.pdf.fileId);
  book.pdf = { fileId: null, fileName: null, size: 0, uploadedAt: null, driveFileId: null, driveModifiedTime: null };
  await book.save();
  res.json({ ok: true });
});

export default r;
