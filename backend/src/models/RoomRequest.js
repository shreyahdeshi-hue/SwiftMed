import mongoose from "mongoose";

const roomRequestSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    roomCategory: {
      type: String,
      enum: ["General Ward", "Semi-Private", "Private", "ICU", "Emergency Bed"],
      required: true,
    },
    reason: {
      type: String,
      required: [true, "Admission reason is required"],
      trim: true,
    },
    urgency: {
      type: String,
      enum: ["Normal", "Urgent", "Critical"],
      default: "Normal",
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Released"],
      default: "Pending",
    },
    assignedBedNumber: {
      type: String,
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewNote: {
      type: String,
      trim: true,
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

roomRequestSchema.index({ departmentId: 1, status: 1 });

const RoomRequest = mongoose.model("RoomRequest", roomRequestSchema);
export default RoomRequest;
