import mongoose from "mongoose";
import Ambulance from "../models/Ambulance.js";
import DepartmentAdmin from "../models/DepartmentAdmin.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import Notification from "../models/Notification.js";
import Patient from "../models/Patient.js";
import User from "../models/User.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const EMERGENCY_STATUSES = [
  "Requested",
  "Admin Notified",
  "Ambulance Assigned",
  "On the Way",
  "Patient Picked Up",
  "Completed",
  "Cancelled",
];

/**
 * POST /api/v1/emergencies
 * Public or authenticated Patient submits an emergency request.
 */
export const createEmergencyRequest = async (req, res, next) => {
  try {
    const {
      patientName,
      patientPhone,
      bloodGroup,
      guardianName,
      guardianPhone,
      hospitalId,
      departmentId,
      emergencyType,
      description,
      location,
    } = req.body;

    let patientId = null;
    let resolvedName = patientName;
    let resolvedPhone = patientPhone;
    let resolvedBloodGroup = bloodGroup;
    let resolvedGuardianName = guardianName;
    let resolvedGuardianPhone = guardianPhone;

    if (req.user?.role === "patient") {
      const [userDoc, patientDoc] = await Promise.all([
        User.findById(req.user.userId).lean(),
        Patient.findOne({ userId: req.user.userId }).lean(),
      ]);
      if (patientDoc) {
        patientId = patientDoc._id;
        resolvedName = resolvedName || userDoc?.name;
        resolvedPhone = resolvedPhone || userDoc?.phone;
        resolvedBloodGroup = resolvedBloodGroup || patientDoc.bloodGroup;
        resolvedGuardianName =
          resolvedGuardianName || patientDoc.guardian?.name;
        resolvedGuardianPhone =
          resolvedGuardianPhone || patientDoc.guardian?.phone;
      }
    }

    if (
      !resolvedName ||
      !resolvedPhone ||
      !resolvedGuardianName ||
      !resolvedGuardianPhone ||
      !emergencyType
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Patient name/phone, guardian name/phone, and emergencyType are required.",
      });
    }

    const requestCode = `EMG-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    const emergency = await EmergencyRequest.create({
      requestCode,
      patientId,
      patientSnapshot: {
        name: resolvedName,
        phone: resolvedPhone,
        bloodGroup: resolvedBloodGroup,
      },
      guardianContact: {
        name: resolvedGuardianName,
        phone: resolvedGuardianPhone,
      },
      hospitalId: hospitalId || undefined,
      departmentId: departmentId || undefined,
      emergencyType,
      description,
      location: location || {},
      status: "Requested",
    });

    // Notify relevant admins (in-app) and transition status to Admin Notified
    const adminUserIds = new Set();
    const superAdmins = await User.find({
      role: "super_admin",
      isActive: true,
    })
      .select("_id")
      .lean();
    superAdmins.forEach((sa) => adminUserIds.add(sa._id.toString()));

    if (departmentId) {
      const deptAdmin = await DepartmentAdmin.findOne({
        departmentId,
        isActive: true,
      })
        .select("userId")
        .lean();
      if (deptAdmin) adminUserIds.add(deptAdmin.userId.toString());
    }

    if (adminUserIds.size > 0) {
      await Notification.insertMany(
        Array.from(adminUserIds).map((uid) => ({
          userId: uid,
          title: `Emergency Alert: ${emergencyType}`,
          message: `Request ${requestCode} for ${resolvedName}. Guardian: ${resolvedGuardianPhone}`,
          type: "emergency_alert",
          channels: ["in_app", "email", "sms"],
          metadata: { requestCode, emergencyId: emergency._id.toString() },
        }))
      );
      emergency.status = "Admin Notified";
      await emergency.save();
    }

    await logAuditEvent({
      actorId: req.user?.userId || null,
      actorRole: req.user?.role || "public",
      action: "EMERGENCY_REQUEST_CREATED",
      resourceType: "EmergencyRequest",
      resourceId: emergency._id,
      departmentId: departmentId || null,
      outcome: "Success",
      ipAddress: req.ip,
      details: { requestCode, emergencyType },
    });

    return res.status(201).json({
      success: true,
      message:
        "Emergency request submitted. Please also call 112 directly if life-threatening.",
      data: emergency,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/emergencies/track/:code
 * Public/patient tracking by requestCode.
 */
export const trackEmergencyByCode = async (req, res, next) => {
  try {
    const emergency = await EmergencyRequest.findOne({
      requestCode: String(req.params.code).trim().toUpperCase(),
    })
      .populate("hospitalId", "name contact")
      .populate("departmentId", "name")
      .populate("ambulanceId", "vehicleNumber driverName driverPhone type")
      .lean();

    if (!emergency) {
      return res.status(404).json({
        success: false,
        message: "Emergency request not found.",
      });
    }

    return res.status(200).json({ success: true, data: emergency });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/emergencies/my
 */
export const getMyEmergencies = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const list = await EmergencyRequest.find({ patientId: patient._id })
      .populate("hospitalId", "name")
      .populate("ambulanceId", "vehicleNumber driverName driverPhone type")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/emergencies
 * Dept Admin sees department-scoped or unassigned hospital emergencies; Super Admin sees all.
 */
export const getAdminEmergencies = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "department_admin"
        ? {
            $or: [
              { departmentId: req.user.departmentId },
              { hospitalId: req.user.hospitalId, departmentId: null },
            ],
          }
        : {};

    const list = await EmergencyRequest.find(filter)
      .populate("hospitalId", "name")
      .populate("departmentId", "name")
      .populate("ambulanceId", "vehicleNumber driverName driverPhone type")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/emergencies/:id/assign-ambulance
 */
export const assignAmbulance = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { ambulanceId } = req.body;
    if (!ambulanceId) {
      return res.status(400).json({
        success: false,
        message: "ambulanceId is required.",
      });
    }

    let updatedEmergency;

    await session.withTransaction(async () => {
      const emergency = await EmergencyRequest.findById(req.params.id).session(
        session
      );
      if (!emergency) {
        const err = new Error("Emergency request not found.");
        err.statusCode = 404;
        throw err;
      }

      const ambulance = await Ambulance.findOneAndUpdate(
        { _id: ambulanceId, availabilityStatus: "Available" },
        { availabilityStatus: "Dispatched" },
        { new: true, session }
      );
      if (!ambulance) {
        const err = new Error("Ambulance is not available for dispatch.");
        err.statusCode = 409;
        throw err;
      }

      emergency.ambulanceId = ambulance._id;
      emergency.status = "Ambulance Assigned";
      await emergency.save({ session });
      updatedEmergency = emergency;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "AMBULANCE_ASSIGNED",
      resourceType: "EmergencyRequest",
      resourceId: updatedEmergency._id,
      departmentId: updatedEmergency.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { requestCode: updatedEmergency.requestCode },
    });

    return res.status(200).json({
      success: true,
      message: "Ambulance assigned successfully.",
      data: updatedEmergency,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * PATCH /api/v1/emergencies/:id/status
 */
export const updateEmergencyStatus = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { status } = req.body;
    if (!EMERGENCY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${EMERGENCY_STATUSES.join(", ")}`,
      });
    }

    let updatedEmergency;

    await session.withTransaction(async () => {
      const emergency = await EmergencyRequest.findById(req.params.id).session(
        session
      );
      if (!emergency) {
        const err = new Error("Emergency request not found.");
        err.statusCode = 404;
        throw err;
      }

      emergency.status = status;
      await emergency.save({ session });

      if (
        (status === "Completed" || status === "Cancelled") &&
        emergency.ambulanceId
      ) {
        await Ambulance.findByIdAndUpdate(
          emergency.ambulanceId,
          { availabilityStatus: "Available" },
          { session }
        );
      }

      updatedEmergency = emergency;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "EMERGENCY_STATUS_UPDATED",
      resourceType: "EmergencyRequest",
      resourceId: updatedEmergency._id,
      departmentId: updatedEmergency.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { status },
    });

    return res.status(200).json({
      success: true,
      message: `Emergency status updated to ${status}.`,
      data: updatedEmergency,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * Ambulance Fleet Management
 */
export const getAmbulances = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "department_admin"
        ? { hospitalId: req.user.hospitalId }
        : {};
    const list = await Ambulance.find(filter)
      .populate("hospitalId", "name")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    return next(error);
  }
};

export const createAmbulance = async (req, res, next) => {
  try {
    const hospitalId =
      req.user.role === "department_admin"
        ? req.user.hospitalId
        : req.body.hospitalId;
    const { vehicleNumber, driverName, driverPhone, type } = req.body;

    if (!hospitalId || !vehicleNumber || !driverName || !driverPhone) {
      return res.status(400).json({
        success: false,
        message: "hospitalId, vehicleNumber, driverName, and driverPhone are required.",
      });
    }

    const ambulance = await Ambulance.create({
      hospitalId,
      vehicleNumber,
      driverName,
      driverPhone,
      type: type || "Basic",
    });

    return res.status(201).json({
      success: true,
      message: "Ambulance added to fleet.",
      data: ambulance,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An ambulance with this vehicle number already exists.",
      });
    }
    return next(error);
  }
};
