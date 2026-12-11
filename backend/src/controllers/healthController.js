import { getDatabaseStatus } from "../config/db.js";

/**
 * GET /api/v1/health
 * Reports live server and MongoDB connection status.
 */
export const getHealthStatus = (req, res) => {
  const database = getDatabaseStatus();

  res.status(200).json({
    success: true,
    message: "SwiftMed API server is running",
    data: {
      service: "swiftmed-backend",
      environment: process.env.NODE_ENV || "development",
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database,
    },
  });
};
