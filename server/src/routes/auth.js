import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { requireAuth, signLoginToken } from "../lib/auth.js";

const r = Router();
const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Create account: stores name, email and a bcrypt hash of the password in MongoDB
r.post("/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!emailRe.test(email)) return res.status(400).json({ error: "Please enter a valid email" });
    if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    if (await User.exists({ email })) return res.status(409).json({ error: "An account with this email already exists" });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, lastLoginAt: new Date() });
    res.status(201).json({ token: signLoginToken(user), user: user.toPublic() });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ error: "An account with this email already exists" });
    res.status(500).json({ error: e.message });
  }
});

r.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ token: signLoginToken(user), user: user.toPublic() });
});

r.get("/me", requireAuth, (req, res) => res.json({ user: req.user.toPublic() }));

export default r;
