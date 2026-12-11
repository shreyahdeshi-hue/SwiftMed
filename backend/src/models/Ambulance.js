import mongoose from "mongoose";

const ambulanceSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
      index: true,
    },
    vehicleNumber: {
      type: String,
      required: [true, "Vehicle number is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    driverName: {
      type: String,
      required: [true, "Driver name is required"],
      trim: true,
    },
    driverPhone: {
      type: String,
      required: [true, "Driver phone is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Basic", "ALS/ICU"],
      default: "Basic",
    },
    availabilityStatus: {
      type: String,
      enum: ["Available", "Dispatched", "Maintenance"],
      default: "Available",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Ambulance = mongoose.model("Ambulance", ambulanceSchema);
export default Ambulance;
