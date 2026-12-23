import { Book } from "../models/Book.js";
import { User } from "../models/User.js";
import { readPdf } from "./db.js";
import { sendMail } from "./mailer.js";
import { signDownloadToken } from "./auth.js";
import { cleanTitle } from "./books.js";

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const safeName = (s) => s.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);

/**
 * Emails the purchased books' PDFs to the order's account email.
 * Each book's PDF is found in MongoDB by its unique bookId.
 * Small PDFs are attached; if they exceed MAX_ATTACH_MB, a secure download link is sent instead.
 */
export async function deliverOrder(order) {
  if (order.status !== "paid") throw new Error("Order is not paid");
  if (order.emailStatus === "sent") return { alreadySent: true };

  const user = await User.findById(order.user);
  if (!user) throw new Error("User not found for order");
  const to = user.email; // always the email of the account that bought the books

  const maxBytes = Number(process.env.MAX_ATTACH_MB || 15) * 1024 * 1024;
  const apiUrl = (process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, "");

  const bookIds = [...new Set(order.items.map((i) => i.bookId))];
  const books = await Book.find({ bookId: { $in: bookIds } });
  const byId = new Map(books.map((b) => [b.bookId, b]));

  const attachments = [];
  const links = [];
  let used = 0;

  for (const item of order.items) {
    const book = byId.get(item.bookId);
    const label = `${item.title || (book ? cleanTitle(book.title) : item.bookId)}`;
    if (!book?.pdf?.fileId) {
      item.delivery = "missing";
      continue;
    }
    const size = book.pdf.size || 0;
    if (used + size <= maxBytes) {
      const content = await readPdf(book.pdf.fileId);
      attachments.push({
        filename: `${book.bookId} - ${safeName(book.pdf.fileName?.replace(/\.pdf$/i, "") || cleanTitle(book.title))}.pdf`,
        content,
        contentType: "application/pdf",
      });
      used += content.length;
      item.delivery = "attached";
    } else {
      const token = signDownloadToken(user._id, book.bookId);
      links.push({ title: label, url: `${apiUrl}/api/downloads/${encodeURIComponent(book.bookId)}?token=${token}` });
      item.delivery = "link";
    }
  }

  const statusText = { attached: "Attached as PDF", link: "Download link below", missing: "Will be emailed shortly" };

  const html = `
<div style="font-family:Georgia,serif;background:#ffffff;padding:24px;color:#2b2b2b">
  <h1 style="color:#7a1f1f;font-size:24px;margin:0 0 8px">Thank you for your purchase!</h1>
  <p style="margin:0 0 16px">Namaste ${esc(user.name || order.customer?.name || "Reader")}, your e-book${order.items.length > 1 ? "s are" : " is"} below.</p>
  <table style="border-collapse:collapse;width:100%;margin:0 0 16px;font-size:14px">
    <tr style="background:#f6efe6;color:#7a1f1f">
      <th align="left" style="padding:8px;border:1px solid #e5d8c5">Book ID</th>
      <th align="left" style="padding:8px;border:1px solid #e5d8c5">Title</th>
      <th align="left" style="padding:8px;border:1px solid #e5d8c5">Delivery</th>
    </tr>
    ${order.items
      .map(
        (i) => `<tr>
      <td style="padding:8px;border:1px solid #e5d8c5">${esc(i.bookId)}</td>
      <td style="padding:8px;border:1px solid #e5d8c5">${esc(i.title || "")}</td>
      <td style="padding:8px;border:1px solid #e5d8c5">${statusText[i.delivery] || ""}</td>
    </tr>`
      )
      .join("")}
  </table>
  ${
    links.length
      ? `<p style="margin:0 0 8px"><strong>Download links</strong> (valid for 30 days):</p><ul>${links
          .map((l) => `<li><a href="${esc(l.url)}">${esc(l.title)}</a></li>`)
          .join("")}</ul>`
      : ""
  }
  <p style="margin:16px 0 0;font-size:13px;color:#666">Order: ${esc(order.razorpayOrderId || order._id.toString())} · Amount: ₹${order.amount}</p>
  <p style="margin:4px 0 0;font-size:13px;color:#666">You can also download your books any time from "My Account" on our website.</p>
</div>`;

  try {
    await sendMail({
      to,
      subject: `Your e-book${order.items.length > 1 ? "s" : ""} from Alka Oak E-Book Shoppe`,
      html,
      attachments,
    });
    order.emailStatus = "sent";
    order.emailSentAt = new Date();
    order.emailError = null;
  } catch (err) {
    order.emailStatus = "failed";
    order.emailError = err.message;
    console.error("Email failed for order", order._id.toString(), err.message);
  }
  order.markModified("items");
  await order.save();
  return { emailStatus: order.emailStatus, attached: attachments.length, links: links.length, to };
}

export async function sendPaymentFailedEmail(order, reason = "Razorpay could not complete the payment") {
  const user = await User.findById(order.user);
  if (!user) return { emailStatus: "failed", to: null };
  const html = `
<div style="font-family:Georgia,serif;background:#ffffff;padding:24px;color:#2b2b2b">
  <h1 style="color:#7a1f1f;font-size:24px;margin:0 0 8px">Payment Failed</h1>
  <p>Your payment for order <strong>${esc(order.razorpayOrderId || order._id.toString())}</strong> was not completed.</p>
  <p style="font-size:13px;color:#666">${esc(reason)}. No e-book has been delivered. You may retry checkout from your account.</p>
</div>`;
  try {
    await sendMail({
      to: user.email,
      subject: "Payment Failed - Alka Oak E-Book Shoppe",
      html,
      attachments: [],
    });
    return { emailStatus: "sent", to: user.email };
  } catch (err) {
    console.error("Failed-payment email failed for order", order._id.toString(), err.message);
    return { emailStatus: "failed", to: user.email, error: err.message };
  }
}
