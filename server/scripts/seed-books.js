// Imports all books from server/data/books.json into MongoDB and gives each a unique bookId.
// Usage (from the server folder):  npm run seed
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { seedBooks, cleanTitle } from "../src/lib/books.js";
import { Book } from "../src/models/Book.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] || path.resolve(here, "../data/books.json");

await connectDB();
const catalog = JSON.parse(fs.readFileSync(file, "utf8"));
const result = await seedBooks(catalog);
console.log(`Books: ${result.created} new, ${result.updated} updated, ${result.total} in catalog.`);

// Write a list of ids so you know how to name the PDF files
const list = await Book.find({}, { bookId: 1, number: 1, slug: 1, title: 1, _id: 0 }).sort({ number: 1, bookId: 1 }).lean();
const out = path.resolve(here, "../book-ids.csv");
fs.writeFileSync(
  out,
  "bookId,number,slug,title\n" +
    list.map((b) => [b.bookId, b.number, b.slug, `"${cleanTitle(b.title).replace(/"/g, '""')}"`].join(",")).join("\n")
);
console.log("Book id list written to", out);
await mongoose.disconnect();
