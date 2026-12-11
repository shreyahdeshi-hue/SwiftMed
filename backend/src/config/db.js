import mongoose from "mongoose";

/**
 * Connects to MongoDB using Mongoose when MONGO_URI is configured.
 * Returns true if connected, false otherwise (never fakes a connection).
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn(
      "[SwiftMed DB] MONGO_URI is not set. Skipping MongoDB connection until configured."
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`[SwiftMed DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[SwiftMed DB] MongoDB connection error: ${error.message}`);
    return false;
  }
};

/**
 * Returns the live Mongoose connection state for health checks.
 */
export const getDatabaseStatus = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const readyState = mongoose.connection.readyState;

  return {
    status: states[readyState] || "unknown",
    readyState,
    configured: Boolean(process.env.MONGO_URI),
  };
};
