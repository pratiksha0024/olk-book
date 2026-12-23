// Uploads every PDF in a folder into MongoDB (GridFS) and links it to its book.
// Name each file by the book's unique id, slug, or number, e.g.:
//   OAK-0001.pdf     OAK-0114-2.pdf     part-1-occult-e-book-1.pdf     12.pdf    12-anything.pdf
// Usage (from the server folder):  npm run upload-pdfs -- /path/to/pdf-folder
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { attachPdfToBook } from "../src/lib/books.js";
import { Book } from "../src/models/Book.js";

const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) {
  console.error("Usage: npm run upload-pdfs -- /path/to/pdf-folder");
  process.exit(1);
}

await connectDB();
const files = fs.readdirSync(dir).filter((f) => /\.pdf$/i.test(f));
let ok = 0;
const skipped = [];

for (const f of files) {
  const base = f.replace(/\.pdf$/i, "");
  let book = await Book.findOne({ bookId: base.toUpperCase() });
  if (!book) book = await Book.findOne({ slug: base });
  if (!book) {
    const m = base.match(/^(\d+)(?:[-_ ].*)?$/);
    if (m) {
      const matches = await Book.find({ number: Number(m[1]) });
      if (matches.length === 1) book = matches[0];
      else if (matches.length > 1) {
        skipped.push(`${f} (number ${m[1]} is used by ${matches.map((b) => b.bookId).join(", ")} — rename the file to one of those ids)`);
        continue;
      }
    }
  }
  if (!book) {
    skipped.push(`${f} (no matching book)`);
    continue;
  }
  try {
    await attachPdfToBook(book, fs.readFileSync(path.join(dir, f)), f);
    console.log(`✓ ${f} → ${book.bookId}`);
    ok++;
  } catch (e) {
    skipped.push(`${f} (${e.message})`);
  }
}

console.log(`\nUploaded ${ok} of ${files.length} PDFs.`);
if (skipped.length) console.log("Skipped:\n  " + skipped.join("\n  "));
await mongoose.disconnect();
