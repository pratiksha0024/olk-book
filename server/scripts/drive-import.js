// Imports the book PDFs from your Google Drive folders into MongoDB (GridFS),
// linking each PDF to its book by the "E Book <number>" in the file name.
//
// Step 1 — scan (reads Drive only, changes nothing):
//     npm run drive:scan
//   Lists every file in the folders (including subfolders), matches it to a book,
//   and writes drive-mapping.csv for you to check.
//
// Step 2 — import (downloads the PDFs and stores them in MongoDB):
//     npm run drive:import
//   Uses drive-mapping.csv. Only rows with action = import are stored.
//   Safe to run again: books that already have the same Drive file are skipped.
//   Add -- --force to download and replace everything again.
//
// Needs in server/.env:  GOOGLE_API_KEY  (and optionally DRIVE_FOLDER_IDS)
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { attachPdfToBook, cleanTitle } from "../src/lib/books.js";
import { Book } from "../src/models/Book.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const MAPPING = path.resolve(here, "../drive-mapping.csv");
const MISSING = path.resolve(here, "../drive-missing-books.csv");

const mode = process.argv[2];
const force = process.argv.includes("--force");
const API_KEY = process.env.GOOGLE_API_KEY;
const FOLDERS = (process.env.DRIVE_FOLDER_IDS ||
  "1JEFvBoxenllXYq36J0DWp4roQ5GnpQYo,1qFyzYJ7jGplTAZiJEEjRId70ec-YyHTG")
  .split(",").map((s) => s.trim()).filter(Boolean);

const FOLDER = "application/vnd.google-apps.folder";
const SHORTCUT = "application/vnd.google-apps.shortcut";
const GOOGLE_NATIVE = /^application\/vnd\.google-apps\.(document|presentation|spreadsheet|drawing)$/;
const PDF = "application/pdf";

if (!["scan", "import"].includes(mode)) {
  console.log("Usage:\n  npm run drive:scan\n  npm run drive:import   (add -- --force to replace everything)");
  process.exit(1);
}
if (!API_KEY) {
  console.error("GOOGLE_API_KEY is missing in server/.env. See README → 'Import PDFs from Google Drive'.");
  process.exit(1);
}

// ---------- Google Drive ----------
const DRIVE = "https://www.googleapis.com/drive/v3";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function driveFetch(url, { binary = false } = {}) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url).catch((e) => ({ ok: false, status: 0, _err: e }));
    if (res.ok) return binary ? Buffer.from(await res.arrayBuffer()) : res.json();
    const retry = res.status === 0 || res.status === 429 || res.status >= 500 || res.status === 403;
    let msg = res._err?.message || `HTTP ${res.status}`;
    if (res.status) {
      const body = await res.text().catch(() => "");
      try { msg = JSON.parse(body).error.message || msg; } catch { if (body) msg = body.slice(0, 200); }
    }
    // 403 is retried only when it is a rate limit
    if (!retry || attempt >= 5 || (res.status === 403 && !/rate|quota|limit/i.test(msg))) throw new Error(msg);
    await sleep(1000 * 2 ** attempt);
  }
}

async function listChildren(folderId) {
  const out = [];
  let pageToken = "";
  do {
    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent("nextPageToken, files(id, name, mimeType, size, modifiedTime, shortcutDetails)");
    const data = await driveFetch(
      `${DRIVE}/files?q=${q}&fields=${fields}&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true` +
        `&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`
    );
    out.push(...data.files);
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return out;
}

/** Every file under the folders (subfolders included), each listed once */
async function listAllFiles(rootIds) {
  const seenFolders = new Set();
  const files = new Map();
  const queue = rootIds.map((id) => ({ id, path: "" }));
  while (queue.length) {
    const { id, path: p } = queue.shift();
    if (seenFolders.has(id)) continue;
    seenFolders.add(id);
    let children;
    try {
      children = await listChildren(id);
    } catch (e) {
      console.error(`  ! Could not open folder ${p || id}: ${e.message}`);
      continue;
    }
    process.stdout.write(`\r  Folders read: ${seenFolders.size}, files found: ${files.size}   `);
    for (const f of children) {
      let item = f;
      if (f.mimeType === SHORTCUT && f.shortcutDetails) {
        item = { ...f, id: f.shortcutDetails.targetId, mimeType: f.shortcutDetails.targetMimeType };
      }
      if (item.mimeType === FOLDER) queue.push({ id: item.id, path: `${p}${item.name.trim()}/` });
      else if (!files.has(item.id)) files.set(item.id, { ...item, folder: p });
    }
  }
  process.stdout.write("\n");
  return [...files.values()];
}

async function downloadFile(row) {
  if (GOOGLE_NATIVE.test(row.mimeType)) {
    // Google Docs/Slides: export as PDF (Google allows this up to about 10 MB)
    return driveFetch(`${DRIVE}/files/${row.driveFileId}/export?mimeType=${encodeURIComponent(PDF)}&key=${API_KEY}`, { binary: true });
  }
  return driveFetch(`${DRIVE}/files/${row.driveFileId}?alt=media&supportsAllDrives=true&key=${API_KEY}`, { binary: true });
}

// ---------- matching ----------
const DEVANAGARI_DIGITS = "०१२३४५६७८९";
const toAsciiDigits = (s) => s.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));

/** "2024 E Book 13 ..." → 13 */
function bookNumberFrom(name) {
  const m = toAsciiDigits(name).match(/E[\s._-]*Book[\s._-]*(\d{1,4})/i);
  return m ? Number(m[1]) : null;
}

const STOP = new Set(["e", "book", "ebook", "pdf", "ai", "edn", "working", "final", "share", "new", "docx", "copy"]);
const tokens = (s) =>
  new Set(
    toAsciiDigits(String(s).toLowerCase())
      .replace(/\.pdf$/, "")
      .split(/[^\p{L}\p{M}\p{N}]+/u)
      .filter((t) => t && !STOP.has(t) && !/^20\d\d$/.test(t))
  );
function similarity(fileName, bookTitle) {
  const a = tokens(fileName);
  const b = tokens(cleanTitle(bookTitle));
  if (!b.size) return 0;
  let hit = 0;
  for (const t of b) if (a.has(t)) hit++;
  return hit / b.size;
}

const isPdfLike = (f) => f.mimeType === PDF || /\.pdf$/i.test(f.name) || GOOGLE_NATIVE.test(f.mimeType);

// ---------- CSV ----------
const csvCell = (v) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const writeCsv = (file, header, rows) =>
  fs.writeFileSync(file, "\uFEFF" + [header, ...rows.map((r) => header.map((h) => r[h]))].map((r) => r.map(csvCell).join(",")).join("\r\n"));

function readCsv(file) {
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [header, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const mb = (n) => (Number(n || 0) / 1024 / 1024).toFixed(1);

// ---------- scan ----------
async function scan() {
  console.log(`Reading Google Drive folders: ${FOLDERS.join(", ")}`);
  const files = await listAllFiles(FOLDERS);
  const books = await Book.find({}, { bookId: 1, number: 1, title: 1, language: 1, pdf: 1 }).lean();
  if (!books.length) throw new Error("No books in MongoDB yet. Run  npm run seed  first.");
  const byNumber = new Map();
  for (const b of books) {
    if (b.number == null) continue;
    if (!byNumber.has(b.number)) byNumber.set(b.number, []);
    byNumber.get(b.number).push(b);
  }

  const rows = files.map((f) => {
    const number = bookNumberFrom(f.name);
    const row = {
      action: "skip",
      status: "",
      bookIds: "",
      number: number ?? "",
      bookTitle: "",
      fileName: f.name,
      folder: f.folder,
      sizeMB: f.size ? mb(f.size) : "",
      mimeType: f.mimeType,
      modifiedTime: f.modifiedTime,
      driveFileId: f.id,
      _score: 0,
    };
    if (!isPdfLike(f)) { row.status = "not a PDF"; return row; }
    if (number == null) { row.status = "no 'E Book <number>' in name"; return row; }
    const candidates = byNumber.get(number) || [];
    if (!candidates.length) { row.status = `no book number ${number} in the shop`; return row; }

    let chosen = candidates;
    if (candidates.length > 1) {
      const sameTitle = new Set(candidates.map((b) => cleanTitle(b.title))).size === 1;
      if (!sameTitle) {
        const scored = candidates.map((b) => ({ b, s: similarity(f.name, b.title) })).sort((x, y) => y.s - x.s);
        if (scored[0].s > 0 && scored[0].s > scored[1].s) chosen = [scored[0].b];
        else {
          row.status = `CHECK: book number ${number} is used by ${candidates.map((b) => b.bookId).join(" and ")}. Put the right one in bookIds and set action to import`;
          row.bookTitle = candidates.map((b) => `${b.bookId}: ${cleanTitle(b.title)}`).join(" | ");
          return row;
        }
      }
    }
    row.bookIds = chosen.map((b) => b.bookId).join(";");
    row.bookTitle = cleanTitle(chosen[0].title);
    row._score = similarity(f.name, chosen[0].title);
    row.status = GOOGLE_NATIVE.test(f.mimeType) ? "matched (Google Doc, will be converted to PDF)" : "matched";
    row.action = "import";
    return row;
  });

  // If several files match the same book, import only the best one
  const byBook = new Map();
  for (const r of rows.filter((r) => r.action === "import")) {
    if (!byBook.has(r.bookIds)) byBook.set(r.bookIds, []);
    byBook.get(r.bookIds).push(r);
  }
  for (const group of byBook.values()) {
    if (group.length < 2) continue;
    group.sort(
      (a, b) =>
        (b.mimeType === PDF) - (a.mimeType === PDF) ||
        b._score - a._score ||
        String(b.modifiedTime).localeCompare(String(a.modifiedTime))
    );
    for (const r of group.slice(1)) {
      r.action = "skip";
      r.status = `duplicate: another file for ${r.bookIds} is imported instead (${group[0].fileName})`;
    }
  }

  const order = { import: 0, skip: 1 };
  rows.sort((a, b) => order[a.action] - order[b.action] || (Number(a.number) || 9999) - (Number(b.number) || 9999));
  const header = ["action", "status", "bookIds", "number", "bookTitle", "fileName", "folder", "sizeMB", "mimeType", "modifiedTime", "driveFileId"];
  writeCsv(MAPPING, header, rows);

  // Books that got no PDF
  const covered = new Set(rows.filter((r) => r.action === "import").flatMap((r) => r.bookIds.split(";")));
  const missing = books.filter((b) => !covered.has(b.bookId)).sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
  writeCsv(MISSING, ["bookId", "number", "title", "hasPdfAlready"], missing.map((b) => ({
    bookId: b.bookId, number: b.number, title: cleanTitle(b.title), hasPdfAlready: b.pdf?.fileId ? "yes" : "no",
  })));

  const toImport = rows.filter((r) => r.action === "import");
  const totalBytes = files.filter((f) => toImport.some((r) => r.driveFileId === f.id)).reduce((s, f) => s + Number(f.size || 0), 0);
  const count = (re) => rows.filter((r) => re.test(r.status)).length;
  console.log(`
Files found:            ${files.length}
Will import:            ${toImport.length} PDFs → ${covered.size} books  (~${mb(totalBytes)} MB)
Need your check:        ${count(/^CHECK/)}   (same book number used twice in the shop)
Duplicates skipped:     ${count(/^duplicate/)}
Not a PDF (skipped):    ${count(/^not a PDF/)}
No book number in name: ${count(/^no 'E Book/)}
Number not in shop:     ${count(/^no book number/)}
Books with no PDF:      ${missing.length}  (see ${path.basename(MISSING)})

Mapping written to ${MAPPING}
Open it in Excel, check it, change 'action' or 'bookIds' where needed, save as CSV, then run:  npm run drive:import`);
  if (totalBytes > 450 * 1024 * 1024) {
    console.log(`
⚠ About ${mb(totalBytes)} MB of PDFs. A FREE MongoDB Atlas cluster holds only 512 MB in total,
  so the import will stop when it is full. Use an Atlas Flex cluster (5 GB) or a dedicated M10+ cluster.`);
  }
}

// ---------- import ----------
async function runImport() {
  if (!fs.existsSync(MAPPING)) throw new Error("drive-mapping.csv not found. Run  npm run drive:scan  first.");
  const rows = readCsv(MAPPING).filter((r) => r.action?.toLowerCase() === "import" && r.bookIds && r.driveFileId);
  console.log(`${rows.length} files to import${force ? " (force: replacing existing PDFs)" : ""}\n`);

  let done = 0, skipped = 0, failed = 0;
  const failures = [];
  for (const [i, row] of rows.entries()) {
    const label = `[${i + 1}/${rows.length}] ${row.bookIds}`;
    const ids = row.bookIds.split(/[;|\s]+/).filter(Boolean);
    const books = await Book.find({ bookId: { $in: ids } });
    const unknown = ids.filter((id) => !books.some((b) => b.bookId === id));
    if (unknown.length) {
      console.log(`${label}  ✗ unknown bookId ${unknown.join(", ")}`);
      failed++; failures.push({ ...row, error: `unknown bookId ${unknown.join(", ")}` });
      continue;
    }
    const todo = force
      ? books
      : books.filter((b) => !(b.pdf?.fileId && b.pdf.driveFileId === row.driveFileId && b.pdf.driveModifiedTime === row.modifiedTime));
    if (!todo.length) { console.log(`${label}  – already imported`); skipped++; continue; }

    try {
      process.stdout.write(`${label}  downloading ${row.sizeMB || "?"} MB … `);
      const buf = await downloadFile(row);
      if (buf.subarray(0, 5).toString() !== "%PDF-") throw new Error("downloaded file is not a PDF");
      const fileName = /\.pdf$/i.test(row.fileName) ? row.fileName : `${row.fileName}.pdf`;
      for (const book of todo) {
        await attachPdfToBook(book, buf, fileName, { driveFileId: row.driveFileId, driveModifiedTime: row.modifiedTime });
      }
      console.log(`✓ stored (${mb(buf.length)} MB)`);
      done++;
    } catch (e) {
      const msg = e.message || String(e);
      console.log(`✗ ${msg}`);
      failed++; failures.push({ ...row, error: msg });
      if (/space quota|over your space|storage/i.test(msg)) {
        console.log("\nMongoDB is full (storage limit reached). Upgrade the Atlas cluster, then run  npm run drive:import  again — it continues where it stopped.");
        break;
      }
    }
  }

  if (failures.length) {
    const file = path.resolve(here, "../drive-import-errors.csv");
    writeCsv(file, ["bookIds", "fileName", "driveFileId", "error"], failures);
    console.log(`\nErrors saved to ${file}`);
  }
  const withPdf = await Book.countDocuments({ "pdf.fileId": { $ne: null } });
  const total = await Book.countDocuments();
  console.log(`\nImported: ${done}   Already there: ${skipped}   Failed: ${failed}`);
  console.log(`Books with a PDF in MongoDB: ${withPdf} of ${total}`);
}

// ---------- run ----------
try {
  await connectDB();
  if (mode === "scan") await scan();
  else await runImport();
} catch (e) {
  console.error("\nError:", e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
