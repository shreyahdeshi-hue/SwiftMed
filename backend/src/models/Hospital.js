import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Hospital name is required"],
      trim: true,
    },
    address: {
      street: { type: String, trim: true, required: true },
      city: { type: String, trim: true, required: true },
      district: { type: String, trim: true, required: true },
      state: { type: String, trim: true, required: true },
      pincode: { type: String, trim: true, required: true },
    },
    location: {
      lat: {
        type: Number,
        min: -90,
        max: 90,
      },
      lng: {
        type: Number,
        min: -180,
        max: 180,
      },
    },
    contact: {
      phone: { type: String, trim: true, required: true },
      emergencyPhone: { type: String, trim: true },
      email: { type: String, trim: true, lowercase: true },
      website: { type: String, trim: true },
    },
    operatingHours: {
      type: String,
      trim: true,
      default: "24/7",
    },
    facilities: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Single source of truth: departments are derived via Department.hospitalId
hospitalSchema.virtual("departments", {
  ref: "Department",
  localField: "_id",
  foreignField: "hospitalId",
});

hospitalSchema.index({ "address.city": 1, "address.district": 1, isActive: 1 });

const Hospital = mongoose.model("Hospital", hospitalSchema);
export default Hospital;
