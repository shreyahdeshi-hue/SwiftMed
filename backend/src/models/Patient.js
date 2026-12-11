import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dob: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      district: { type: String, trim: true },
      state: { type: String, trim: true },
      pincode: { type: String, trim: true },
    },
    profilePhotoUrl: {
      type: String,
      trim: true,
    },
    guardian: {
      name: { type: String, trim: true },
      relationship: { type: String, trim: true },
      phone: { type: String, trim: true },
      alternatePhone: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    medicalHistory: {
      allergies: { type: [String], default: [] },
      chronicConditions: { type: [String], default: [] },
      surgeries: { type: [String], default: [] },
      medications: { type: [String], default: [] },
      familyHistory: { type: String, trim: true, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

const Patient = mongoose.model("Patient", patientSchema);
export default Patient;
