import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import { ensureInitialSuperAdmin } from "./utils/seedSuperAdmin.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import departmentAdminRoutes from "./routes/departmentAdminRoutes.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import ambulanceRoutes from "./routes/ambulanceRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import medicalRecordRoutes from "./routes/medicalRecordRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const indexHtmlPath = path.join(frontendDistPath, "index.html");

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Render / reverse-proxy headers for accurate client IP & rate limiting
app.set("trust proxy", 1);

const allowedOrigins = (
  process.env.CLIENT_URL || `http://localhost:5173,http://localhost:${PORT}`
)
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (!allowedOrigins.includes(`http://localhost:${PORT}`)) {
  allowedOrigins.push(`http://localhost:${PORT}`);
}

// Security and request parsing middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
        connectSrc: ["'self'", "https:"],
      },
    },
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.includes(normalized) ||
        normalized.endsWith(".onrender.com")
      ) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Base API routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1", publicRoutes);
app.use("/api/v1/appointments", appointmentRoutes);
app.use("/api/v1/doctor", doctorRoutes);
app.use("/api/v1/department-admin", departmentAdminRoutes);
app.use("/api/v1/super-admin", superAdminRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/emergencies", emergencyRoutes);
app.use("/api/v1/ambulances", ambulanceRoutes);
app.use("/api/v1/chatbot", chatbotRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/prescriptions", prescriptionRoutes);
app.use("/api/v1/medical-records", medicalRecordRoutes);
app.use("/api/v1/patients", patientRoutes);

if (fs.existsSync(indexHtmlPath)) {
  app.use(express.static(frontendDistPath));
  app.use((req, res, next) => {
    if (
      (req.method === "GET" || req.method === "HEAD") &&
      !req.path.startsWith("/api")
    ) {
      return res.sendFile(indexHtmlPath);
    }
    return next();
  });
} else {
  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "SwiftMed – Smart Healthcare and Medical Emergency API",
      healthEndpoint: "/api/v1/health",
    });
  });
}

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  try {
    const saInit = await ensureInitialSuperAdmin();
    if (saInit?.created) {
      console.log("[SwiftMed Seed] Initial Super Admin created and authorized.");
    }
  } catch (err) {
    console.warn(`[SwiftMed Seed] Skipped initial Super Admin setup: ${err.message}`);
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SwiftMed API] Server listening on port ${PORT}`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`[SwiftMed API] ${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      try {
        const mongoose = (await import("mongoose")).default;
        await mongoose.connection.close();
      } catch {}
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
};

startServer();
