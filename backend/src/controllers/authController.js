import mongoose from "mongoose";
import User from "../models/User.js";
import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Department from "../models/Department.js";
import DepartmentAdmin from "../models/DepartmentAdmin.js";
import { generateToken } from "../utils/jwt.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const sanitizeUserResponse = (userDoc, extra = {}) => ({
  id: userDoc._id,
  name: userDoc.name,
  email: userDoc.email,
  phone: userDoc.phone,
  role: userDoc.role,
  isActive: userDoc.isActive,
  lastLoginAt: userDoc.lastLoginAt,
  createdAt: userDoc.createdAt,
  ...extra,
});

/**
 * POST /api/v1/auth/register/patient
 */
export const registerPatient = async (req, res, next) => {
  let session;
  try {
    session = await mongoose.startSession();
    const {
      name,
      email,
      phone,
      password,
      dob,
      gender,
      bloodGroup,
      address,
      guardian,
      medicalHistory,
    } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone, and password are required.",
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

    let createdUser;
    let createdPatient;

    await session.withTransaction(async () => {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            phone,
            passwordHash: password,
            role: "patient",
            isActive: true,
          },
        ],
        { session }
      );

      const [patient] = await Patient.create(
        [
          {
            userId: user._id,
            dob,
            gender,
            bloodGroup,
            address,
            guardian,
            medicalHistory,
          },
        ],
        { session }
      );

      createdUser = user;
      createdPatient = patient;
    });

    const token = generateToken({
      userId: createdUser._id.toString(),
      role: createdUser.role,
    });

    await logAuditEvent({
      actorId: createdUser._id,
      actorRole: createdUser.role,
      action: "PATIENT_REGISTERED",
      resourceType: "User",
      resourceId: createdUser._id,
      outcome: "Success",
      ipAddress: req.ip,
      details: { patientId: createdPatient._id.toString() },
    });

    return res.status(201).json({
      success: true,
      message: "Patient registered successfully.",
      data: {
        token,
        user: sanitizeUserResponse(createdUser),
        patient: createdPatient,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }
    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

/**
 * POST /api/v1/auth/register/doctor
 * Doctor accounts start inactive and unverified until approved by an authorized admin.
 */
export const registerDoctor = async (req, res, next) => {
  let session;
  try {
    session = await mongoose.startSession();
    const {
      name,
      email,
      phone,
      password,
      hospitalId,
      departmentId,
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
      !hospitalId ||
      !departmentId ||
      !qualifications ||
      !specialization ||
      !registrationNumber ||
      consultationFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required doctor registration fields (name, email, phone, password, hospitalId, departmentId, qualifications, specialization, registrationNumber, consultationFee).",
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
        message: "A doctor with this medical registration number already exists.",
      });
    }

    const department = await Department.findById(departmentId).lean();
    if (!department || String(department.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hospitalId or departmentId combination.",
      });
    }

    let createdUser;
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
            isActive: false, // Must remain false until admin approval
          },
        ],
        { session }
      );

      const [doctor] = await Doctor.create(
        [
          {
            userId: user._id,
            hospitalId,
            departmentId,
            qualifications,
            specialization,
            registrationNumber: normalizedRegNo,
            experienceYears,
            consultationFee,
            followUpFee,
            bio,
            languages,
            isVerified: false,
            isActive: false,
          },
        ],
        { session }
      );

      createdUser = user;
      createdDoctor = doctor;
    });

    await logAuditEvent({
      actorId: createdUser._id,
      actorRole: createdUser.role,
      action: "DOCTOR_REGISTERED_PENDING_APPROVAL",
      resourceType: "Doctor",
      resourceId: createdDoctor._id,
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { hospitalId: String(hospitalId) },
    });

    return res.status(201).json({
      success: true,
      message:
        "Doctor registration submitted. Your account is pending administrator verification and activation.",
      data: {
        user: sanitizeUserResponse(createdUser),
        doctor: {
          id: createdDoctor._id,
          hospitalId: createdDoctor.hospitalId,
          departmentId: createdDoctor.departmentId,
          specialization: createdDoctor.specialization,
          registrationNumber: createdDoctor.registrationNumber,
          isVerified: createdDoctor.isVerified,
          isActive: createdDoctor.isActive,
        },
      },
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
    if (session) {
      await session.endSession();
    }
  }
};

const ROLE_LABELS = {
  patient: "Patient",
  doctor: "Doctor",
  department_admin: "Department Admin",
  super_admin: "Super Admin",
};

/**
 * POST /api/v1/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+passwordHash"
    );

    if (!user || !(await user.comparePassword(password))) {
      await logAuditEvent({
        actorId: user ? user._id : null,
        actorRole: user ? user.role : null,
        action: "LOGIN_FAILED",
        resourceType: "Auth",
        outcome: "Denied",
        ipAddress: req.ip,
        details: { reason: "Invalid credentials" },
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      await logAuditEvent({
        actorId: user._id,
        actorRole: user.role,
        action: "LOGIN_BLOCKED_INACTIVE",
        resourceType: "Auth",
        outcome: "Denied",
        ipAddress: req.ip,
        details: { reason: "Account inactive or pending approval" },
      });

      return res.status(403).json({
        success: false,
        message: "Account is inactive or pending administrator approval.",
      });
    }

    if (expectedRole && ROLE_LABELS[expectedRole] && user.role !== expectedRole) {
      await logAuditEvent({
        actorId: user._id,
        actorRole: user.role,
        action: "PORTAL_ROLE_MISMATCH",
        resourceType: "Auth",
        outcome: "Denied",
        ipAddress: req.ip,
        details: { expectedRole, actualRole: user.role },
      });

      return res.status(403).json({
        success: false,
        message: `Access denied. ${ROLE_LABELS[expectedRole]} credentials required.`,
      });
    }

    let departmentId = null;
    let hospitalId = null;

    if (user.role === "doctor") {
      const doctor = await Doctor.findOne({ userId: user._id }).lean();
      if (!doctor || !doctor.isActive || !doctor.isVerified || doctor.isDeleted) {
        return res.status(403).json({
          success: false,
          message: "Doctor account is not yet verified or active.",
        });
      }
      departmentId = doctor.departmentId.toString();
      hospitalId = doctor.hospitalId.toString();
    }

    if (user.role === "department_admin") {
      const assignment = await DepartmentAdmin.findOne({
        userId: user._id,
        isActive: true,
      }).lean();

      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: "Department Admin has no active department assignment.",
        });
      }

      departmentId = assignment.departmentId.toString();
      hospitalId = assignment.hospitalId.toString();
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const tokenPayload = {
      userId: user._id.toString(),
      role: user.role,
      ...(departmentId ? { departmentId, hospitalId } : {}),
    };

    const token = generateToken(tokenPayload);

    await logAuditEvent({
      actorId: user._id,
      actorRole: user.role,
      action: "LOGIN_SUCCESS",
      resourceType: "Auth",
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        user: sanitizeUserResponse(
          user,
          departmentId ? { departmentId, hospitalId } : {}
        ),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/auth/me
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    let profile = null;
    if (user.role === "patient") {
      profile = await Patient.findOne({ userId: user._id }).lean();
    } else if (user.role === "doctor") {
      profile = await Doctor.findOne({ userId: user._id })
        .populate("hospitalId", "name")
        .populate("departmentId", "name code")
        .lean();
    } else if (user.role === "department_admin") {
      profile = await DepartmentAdmin.findOne({
        userId: user._id,
        isActive: true,
      })
        .populate("hospitalId", "name")
        .populate("departmentId", "name code")
        .lean();
    }

    return res.status(200).json({
      success: true,
      data: {
        user: sanitizeUserResponse(user, {
          ...(req.user.departmentId && {
            departmentId: req.user.departmentId,
            hospitalId: req.user.hospitalId,
          }),
        }),
        profile,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/auth/change-password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password.",
      });
    }

    const user = await User.findById(req.user.userId).select("+passwordHash");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      await logAuditEvent({
        actorId: user._id,
        actorRole: user.role,
        action: "PASSWORD_CHANGE_FAILED",
        resourceType: "User",
        resourceId: user._id,
        outcome: "Denied",
        ipAddress: req.ip,
      });

      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.passwordHash = newPassword;
    await user.save();

    await logAuditEvent({
      actorId: user._id,
      actorRole: user.role,
      action: "PASSWORD_CHANGED",
      resourceType: "User",
      resourceId: user._id,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    return next(error);
  }
};
