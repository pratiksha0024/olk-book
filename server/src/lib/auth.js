import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return s;
};

export const signLoginToken = (user) =>
  jwt.sign({ sub: user._id.toString(), typ: "login" }, secret(), { expiresIn: "30d" });

/** Token used in emailed download links: only valid for one user + one book */
export const signDownloadToken = (userId, bookId, days = 30) =>
  jwt.sign({ sub: userId.toString(), bookId, typ: "download" }, secret(), { expiresIn: `${days}d` });

export const verifyToken = (token) => jwt.verify(token, secret());

/** Express middleware: requires "Authorization: Bearer <token>" and loads req.user */
export async function requireAuth(req, res, next) {
  try {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Please sign in" });
    const payload = verifyToken(token);
    if (payload.typ !== "login") return res.status(401).json({ error: "Invalid token" });
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: "Account not found" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: "Session expired, please sign in again" });
  }
}

export function requireAdmin(req, res, next) {
  const key = req.headers["x-admin-key"];
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: "Admin key required" });
  }
  next();
}
