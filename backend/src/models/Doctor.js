import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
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
    qualifications: {
      type: [String],
      required: [true, "At least one qualification is required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one qualification is required",
      },
    },
    specialization: {
      type: String,
      required: [true, "Specialization is required"],
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, "Medical registration number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    experienceYears: {
      type: Number,
      min: [0, "Experience years cannot be negative"],
      default: 0,
    },
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Consultation fee cannot be negative"],
    },
    followUpFee: {
      type: Number,
      min: [0, "Follow-up fee cannot be negative"],
      default: 0,
    },
    bio: {
      type: String,
      trim: true,
    },
    profilePhotoUrl: {
      type: String,
      trim: true,
    },
    languages: {
      type: [String],
      default: ["English"],
    },
    availability: {
      workingDays: {
        type: [String],
        enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      },
      slotDurationMinutes: {
        type: Number,
        min: 5,
        max: 120,
        default: 15,
      },
      shifts: [
        {
          start: { type: String, required: true },
          end: { type: String, required: true },
        },
      ],
      breaks: [
        {
          start: { type: String, required: true },
          end: { type: String, required: true },
          label: { type: String, trim: true },
        },
      ],
      holidays: [
        {
          startDate: { type: Date, required: true },
          endDate: { type: Date, required: true },
          reason: { type: String, trim: true },
        },
      ],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

doctorSchema.index({ hospitalId: 1, departmentId: 1, isActive: 1, isVerified: 1 });

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
