import mongoose from "mongoose";

const departmentAdminSchema = new mongoose.Schema(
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
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Enforces one active DepartmentAdmin per department while allowing historical reassigned records
departmentAdminSchema.index(
  { departmentId: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
  }
);

const DepartmentAdmin = mongoose.model("DepartmentAdmin", departmentAdminSchema);
export default DepartmentAdmin;
