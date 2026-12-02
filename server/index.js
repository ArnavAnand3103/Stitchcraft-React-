import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

import connectDB from "./lib/db.js";
import { runInitialSeed } from "./lib/seed.js";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/adminRoutes.js";
import bookingsRoutes from "./routes/bookings.js";
import customersRoutes from "./routes/customers.js";
import fabricsRoutes from "./routes/fabrics.js";
import fabricSelectionsRoutes from "./routes/fabricSelections.js";
import measurementsRoutes from "./routes/measurements.js";
import notificationsRoutes from "./routes/notifications.js";
import ordersRoutes from "./routes/orders.js";
import paymentsRoutes from "./routes/payments.js";
import profileRoutes from "./routes/profile.js";
import reportsRoutes from "./routes/reports.js";
import tailorsRoutes from "./routes/tailors.js";
import trialsRoutes from "./routes/trials.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: (origin, callback) => callback(null, true),
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// API Routes (mounted under both /api/... and /... for maximum compatibility)
const routes = [
  ["/auth", authRoutes],
  ["/admin", adminRoutes],
  ["/bookings", bookingsRoutes],
  ["/customers", customersRoutes],
  ["/fabrics", fabricsRoutes],
  ["/fabric-selections", fabricSelectionsRoutes],
  ["/measurements", measurementsRoutes],
  ["/notifications", notificationsRoutes],
  ["/orders", ordersRoutes],
  ["/payments", paymentsRoutes],
  ["/profile", profileRoutes],
  ["/reports", reportsRoutes],
  ["/tailors", tailorsRoutes],
  ["/trials", trialsRoutes],
];

routes.forEach(([pathPrefix, handler]) => {
  app.use(`/api${pathPrefix}`, handler);
  app.use(pathPrefix, handler);
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Serve frontend static build in production
const distPath = path.resolve(__dirname, "../dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error("[Server Error]", err);
  res.status(500).json({ message: err.message || "Internal server error" });
});

async function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`[StitchCraft Node Server] Listening on http://localhost:${PORT}`);
  });

  try {
    await connectDB();
    await runInitialSeed();
  } catch (err) {
    console.warn("\n⚠️  [MongoDB Warning] Could not connect to MongoDB at " + (process.env.MONGO_URI || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/stitchcraft"));
    console.warn("👉 Error details:", err.message);
    console.warn("👉 Please check that 0.0.0.0/0 is whitelisted in MongoDB Atlas Network Access, or ensure credentials are correct.\n");
  }
}

startServer();

export default app;
