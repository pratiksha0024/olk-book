import { Router } from "express";
import { requireAuth } from "../lib/auth.js";
import { Book } from "../models/Book.js";

// The user's bag: every route here reads/writes the cart stored on the user's account in MongoDB
const r = Router();
r.use(requireAuth);

const view = (user) => ({
  cart: user.cart.map((i) => ({ slug: i.slug, bookId: i.bookId, qty: i.qty })),
  wishlist: user.wishlist,
});

async function findBook(slug) {
  return Book.findOne({ slug: String(slug), active: true });
}

r.get("/", (req, res) => res.json(view(req.user)));

// Add a book (or increase quantity)
r.post("/items", async (req, res) => {
  const book = await findBook(req.body.slug);
  if (!book) return res.status(404).json({ error: "Book not found" });
  const qty = Math.max(1, Number(req.body.qty) || 1);
  const ex = req.user.cart.find((i) => i.bookId === book.bookId);
  if (ex) ex.qty += qty;
  else req.user.cart.push({ bookId: book.bookId, slug: book.slug, qty });
  await req.user.save();
  res.json(view(req.user));
});

// Set quantity
r.patch("/items/:slug", async (req, res) => {
  const item = req.user.cart.find((i) => i.slug === req.params.slug);
  if (!item) return res.status(404).json({ error: "Not in cart" });
  item.qty = Math.max(1, Number(req.body.qty) || 1);
  await req.user.save();
  res.json(view(req.user));
});

r.delete("/items/:slug", async (req, res) => {
  req.user.cart = req.user.cart.filter((i) => i.slug !== req.params.slug);
  await req.user.save();
  res.json(view(req.user));
});

r.delete("/", async (req, res) => {
  req.user.cart = [];
  await req.user.save();
  res.json(view(req.user));
});

// Merge a guest cart/wishlist (from before login) into the account
r.post("/merge", async (req, res) => {
  const items = Array.isArray(req.body.cart) ? req.body.cart : [];
  const slugs = [...new Set(items.map((i) => String(i.slug)))];
  const books = await Book.find({ slug: { $in: slugs }, active: true });
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  for (const it of items) {
    const b = bySlug.get(String(it.slug));
    if (!b) continue;
    const ex = req.user.cart.find((i) => i.bookId === b.bookId);
    if (!ex) req.user.cart.push({ bookId: b.bookId, slug: b.slug, qty: Math.max(1, Number(it.qty) || 1) });
  }
  const wl = Array.isArray(req.body.wishlist) ? req.body.wishlist.map(String) : [];
  req.user.wishlist = [...new Set([...req.user.wishlist, ...wl])];
  await req.user.save();
  res.json(view(req.user));
});

// Wishlist toggle
r.post("/wishlist/:slug", async (req, res) => {
  const s = req.params.slug;
  req.user.wishlist = req.user.wishlist.includes(s)
    ? req.user.wishlist.filter((x) => x !== s)
    : [...req.user.wishlist, s];
  await req.user.save();
  res.json(view(req.user));
});

export default r;
