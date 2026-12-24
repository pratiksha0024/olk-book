
import dns from "node:dns";

// Fix MongoDB Atlas SRV DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";
import { connectDB } from "./lib/db.js";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 5000);

connectDB()
  .then(() => {
    createApp().listen(port, () => {
      console.log(`API running on http://localhost:${port}`);
    });
  })
  .catch((e) => {
    console.error("Could not start server:", e.message);
    process.exit(1);
  });
