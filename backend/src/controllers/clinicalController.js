import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import MedicalRecord from "../models/MedicalRecord.js";
import Patient from "../models/Patient.js";
import Prescription from "../models/Prescription.js";
import User from "../models/User.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const PRIVATE_RECORDS_DIR = path.resolve(
  process.cwd(),
  "private_uploads",
  "medical_records"
);

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * GET /api/v1/prescriptions/my
 */
export const getMyPrescriptions = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate({
        path: "doctorId",
        select: "specialization qualifications registrationNumber userId hospitalId departmentId",
        populate: [
          { path: "userId", select: "name" },
          { path: "hospitalId", select: "name address" },
          { path: "departmentId", select: "name" },
        ],
      })
      .populate("appointmentId", "bookingCode appointmentDate timeSlot")
      .sort({ issuedAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: prescriptions });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/medical-records
 * Stores patient medical record in private server storage (never public static URLs).
 */
export const uploadMedicalRecord = async (req, res, next) => {
  try {
    const { title, recordType, originalName, mimeType, fileBase64, appointmentId } =
      req.body;

    if (!title || !recordType || !originalName || !mimeType || !fileBase64) {
      return res.status(400).json({
        success: false,
        message:
          "title, recordType, originalName, mimeType, and fileBase64 are required.",
      });
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported file type. Allowed: PDF, PNG, JPEG, WEBP.",
      });
    }

    const base64Data = String(fileBase64).replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    if (!buffer.length || buffer.length > MAX_FILE_BYTES) {
      return res.status(400).json({
        success: false,
        message: "File must be between 1 byte and 5 MB.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    await fs.mkdir(PRIVATE_RECORDS_DIR, { recursive: true });
    const storageKey = `${crypto.randomUUID()}-${path
      .basename(originalName)
      .replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const fullPath = path.join(PRIVATE_RECORDS_DIR, storageKey);
    await fs.writeFile(fullPath, buffer);

    const record = await MedicalRecord.create({
      patientId: patient._id,
      appointmentId: appointmentId || undefined,
      title: String(title).trim(),
      recordType: String(recordType).trim(),
      storageKey,
      originalName: path.basename(originalName),
      mimeType,
      fileSize: buffer.length,
      uploadedBy: req.user.userId,
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "MEDICAL_RECORD_UPLOADED",
      resourceType: "MedicalRecord",
      resourceId: record._id,
      outcome: "Success",
      ipAddress: req.ip,
      details: { recordType, fileSize: buffer.length },
    });

    return res.status(201).json({
      success: true,
      message: "Medical record uploaded securely.",
      data: record,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/medical-records/my
 */
export const getMyMedicalRecords = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const records = await MedicalRecord.find({ patientId: patient._id })
      .sort({ uploadedAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: records });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/medical-records/:id/download
 * Authenticated & authorized download: owning Patient, treating Doctor, or Super Admin.
 */
export const downloadMedicalRecord = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findById(req.params.id).lean();
    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Medical record not found.",
      });
    }

    let authorized = false;

    if (req.user.role === "super_admin") {
      authorized = true;
    } else if (req.user.role === "patient") {
      const patient = await Patient.findOne({ userId: req.user.userId }).lean();
      if (patient && String(patient._id) === String(record.patientId)) {
        authorized = true;
      }
    } else if (req.user.role === "doctor") {
      const doctor = await Doctor.findOne({ userId: req.user.userId }).lean();
      if (doctor) {
        const hasRelationship = await Appointment.exists({
          doctorId: doctor._id,
          patientId: record.patientId,
        });
        if (hasRelationship) authorized = true;
      }
    }

    if (!authorized) {
      await logAuditEvent({
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "MEDICAL_RECORD_ACCESS_DENIED",
        resourceType: "MedicalRecord",
        resourceId: record._id,
        outcome: "Denied",
        ipAddress: req.ip,
      });

      return res.status(403).json({
        success: false,
        message: "Forbidden. You are not authorized to access this medical record.",
      });
    }

    const fullPath = path.join(
      PRIVATE_RECORDS_DIR,
      path.basename(record.storageKey)
    );
    const fileBuffer = await fs.readFile(fullPath);

    res.setHeader("Content-Type", record.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${record.originalName}"`
    );
    return res.send(fileBuffer);
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Stored medical file not found.",
      });
    }
    return next(error);
  }
};

/**
 * GET /api/v1/patients/profile
 */
export const getPatientProfile = async (req, res, next) => {
  try {
    const [user, patient] = await Promise.all([
      User.findById(req.user.userId).lean(),
      Patient.findOne({ userId: req.user.userId }).lean(),
    ]);
    if (!user || !patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }
    return res.status(200).json({ success: true, data: { user, patient } });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/patients/profile
 */
export const updatePatientProfile = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      dob,
      gender,
      bloodGroup,
      address,
      guardian,
      medicalHistory,
    } = req.body;

    if (name || phone) {
      await User.findByIdAndUpdate(
        req.user.userId,
        {
          ...(name ? { name: String(name).trim() } : {}),
          ...(phone ? { phone: String(phone).trim() } : {}),
        },
        { runValidators: true }
      );
    }

    const patient = await Patient.findOneAndUpdate(
      { userId: req.user.userId },
      {
        ...(dob !== undefined ? { dob: dob || null } : {}),
        ...(gender ? { gender } : {}),
        ...(bloodGroup ? { bloodGroup } : {}),
        ...(address ? { address } : {}),
        ...(guardian ? { guardian } : {}),
        ...(medicalHistory ? { medicalHistory } : {}),
      },
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient profile updated.",
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
};
