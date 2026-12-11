import mongoose from "mongoose";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "jwt",
  "accesstoken",
  "refreshtoken",
  "secret",
  "razorpaykeysecret",
  "razorpaysignature",
  "medicalhistory",
  "diagnosis",
  "medications",
  "vitals",
  "observations",
  "chiefcomplaints",
]);

function sanitizeAuditDetails(value) {
  if (value === null || value === undefined || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeAuditDetails);
  }
  const clean = {};
  for (const [key, val] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      continue;
    }
    clean[key] = sanitizeAuditDetails(val);
  }
  return clean;
}

const auditLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    actorRole: {
      type: String,
      trim: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    resourceType: {
      type: String,
      required: true,
      trim: true,
    },
    resourceId: {
      type: String,
      trim: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    outcome: {
      type: String,
      enum: ["Success", "Denied"],
      required: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

auditLogSchema.pre("validate", function stripSensitiveDetails(next) {
  if (this.details && typeof this.details === "object") {
    this.details = sanitizeAuditDetails(this.details);
  }
  return next();
});

auditLogSchema.index({ actorId: 1, timestamp: -1 });
auditLogSchema.index({ departmentId: 1, outcome: 1, timestamp: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
