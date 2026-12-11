import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import AuditLog from "../models/AuditLog.js";
import Department from "../models/Department.js";
import DepartmentAdmin from "../models/DepartmentAdmin.js";
import Doctor from "../models/Doctor.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import Hospital from "../models/Hospital.js";
import Patient from "../models/Patient.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { logAuditEvent } from "../utils/auditLogger.js";

/**
 * GET /api/v1/super-admin/dashboard
 */
export const getGlobalDashboard = async (req, res, next) => {
  try {
    const [
      hospitalsCount,
      departmentsCount,
      doctorsCount,
      patientsCount,
      appointmentsCount,
      activeEmergenciesCount,
      successfulPayments,
    ] = await Promise.all([
      Hospital.countDocuments({ isActive: true }),
      Department.countDocuments({ isActive: true }),
      Doctor.countDocuments({ isDeleted: false }),
      Patient.countDocuments(),
      Appointment.countDocuments(),
      EmergencyRequest.countDocuments({
        status: { $nin: ["Completed", "Cancelled"] },
      }),
      Payment.aggregate([
        { $match: { status: "Successful" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        hospitalsCount,
        departmentsCount,
        doctorsCount,
        patientsCount,
        appointmentsCount,
        activeEmergenciesCount,
        totalRevenue: successfulPayments[0]?.total || 0,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Hospitals CRUD
 */
export const getAllHospitals = async (req, res, next) => {
  try {
    const hospitals = await Hospital.find()
      .populate("departments", "name code isActive")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: hospitals });
  } catch (error) {
    return next(error);
  }
};

export const createHospital = async (req, res, next) => {
  try {
    const { name, address, location, contact, operatingHours, facilities } =
      req.body;

    if (!name || !address?.street || !address?.city || !address?.district || !address?.state || !address?.pincode || !contact?.phone) {
      return res.status(400).json({
        success: false,
        message: "Hospital name, complete address, and contact phone are required.",
      });
    }

    const hospital = await Hospital.create({
      name,
      address,
      location,
      contact,
      operatingHours,
      facilities: Array.isArray(facilities)
        ? facilities
        : facilities
        ? String(facilities).split(",").map((f) => f.trim()).filter(Boolean)
        : [],
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_HOSPITAL_CREATED",
      resourceType: "Hospital",
      resourceId: hospital._id,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Hospital created successfully.",
      data: hospital,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!hospital) {
      return res.status(404).json({ success: false, message: "Hospital not found." });
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_HOSPITAL_UPDATED",
      resourceType: "Hospital",
      resourceId: hospital._id,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Hospital updated.",
      data: hospital,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Departments CRUD
 */
export const getAllDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find()
      .populate("hospitalId", "name address.city")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: departments });
  } catch (error) {
    return next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { hospitalId, name, code, description } = req.body;
    if (!hospitalId || !name || !code) {
      return res.status(400).json({
        success: false,
        message: "hospitalId, name, and code are required.",
      });
    }

    const hospital = await Hospital.findById(hospitalId).lean();
    if (!hospital) {
      return res.status(404).json({ success: false, message: "Hospital not found." });
    }

    const department = await Department.create({
      hospitalId,
      name,
      code,
      description,
      createdBy: req.user.userId,
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_DEPARTMENT_CREATED",
      resourceType: "Department",
      resourceId: department._id,
      departmentId: department._id,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      data: department,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A department with this code already exists in the selected hospital.",
      });
    }
    return next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!department) {
      return res.status(404).json({ success: false, message: "Department not found." });
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_DEPARTMENT_UPDATED",
      resourceType: "Department",
      resourceId: department._id,
      departmentId: department._id,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Department updated.",
      data: department,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * Department Admins Management
 */
export const getAllDepartmentAdmins = async (req, res, next) => {
  try {
    const admins = await DepartmentAdmin.find()
      .populate("userId", "name email phone isActive")
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: admins });
  } catch (error) {
    return next(error);
  }
};

export const createAndAssignDepartmentAdmin = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { name, email, phone, password, hospitalId, departmentId } = req.body;
    if (!name || !email || !phone || !password || !hospitalId || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "name, email, phone, password, hospitalId, and departmentId are required.",
      });
    }

    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const department = await Department.findById(departmentId).lean();
    if (!department || String(department.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hospitalId or departmentId combination.",
      });
    }

    const existingUser = await User.findOne({
      email: String(email).trim().toLowerCase(),
    });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    let createdAdmin;

    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: String(email).trim().toLowerCase(),
            phone,
            passwordHash: password,
            role: "department_admin",
            isActive: true,
          },
        ],
        { session }
      );

      const [admin] = await DepartmentAdmin.create(
        [
          {
            userId: user._id,
            hospitalId,
            departmentId,
            assignedBy: req.user.userId,
            isActive: true,
          },
        ],
        { session }
      );

      createdAdmin = admin;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_DEPT_ADMIN_ASSIGNED",
      resourceType: "DepartmentAdmin",
      resourceId: createdAdmin._id,
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    const populated = await DepartmentAdmin.findById(createdAdmin._id)
      .populate("userId", "name email phone isActive")
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Department Admin created and assigned.",
      data: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This department already has an active Department Admin or the email is already in use.",
      });
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

export const reassignDepartmentAdmin = async (req, res, next) => {
  try {
    const { hospitalId, departmentId } = req.body;
    if (!hospitalId || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "hospitalId and departmentId are required.",
      });
    }

    const department = await Department.findById(departmentId).lean();
    if (!department || String(department.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hospitalId or departmentId combination.",
      });
    }

    const admin = await DepartmentAdmin.findByIdAndUpdate(
      req.params.id,
      { hospitalId, departmentId, assignedBy: req.user.userId, assignedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate("userId", "name email phone isActive")
      .populate("hospitalId", "name")
      .populate("departmentId", "name code");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Department Admin not found.",
      });
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "SUPER_ADMIN_DEPT_ADMIN_REASSIGNED",
      resourceType: "DepartmentAdmin",
      resourceId: admin._id,
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Department Admin reassigned.",
      data: admin,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Target department already has an active Department Admin.",
      });
    }
    return next(error);
  }
};

export const toggleDepartmentAdminStatus = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Boolean 'isActive' field is required.",
      });
    }

    let updatedAdmin;

    await session.withTransaction(async () => {
      const admin = await DepartmentAdmin.findById(req.params.id).session(session);
      if (!admin) {
        const err = new Error("Department Admin not found.");
        err.statusCode = 404;
        throw err;
      }

      admin.isActive = isActive;
      await admin.save({ session });

      await User.findByIdAndUpdate(admin.userId, { isActive }, { session });
      updatedAdmin = admin;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: isActive
        ? "SUPER_ADMIN_DEPT_ADMIN_ACTIVATED"
        : "SUPER_ADMIN_DEPT_ADMIN_DEACTIVATED",
      resourceType: "DepartmentAdmin",
      resourceId: updatedAdmin._id,
      departmentId: updatedAdmin.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Department Admin ${isActive ? "activated" : "deactivated"}.`,
      data: updatedAdmin,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Department already has another active Department Admin.",
      });
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * Global Monitoring & Audit Logs
 */
export const getAllDoctorsGlobal = async (req, res, next) => {
  try {
    const doctors = await Doctor.find({ isDeleted: false })
      .populate("userId", "name email phone isActive")
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: doctors });
  } catch (error) {
    return next(error);
  }
};

export const toggleDoctorStatusGlobal = async (req, res, next) => {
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
      if (isActive) doctor.isVerified = true;
      await doctor.save({ session });
      await User.findByIdAndUpdate(doctor.userId, { isActive }, { session });
      updatedDoctor = doctor;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: isActive
        ? "SUPER_ADMIN_DOCTOR_ACTIVATED"
        : "SUPER_ADMIN_DOCTOR_DEACTIVATED",
      resourceType: "Doctor",
      resourceId: updatedDoctor._id,
      departmentId: updatedDoctor.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Doctor ${isActive ? "activated" : "deactivated"}.`,
      data: updatedDoctor,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

export const getAllPatientsGlobal = async (req, res, next) => {
  try {
    const patients = await Patient.find()
      .populate("userId", "name email phone isActive createdAt")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: patients });
  } catch (error) {
    return next(error);
  }
};

export const getAllAppointmentsGlobal = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .populate({
        path: "patientId",
        select: "userId",
        populate: { path: "userId", select: "name phone" },
      })
      .populate({
        path: "doctorId",
        select: "specialization userId",
        populate: { path: "userId", select: "name" },
      })
      .populate("hospitalId", "name")
      .populate("departmentId", "name")
      .sort({ appointmentDate: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, data: appointments });
  } catch (error) {
    return next(error);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate("actorId", "name email role")
      .populate("departmentId", "name code")
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return next(error);
  }
};
