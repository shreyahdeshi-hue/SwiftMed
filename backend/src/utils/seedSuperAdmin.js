import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

/**
 * Safely seeds the initial Super Admin using environment variables.
 * Never hardcodes credentials and prevents duplicate Super Admin accounts.
 */
export const seedSuperAdmin = async () => {
  const existing = await User.findOne({ role: "super_admin" });
  if (existing) {
    return { created: false, reason: "Super Admin already exists", id: existing._id };
  }

  const name = process.env.SUPER_ADMIN_NAME;
  const email = process.env.SUPER_ADMIN_EMAIL;
  const phone = process.env.SUPER_ADMIN_PHONE;
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!name || !email || !phone || !password) {
    throw new Error(
      "Missing SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PHONE, or SUPER_ADMIN_PASSWORD in environment"
    );
  }

  const superAdmin = await User.create({
    name,
    email,
    phone,
    passwordHash: password,
    role: "super_admin",
    isActive: true,
  });

  return { created: true, id: superAdmin._id };
};

/**
 * Non-fatal startup helper: initializes the first Super Admin automatically
 * during initial system setup if SUPER_ADMIN_* env vars are configured.
 */
export const ensureInitialSuperAdmin = async () => {
  const existing = await User.findOne({ role: "super_admin" }).select("_id").lean();
  if (existing) {
    return { created: false, reason: "Super Admin already exists", id: existing._id };
  }

  const { SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PHONE, SUPER_ADMIN_PASSWORD } =
    process.env;
  if (!SUPER_ADMIN_NAME || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PHONE || !SUPER_ADMIN_PASSWORD) {
    return { created: false, reason: "SUPER_ADMIN_* env vars not configured" };
  }

  return seedSuperAdmin();
};

// Allow standalone execution: node src/utils/seedSuperAdmin.js
if (process.argv[1] && process.argv[1].endsWith("seedSuperAdmin.js")) {
  connectDB()
    .then(async (connected) => {
      if (!connected) {
        throw new Error("Database connection failed");
      }
      const result = await seedSuperAdmin();
      console.log("[SwiftMed Seed]", result);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("[SwiftMed Seed Error]", err.message);
      await mongoose.disconnect();
      process.exit(1);
    });
}
