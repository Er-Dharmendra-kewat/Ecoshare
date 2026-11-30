import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { resolve } from "node:path";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import mapsRoutes from "./routes/mapsRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { protectCookieRequests } from "./middleware/csrfOriginMiddleware.js";

const app = express();

// Security headers
app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      // Allow tools like Postman/curl (no Origin header) and configured frontend URLs
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const err = new Error(`CORS blocked for origin: ${origin}`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
  })
);

app.use(protectCookieRequests);

// Parse JSON payloads and cookies
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const staticUploads = express.static(resolve(import.meta.dirname, "uploads"));
app.use("/uploads", (req, res, next) => {
  if (req.path.startsWith("/private/")) {
    return res.sendStatus(404);
  }
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  return staticUploads(req, res, next);
});

// Health check routes
app.get("/", (_req, res) => {
  res.json({ success: true, message: "EcoShare AI API is running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "OK", timestamp: new Date().toISOString() });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/maps", mapsRoutes);

// 404 and centralized error handlers (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
