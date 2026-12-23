import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import downloadRoutes from "./routes/downloads.js";
import adminRoutes from "./routes/admin.js";
import bookRoutes from "./routes/books.js";
import compression from "compression";

export function createApp() {
  const app = express();
  const origins = (process.env.FRONTEND_URL || "http://localhost:8080").split(",").map((s) => s.trim());
  app.use(cors({ origin: origins, credentials: false }));
  app.use(compression());
  app.use(express.json({
    limit: "1mb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/books", bookRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/downloads", downloadRoutes);
  app.use("/api/admin", adminRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: err.message || "Server error" });
  });
  return app;
}
