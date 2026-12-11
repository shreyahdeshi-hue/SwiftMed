import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true,
    },
    vitals: {
      bp: { type: String, trim: true },
      temp: { type: String, trim: true },
      pulse: { type: String, trim: true },
      spo2: { type: String, trim: true },
    },
    chiefComplaints: {
      type: String,
      required: [true, "Chief complaints are required"],
      trim: true,
    },
    observations: {
      type: String,
      trim: true,
    },
    diagnosis: {
      type: String,
      required: [true, "Diagnosis is required"],
      trim: true,
    },
    consultedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Consultation = mongoose.model("Consultation", consultationSchema);
export default Consultation;
