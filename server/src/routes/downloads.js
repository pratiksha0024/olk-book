import { Router } from "express";
import { Book } from "../models/Book.js";
import { User } from "../models/User.js";
import { pdfBucket } from "../lib/db.js";
import { requireAuth, signDownloadToken, verifyToken } from "../lib/auth.js";
import { cleanTitle } from "../lib/books.js";

const r = Router();

// Books the signed-in user has bought (their library)
r.get("/library", requireAuth, async (req, res) => {
  const books = await Book.find({ bookId: { $in: req.user.purchasedBooks } }).lean();
  res.json({
    books: books.map((b) => ({
      bookId: b.bookId,
      slug: b.slug,
      title: cleanTitle(b.title),
      image: b.image,
      hasPdf: !!b.pdf?.fileId,
      // short-lived link the browser can open directly
      downloadUrl: b.pdf?.fileId
        ? `/api/downloads/${encodeURIComponent(b.bookId)}?token=${signDownloadToken(req.user._id, b.bookId, 1)}`
        : null,
    })),
  });
});

// Download a purchased book's PDF. Needs a download token (from email or library) for that user + book.
r.get("/:bookId", async (req, res) => {
  try {
    const payload = verifyToken(String(req.query.token || ""));
    if (payload.typ !== "download" || payload.bookId !== req.params.bookId) throw new Error();
    const user = await User.findById(payload.sub).lean();
    if (!user || !user.purchasedBooks.includes(req.params.bookId)) {
      return res.status(403).send("You have not purchased this book.");
    }
    const book = await Book.findOne({ bookId: req.params.bookId }).lean();
    if (!book?.pdf?.fileId) return res.status(404).send("PDF not available yet. We will email it to you shortly.");

    const name = `${book.bookId}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
    if (book.pdf.size) res.setHeader("Content-Length", book.pdf.size);
    pdfBucket()
      .openDownloadStream(book.pdf.fileId)
      .on("error", () => res.status(404).end())
      .pipe(res);
  } catch {
    res.status(401).send("This download link is invalid or has expired. Sign in to your account to download again.");
  }
});

export default r;
