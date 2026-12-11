import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Department from "../models/Department.js";
import Doctor from "../models/Doctor.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import Hospital from "../models/Hospital.js";
import Room from "../models/Room.js";
import RoomRequest from "../models/RoomRequest.js";
import User from "../models/User.js";
import { logAuditEvent } from "../utils/auditLogger.js";

/**
 * GET /api/v1/department-admin/dashboard
 * Returns verified department metadata and scoped KPIs.
 */
export const getDepartmentDashboard = async (req, res, next) => {
  try {
    const { departmentId, hospitalId } = req.user;

    const [
      department,
      hospital,
      doctors,
      appointments,
      pendingRoomRequests,
      activeEmergencies,
      rooms,
    ] = await Promise.all([
      Department.findById(departmentId).lean(),
      Hospital.findById(hospitalId).lean(),
      Doctor.find({ departmentId, isDeleted: false }).select("isActive isVerified").lean(),
      Appointment.find({ departmentId }).select("status").lean(),
      RoomRequest.countDocuments({ departmentId, status: "Pending" }),
      EmergencyRequest.countDocuments({
        departmentId,
        status: { $nin: ["Completed", "Cancelled"] },
      }),
      Room.find({ departmentId }).select("totalBeds availableBeds").lean(),
    ]);

    const totalDoctors = doctors.length;
    const activeDoctors = doctors.filter((d) => d.isActive && d.isVerified).length;
    const inactiveDoctors = totalDoctors - activeDoctors;
    const scheduledAppointments = appointments.filter(
      (a) => a.status === "Scheduled"
    ).length;

    const totalBeds = rooms.reduce((sum, r) => sum + (r.totalBeds || 0), 0);
    const availableBeds = rooms.reduce((sum, r) => sum + (r.availableBeds || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        department,
        hospital,
        stats: {
          totalDoctors,
          activeDoctors,
          inactiveDoctors,
          totalAppointments: appointments.length,
          scheduledAppointments,
          pendingRoomRequests,
          activeEmergencies,
          totalBeds,
          availableBeds,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/department-admin/doctors
 */
export const getDepartmentDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find({
      departmentId: req.user.departmentId,
      isDeleted: false,
    })
      .populate("userId", "name email phone isActive")
      .populate("departmentId", "name code")
      .populate("hospitalId", "name")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/department-admin/doctors
 * Adds a verified, active doctor directly into the Department Admin's assigned department.
 */
export const addDepartmentDoctor = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const {
      name,
      email,
      phone,
      password,
      qualifications,
      specialization,
      registrationNumber,
      experienceYears,
      consultationFee,
      followUpFee,
      bio,
      languages,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !password ||
      !qualifications ||
      !specialization ||
      !registrationNumber ||
      consultationFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required doctor fields.",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const normalizedRegNo = String(registrationNumber).trim().toUpperCase();
    const existingDoctor = await Doctor.findOne({
      registrationNumber: normalizedRegNo,
    });
    if (existingDoctor) {
      return res.status(409).json({
        success: false,
        message: "A doctor with this registration number already exists.",
      });
    }

    let createdDoctor;

    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            phone,
            passwordHash: password,
            role: "doctor",
            isActive: true,
          },
        ],
        { session }
      );

      const [doctor] = await Doctor.create(
        [
          {
            userId: user._id,
            hospitalId: req.user.hospitalId,
            departmentId: req.user.departmentId,
            qualifications: Array.isArray(qualifications)
              ? qualifications
              : String(qualifications)
                  .split(",")
                  .map((q) => q.trim())
                  .filter(Boolean),
            specialization,
            registrationNumber: normalizedRegNo,
            experienceYears: Number(experienceYears) || 0,
            consultationFee: Number(consultationFee),
            followUpFee: Number(followUpFee) || 0,
            bio,
            languages,
            isVerified: true,
            isActive: true,
          },
        ],
        { session }
      );

      createdDoctor = doctor;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DEPT_ADMIN_DOCTOR_CREATED",
      resourceType: "Doctor",
      resourceId: createdDoctor._id,
      departmentId: req.user.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    const populated = await Doctor.findById(createdDoctor._id)
      .populate("userId", "name email phone isActive")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Doctor added to department successfully.",
      data: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate email or medical registration number.",
      });
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * PATCH /api/v1/department-admin/doctors/:id
 */
export const updateDepartmentDoctor = async (req, res, next) => {
  try {
    const allowedFields = [
      "qualifications",
      "specialization",
      "experienceYears",
      "consultationFee",
      "followUpFee",
      "bio",
      "languages",
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("userId", "name email phone isActive")
      .lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found.",
      });
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DEPT_ADMIN_DOCTOR_UPDATED",
      resourceType: "Doctor",
      resourceId: doctor._id,
      departmentId: req.user.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { updatedFields: Object.keys(updates) },
    });

    return res.status(200).json({
      success: true,
      message: "Doctor information updated.",
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/department-admin/doctors/:id/status
 * Activates/approves or deactivates both User.isActive and Doctor.isActive atomically.
 */
export const toggleDepartmentDoctorStatus = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Boolean 'isActive' field is required.",
      });
    }

    let updatedDoctor;

    await session.withTransaction(async () => {
      const doctor = await Doctor.findById(req.params.id).session(session);
      if (!doctor || doctor.isDeleted) {
        const err = new Error("Doctor not found.");
        err.statusCode = 404;
        throw err;
      }

      doctor.isActive = isActive;
      if (isActive) {
        doctor.isVerified = true;
      }
      await doctor.save({ session });

      await User.findByIdAndUpdate(
        doctor.userId,
        { isActive },
        { session }
      );

      updatedDoctor = doctor;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: isActive
        ? "DEPT_ADMIN_DOCTOR_ACTIVATED"
        : "DEPT_ADMIN_DOCTOR_DEACTIVATED",
      resourceType: "Doctor",
      resourceId: updatedDoctor._id,
      departmentId: req.user.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { isActive },
    });

    return res.status(200).json({
      success: true,
      message: `Doctor ${isActive ? "activated" : "deactivated"} successfully.`,
      data: updatedDoctor,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * DELETE /api/v1/department-admin/doctors/:id
 * Soft-deletes a doctor while preserving historical consultations & prescriptions.
 */
export const deleteDepartmentDoctor = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    let deletedDoctor;

    await session.withTransaction(async () => {
      const doctor = await Doctor.findById(req.params.id).session(session);
      if (!doctor || doctor.isDeleted) {
        const err = new Error("Doctor not found.");
        err.statusCode = 404;
        throw err;
      }

      doctor.isDeleted = true;
      doctor.isActive = false;
      await doctor.save({ session });

      await User.findByIdAndUpdate(
        doctor.userId,
        { isActive: false },
        { session }
      );

      deletedDoctor = doctor;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DEPT_ADMIN_DOCTOR_DELETED",
      resourceType: "Doctor",
      resourceId: deletedDoctor._id,
      departmentId: req.user.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Doctor removed from department.",
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * GET /api/v1/department-admin/appointments
 */
export const getDepartmentAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      departmentId: req.user.departmentId,
    })
      .populate({
        path: "patientId",
        select: "bloodGroup userId",
        populate: { path: "userId", select: "name phone" },
      })
      .populate({
        path: "doctorId",
        select: "specialization userId",
        populate: { path: "userId", select: "name" },
      })
      .sort({ appointmentDate: -1, timeSlot: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/department-admin/appointments/:id/status
 */
export const updateDepartmentAppointmentStatus = async (req, res, next) => {
  try {
    const { status, cancellationReason } = req.body;
    const allowed = ["Scheduled", "In Progress", "Completed", "Cancelled", "No-Show"];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${allowed.join(", ")}`,
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    appointment.status = status;
    if (status === "Cancelled") {
      appointment.cancellationReason =
        cancellationReason || "Cancelled by Department Admin";
      appointment.cancelledBy = req.user.userId;
    }
    await appointment.save();

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DEPT_ADMIN_APPOINTMENT_UPDATED",
      resourceType: "Appointment",
      resourceId: appointment._id,
      departmentId: req.user.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { status },
    });

    return res.status(200).json({
      success: true,
      message: "Appointment status updated.",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};
