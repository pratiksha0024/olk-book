# Alka Oak's E-Book Shoppy — MongoDB version

The site now runs on **MongoDB** instead of Supabase:

| What | Where it is stored in MongoDB |
|---|---|
| User accounts (name, email, **bcrypt-hashed** password) | `users` collection |
| Each user's bag (cart) and wishlist | inside the user's document (`users.cart`, `users.wishlist`) |
| Books bought by each user | `users.purchasedBooks` (list of book ids) |
| The whole book catalog (title, price, description, image, language, categories…), each book with a **unique `bookId`** (e.g. `OAK-0001`) | `books` collection. The website loads its books from here, not from a file. |
| Book PDFs | GridFS bucket `bookPdfs` (`bookPdfs.files` + `bookPdfs.chunks`), linked from `books.pdf.fileId` |
| Orders and payment status | `orders` collection |

When a user pays, the server checks the Razorpay payment, marks the order paid, adds the books to the user's account, removes them from the bag, and **emails the PDFs to the account's email address**. Each book's PDF is found by its `bookId`. Small PDFs are sent as attachments. If the PDFs are larger than `MAX_ATTACH_MB` (15 MB by default), the email has secure download links instead, valid for 30 days. Users can also download their books any time from **My Account → My Books**.

## Folder layout

```
/            React website (Vite)
/server      Node.js + Express + MongoDB API
```

## 1. Set up the server

```bash
cd server
npm install
cp .env.example .env      # then fill in MongoDB, Razorpay and Resend values
npm run seed              # loads all 241 books from server/data/books.json into MongoDB, each with a unique bookId
```

The website no longer contains the book list. When it opens, it fetches the books from `GET /api/books`, so **you must run `npm run seed` once before the shop shows any books**. After that, MongoDB is the master copy. Change prices or add books in MongoDB (Atlas → Browse Collections → `books`) or with the admin API below. Running `npm run seed` again overwrites the details of the books listed in `books.json` with what that file says, and keeps their ids and PDFs.

`npm run seed` also writes `server/book-ids.csv`, which lists every book's `bookId`, number, slug and title.

## 2. Upload the book PDFs to MongoDB

Put the PDFs in one folder. Name each file by its **bookId** (best), slug or book number:

```
OAK-0001.pdf
OAK-0114-2.pdf                 (books 114, 196 and 233 each appear twice, so use the bookId for those)
part-1-occult-e-book-1.pdf
12.pdf   or   12-anything.pdf
```

Then run:

```bash
npm run upload-pdfs -- /path/to/pdf-folder
```

You can run it again at any time. A new PDF replaces the old one for that book.

You can also upload one PDF over HTTP:

```bash
curl -H "x-admin-key: YOUR_ADMIN_KEY" -F "pdf=@book.pdf" http://localhost:5000/api/admin/books/OAK-0001/pdf
curl -H "x-admin-key: YOUR_ADMIN_KEY" http://localhost:5000/api/admin/books     # which books have PDFs
```

## Import PDFs from Google Drive

The PDFs in your Google Drive folders can be copied into MongoDB automatically. Each file is matched to its book by the **"E Book &lt;number&gt;"** in its name.

**One-time setup: a Google API key (free)**
1. Open https://console.cloud.google.com, sign in, and create a project (any name).
2. Go to **APIs & Services → Library**, search for **Google Drive API** and click **Enable**.
3. Go to **APIs & Services → Credentials → Create credentials → API key**. Copy the key.
   Optional but recommended: edit the key and, under *API restrictions*, allow only "Google Drive API".
4. Put it in `server/.env` as `GOOGLE_API_KEY=...`.
5. Keep the Drive folders shared as **"Anyone with the link – Viewer"**.

**Storage:** the books are about 8 MB each on average, so all of them come to roughly 2 GB. A **free** Atlas cluster holds only 512 MB, so use an Atlas **Flex** cluster (5 GB) or a dedicated M10+ cluster. The scan prints the total size before anything is stored.

**Run it** (in the `server` folder, after `npm run seed`):

```bash
npm run drive:scan      # reads Drive only; writes drive-mapping.csv and drive-missing-books.csv
# open drive-mapping.csv in Excel and check it (see below), save it as CSV
npm run drive:import    # downloads the PDFs and stores them in MongoDB
```

In `drive-mapping.csv`:
- `action` is `import` or `skip`. Change it to control what gets stored.
- `bookIds` is the book the file will be attached to. You can change it, or put two ids separated by `;`.
- Rows whose `status` starts with **CHECK** are files whose book number is used by two books in the shop. Put the right id in `bookIds` and set `action` to `import`.
- When the same book is in several folders, only one copy is imported (a PDF over other formats, then the closest title, then the newest). The others are marked `duplicate`.
- PowerPoint, Word and image files are skipped. Export them to PDF in Drive if you want them sold.
- Google Docs/Slides files are converted to PDF automatically, if Google allows it (up to about 10 MB).

`drive-missing-books.csv` lists the shop's books that got no PDF from Drive.

`npm run drive:import` is safe to run again. Books that already have the same Drive file are skipped, so if it stops (for example the database got full, or the internet dropped), just run it again. After you change a PDF in Drive, run `drive:scan` and `drive:import` again; only the changed files are downloaded. Use `npm run drive:import -- --force` to replace everything.

## Adding or editing books

```bash
# add a new book (it gets the next free id, e.g. OAK-0242)
curl -X POST -H "x-admin-key: YOUR_ADMIN_KEY" -H "Content-Type: application/json" \
  -d '{"number":242,"title":"(E Book 242) New title","price":30,"oldPrice":50,"language":"Marathi","image":"https://...jpg","description":"...","categories":["२. मराठी : शशिकांत ओक यांचे सरमिसळ लेखन"]}' \
  http://localhost:5000/api/admin/books

# change a price, or hide a book from the shop
curl -X PATCH -H "x-admin-key: YOUR_ADMIN_KEY" -H "Content-Type: application/json" -d '{"price":25}'      http://localhost:5000/api/admin/books/OAK-0001
curl -X PATCH -H "x-admin-key: YOUR_ADMIN_KEY" -H "Content-Type: application/json" -d '{"active":false}' http://localhost:5000/api/admin/books/OAK-0001
```

## 3. Run

```bash
# terminal 1
cd server && npm start           # API on http://localhost:5000

# terminal 2 (project root)
npm install
npm run dev                      # website on http://localhost:8080 (forwards /api to the server)
```

For production, host the server somewhere (Render, Railway, a VPS…). Set `VITE_API_URL` in the root `.env` to its address, run `npm run build`, and set `FRONTEND_URL` and `API_PUBLIC_URL` in `server/.env`.

## Email (Resend)

1. Sign up at resend.com and create an API key (Dashboard → API Keys). Put it in `RESEND_API_KEY`.
2. Add and verify your domain (Dashboard → Domains: add the DNS records it shows at your domain provider). Then set `MAIL_FROM`, for example `Alka Oak E-Book Shoppe <books@yourdomain.com>`.
3. Before your domain is verified, you can test with `MAIL_FROM="Alka Oak E-Book Shoppe <onboarding@resend.dev>"`. That test sender only delivers to the email address you signed up to Resend with.

If an email fails, the order shows "failed" in My Account and the reason is saved in the order's `emailError` field in MongoDB. The user can press **Resend email**, and the PDFs can still be downloaded from My Books.

## API summary

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/signup` | `{name, email, password}` → `{token, user}` |
| POST | `/api/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/api/auth/me` | current user |
| GET | `/api/books` | the whole catalog (public) |
| GET | `/api/books/:slug` | one book (public) |
| GET / DELETE | `/api/cart` | read or empty the bag |
| POST | `/api/cart/items` | `{slug, qty}` add to bag |
| PATCH / DELETE | `/api/cart/items/:slug` | change qty / remove |
| POST | `/api/cart/merge` | merge guest cart after login |
| POST | `/api/cart/wishlist/:slug` | toggle wishlist |
| POST | `/api/orders/create` | makes a Razorpay order from the bag (prices come from the database) |
| POST | `/api/orders/verify` | verifies payment, gives the books to the user, emails the PDFs |
| GET | `/api/orders/mine` | user's orders |
| POST | `/api/orders/:id/resend` | resend the delivery email |
| GET | `/api/downloads/library` | user's purchased books with download links |
| GET | `/api/downloads/:bookId?token=…` | PDF download (only for the buyer) |
| GET / POST / PATCH / DELETE | `/api/admin/books…` | list, add, edit books and upload PDFs. Needs the `x-admin-key` header |
