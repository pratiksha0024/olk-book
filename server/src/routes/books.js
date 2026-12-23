import { Router } from "express";
import { Book } from "../models/Book.js";
import { publicBook } from "../lib/books.js";

// Public catalog: the website loads its books from here (MongoDB "books" collection)
const r = Router();

r.get("/", async (_req, res) => {
  const books = await Book.find({ active: true }, { pdf: 0 }).sort({ sortOrder: 1, number: 1 }).lean();
  res.set("Cache-Control", "public, max-age=60");
  res.json({ books: books.map(publicBook) });
});

r.get("/:slug", async (req, res) => {
  const book = await Book.findOne({ slug: req.params.slug, active: true }, { pdf: 0 }).lean();
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json({ book: publicBook(book) });
});

export default r;
