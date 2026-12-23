import mongoose from "mongoose";

let bucket = null;

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error("MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.");
  await mongoose.connect(uri);
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: "bookPdfs" });
  console.log("MongoDB connected:", mongoose.connection.name);
  return mongoose.connection;
}

/** GridFS bucket where all book PDFs are stored */
export function pdfBucket() {
  if (!bucket) throw new Error("Database not connected");
  return bucket;
}

/** Read a whole PDF from GridFS into a Buffer */
export function readPdf(fileId) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    pdfBucket()
      .openDownloadStream(fileId)
      .on("data", (c) => chunks.push(c))
      .on("error", reject)
      .on("end", () => resolve(Buffer.concat(chunks)));
  });
}

/** Save a PDF Buffer to GridFS, returns the new file id */
export function savePdf(buffer, fileName, metadata = {}) {
  return new Promise((resolve, reject) => {
    const up = pdfBucket().openUploadStream(fileName, {
      metadata: { contentType: "application/pdf", ...metadata },
    });
    up.on("error", reject);
    up.on("finish", () => resolve(up.id));
    up.end(buffer);
  });
}

export async function deletePdf(fileId) {
  try {
    await pdfBucket().delete(fileId);
  } catch {
    /* already gone */
  }
}
