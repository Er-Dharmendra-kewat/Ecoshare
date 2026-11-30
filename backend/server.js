import dotenv from "dotenv";
import { resolve } from "node:path";
import { createServer } from "node:http";
import connectDB from "./config/db.js";
import { expireFoodDonations } from "./utils/expireDonations.js";
import { initializeRealtime } from "./services/realtimeService.js";
import app from "./app.js";

// Load environment variables from backend/.env before reading process.env
dotenv.config({ path: resolve(import.meta.dirname, ".env") });

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDB();
    const httpServer = createServer(app);
    initializeRealtime(httpServer);
    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    // Mark expired food donations every 15 minutes
    expireFoodDonations().catch((err) => {
      console.warn("Initial expiry sweep failed:", err.message);
    });
    setInterval(() => {
      expireFoodDonations().catch((err) => {
        console.warn("Expiry sweep failed:", err.message);
      });
    }, 15 * 60 * 1000);
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();