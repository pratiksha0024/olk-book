import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    // Unique id for every book. Purchases, carts and PDFs are all linked by this id.
    bookId: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    number: { type: Number, index: true },
    title: { type: String, required: true }, // as shown on the site, e.g. "(E Book 1) ..."
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null },
    language: { type: String, default: "", index: true },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    categories: { type: [String], default: [], index: true },
    onSale: { type: Boolean, default: false },
    totalSales: { type: Number, default: 0 },
    sortOrder: { type: Number, default: 0 }, // keeps the original catalog order
    // The PDF itself lives in MongoDB GridFS (bucket "bookPdfs"); this is its file id
    pdf: {
      fileId: { type: mongoose.Schema.Types.ObjectId, default: null },
      fileName: { type: String, default: null },
      size: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null },
      // where the PDF came from (filled by the Google Drive import)
      driveFileId: { type: String, default: null },
      driveModifiedTime: { type: String, default: null },
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Book = mongoose.model("Book", bookSchema);
