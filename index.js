import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import connectDB from "./lib/db.js";
import petRoutes from "./routes/pets.js";
import adoptionRoutes from "./routes/adoptions.js";

const app = express();
const PORT = process.env.PORT || 5000;

// CORS - must be before routes
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// BetterAuth handler - MUST be before express.json()
app.all("/api/auth/*", toNodeHandler(auth));

// Body parsing - after auth handler
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Pet Adoption API is running" });
});

// API Routes
app.use("/api/pets", petRoutes);
app.use("/api/adoptions", adoptionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ success: false, message: "Internal server error." });
});

// Connect to DB and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
