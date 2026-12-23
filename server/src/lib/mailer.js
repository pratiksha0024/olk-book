import { Resend } from "resend";

let client = null;

function getClient() {
  if (client) return client;
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set in server/.env");
  client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

/**
 * Sends an email through Resend.
 * opts: { to, subject, html, attachments: [{ filename, content: Buffer, contentType }] }
 */
export async function sendMail({ to, subject, html, attachments = [] }) {
  const from = process.env.MAIL_FROM;
  if (!from) throw new Error("MAIL_FROM is not set in server/.env");

  const payload = {
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
    attachments: attachments.map((a) => ({
      filename: a.filename,
      content: Buffer.isBuffer(a.content) ? a.content.toString("base64") : a.content,
      ...(a.contentType ? { contentType: a.contentType } : {}),
    })),
  };
  if (process.env.MAIL_REPLY_TO) payload.replyTo = process.env.MAIL_REPLY_TO;

  // Test mode: build the email but don't send it
  if (process.env.MAIL_DRY_RUN === "true") {
    console.log(`[mail dry-run] to=${payload.to} subject="${subject}" attachments=${payload.attachments.length}`);
    return { id: "dry-run" };
  }

  const { data, error } = await getClient().emails.send(payload);
  if (error) throw new Error(`Resend: ${error.message || error.name || "send failed"}`);
  return data; // { id }
}
