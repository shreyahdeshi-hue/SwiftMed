import mongoose from "mongoose";

const emergencyRequestSchema = new mongoose.Schema(
  {
    requestCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
    },
    patientSnapshot: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      bloodGroup: { type: String, trim: true },
    },
    guardianContact: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    emergencyType: {
      type: String,
      required: [true, "Emergency type is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
      manualAddress: { type: String, trim: true },
      isGps: { type: Boolean, default: false },
    },
    ambulanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ambulance",
    },
    status: {
      type: String,
      enum: [
        "Requested",
        "Admin Notified",
        "Ambulance Assigned",
        "On the Way",
        "Patient Picked Up",
        "Completed",
        "Cancelled",
      ],
      default: "Requested",
    },
  },
  {
    timestamps: true,
  }
);

// Explicit null/undefined check so valid 0° latitude/longitude coordinates are accepted
emergencyRequestSchema.pre("validate", function validateLocation(next) {
  const loc = this.location || {};
  const hasGps =
    loc.lat !== null &&
    loc.lat !== undefined &&
    loc.lng !== null &&
    loc.lng !== undefined &&
    Number.isFinite(loc.lat) &&
    Number.isFinite(loc.lng) &&
    loc.lat >= -90 &&
    loc.lat <= 90 &&
    loc.lng >= -180 &&
    loc.lng <= 180;

  const hasManualAddress = Boolean(loc.manualAddress && loc.manualAddress.trim());

  if (!hasGps && !hasManualAddress) {
    return next(
      new Error("Either valid GPS coordinates or a manual address is required")
    );
  }

  return next();
});

emergencyRequestSchema.index({ status: 1, createdAt: -1 });
emergencyRequestSchema.index({ departmentId: 1, status: 1 });

const EmergencyRequest = mongoose.model(
  "EmergencyRequest",
  emergencyRequestSchema
);
export default EmergencyRequest;
