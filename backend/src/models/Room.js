import mongoose from "mongoose";

const ROOM_CATEGORIES = [
  "General Ward",
  "Semi-Private",
  "Private",
  "ICU",
  "Emergency Bed",
];

const roomSchema = new mongoose.Schema(
  {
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
    category: {
      type: String,
      enum: ROOM_CATEGORIES,
      required: true,
    },
    totalBeds: {
      type: Number,
      required: true,
      min: [0, "Total beds cannot be negative"],
    },
    occupiedBeds: {
      type: Number,
      default: 0,
      min: [0, "Occupied beds cannot be negative"],
    },
    availableBeds: {
      type: Number,
      min: [0, "Available beds cannot be negative"],
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ hospitalId: 1, departmentId: 1, category: 1 }, { unique: true });

roomSchema.pre("validate", function syncAndValidateBeds(next) {
  if (this.occupiedBeds > this.totalBeds) {
    return next(new Error("occupiedBeds cannot exceed totalBeds"));
  }
  this.availableBeds = this.totalBeds - this.occupiedBeds;
  return next();
});

/**
 * Atomically allocates one bed if occupiedBeds < totalBeds.
 */
roomSchema.statics.allocateBed = function allocateBed(roomId, session = null) {
  return this.findOneAndUpdate(
    {
      _id: roomId,
      $expr: { $lt: ["$occupiedBeds", "$totalBeds"] },
    },
    {
      $inc: { occupiedBeds: 1, availableBeds: -1 },
    },
    {
      new: true,
      runValidators: true,
      ...(session ? { session } : {}),
    }
  );
};

/**
 * Atomically releases one bed if occupiedBeds > 0.
 */
roomSchema.statics.releaseBed = function releaseBed(roomId, session = null) {
  return this.findOneAndUpdate(
    {
      _id: roomId,
      occupiedBeds: { $gt: 0 },
    },
    {
      $inc: { occupiedBeds: -1, availableBeds: 1 },
    },
    {
      new: true,
      runValidators: true,
      ...(session ? { session } : {}),
    }
  );
};

const Room = mongoose.model("Room", roomSchema);
export default Room;
