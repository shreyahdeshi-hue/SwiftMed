import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Consultation from "../models/Consultation.js";
import Doctor from "../models/Doctor.js";
import Prescription from "../models/Prescription.js";
import Patient from "../models/Patient.js";
import { dispatchNotification } from "../services/notificationService.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const ALLOWED_APPT_STATUSES = [
  "Scheduled",
  "In Progress",
  "Completed",
  "Cancelled",
  "No-Show",
];

const getDoctorForUser = async (userId) =>
  Doctor.findOne({ userId, isDeleted: false })
    .populate("userId", "name email phone")
    .populate("hospitalId", "name address contact")
    .populate("departmentId", "name code");

/**
 * GET /api/v1/doctor/profile
 */
export const getDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await getDoctorForUser(req.user.userId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/doctor/availability
 * Allows a doctor to update consultation fees, bio, languages, and availability schedule.
 */
export const updateDoctorAvailability = async (req, res, next) => {
  try {
    const {
      consultationFee,
      followUpFee,
      bio,
      languages,
      availability,
    } = req.body;

    const updates = {};
    if (consultationFee !== undefined) updates.consultationFee = Number(consultationFee);
    if (followUpFee !== undefined) updates.followUpFee = Number(followUpFee);
    if (bio !== undefined) updates.bio = String(bio).trim();
    if (Array.isArray(languages)) updates.languages = languages;
    if (availability && typeof availability === "object") {
      updates.availability = availability;
    }

    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user.userId, isDeleted: false },
      updates,
      { new: true, runValidators: true }
    )
      .populate("hospitalId", "name")
      .populate("departmentId", "name code");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DOCTOR_AVAILABILITY_UPDATED",
      resourceType: "Doctor",
      resourceId: doctor._id,
      departmentId: doctor.departmentId?._id || doctor.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: "Doctor availability and fee settings updated.",
      data: doctor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/doctor/appointments
 * Returns only appointments assigned to the logged-in doctor.
 */
export const getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      userId: req.user.userId,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate({
        path: "patientId",
        select: "dob gender bloodGroup guardian medicalHistory userId",
        populate: { path: "userId", select: "name email phone" },
      })
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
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
 * GET /api/v1/doctor/appointments/:id
 * Returns appointment, patient details, consultation, and prescription if owned by doctor.
 */
export const getDoctorAppointmentById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      userId: req.user.userId,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate({
        path: "patientId",
        select: "dob gender bloodGroup address guardian medicalHistory userId",
        populate: { path: "userId", select: "name email phone" },
      })
      .populate("hospitalId", "name address")
      .populate("departmentId", "name code")
      .lean();

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (String(appointment.doctorId) !== String(doctor._id)) {
      await logAuditEvent({
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "DOCTOR_UNAUTHORIZED_PATIENT_ACCESS",
        resourceType: "Appointment",
        resourceId: appointment._id,
        departmentId: doctor.departmentId,
        outcome: "Denied",
        ipAddress: req.ip,
      });

      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only access your own assigned patients.",
      });
    }

    const [consultation, prescription] = await Promise.all([
      Consultation.findOne({ appointmentId: appointment._id }).lean(),
      Prescription.findOne({ appointmentId: appointment._id }).lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        appointment,
        consultation,
        prescription,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/doctor/appointments/:id/status
 */
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, cancellationReason } = req.body;
    if (!ALLOWED_APPT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${ALLOWED_APPT_STATUSES.join(", ")}`,
      });
    }

    const doctor = await Doctor.findOne({
      userId: req.user.userId,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (String(appointment.doctorId) !== String(doctor._id)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only update your own appointments.",
      });
    }

    appointment.status = status;
    if (status === "Cancelled") {
      appointment.cancellationReason =
        cancellationReason || "Cancelled by doctor";
      appointment.cancelledBy = req.user.userId;
    }

    await appointment.save();

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DOCTOR_APPOINTMENT_STATUS_UPDATED",
      resourceType: "Appointment",
      resourceId: appointment._id,
      departmentId: doctor.departmentId,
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

/**
 * POST /api/v1/doctor/appointments/:id/consultation
 * Creates or updates consultation details for an assigned appointment.
 */
export const saveConsultation = async (req, res, next) => {
  try {
    const { vitals, chiefComplaints, observations, diagnosis } = req.body;

    if (!chiefComplaints || !diagnosis) {
      return res.status(400).json({
        success: false,
        message: "chiefComplaints and diagnosis are required.",
      });
    }

    const doctor = await Doctor.findOne({
      userId: req.user.userId,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (String(appointment.doctorId) !== String(doctor._id)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only consult on your own appointments.",
      });
    }

    const consultation = await Consultation.findOneAndUpdate(
      { appointmentId: appointment._id },
      {
        appointmentId: appointment._id,
        patientId: appointment.patientId,
        doctorId: doctor._id,
        vitals: vitals || {},
        chiefComplaints: String(chiefComplaints).trim(),
        observations: observations ? String(observations).trim() : "",
        diagnosis: String(diagnosis).trim(),
        consultedAt: new Date(),
      },
      { new: true, upsert: true, runValidators: true }
    );

    if (appointment.status === "Scheduled") {
      appointment.status = "In Progress";
      await appointment.save();
    }

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "CONSULTATION_RECORDED",
      resourceType: "Consultation",
      resourceId: consultation._id,
      departmentId: doctor.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { appointmentId: appointment._id.toString() },
    });

    return res.status(201).json({
      success: true,
      message: "Consultation saved successfully.",
      data: consultation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/doctor/appointments/:id/prescription
 * Creates a digital prescription linked to the consultation and marks the appointment Completed.
 */
export const createPrescription = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { medications, testsAdvised, followUpDate } = req.body;

    if (!Array.isArray(medications) || medications.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one medication is required.",
      });
    }

    const doctor = await Doctor.findOne({
      userId: req.user.userId,
      isDeleted: false,
    }).lean();

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (String(appointment.doctorId) !== String(doctor._id)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only prescribe for your own appointments.",
      });
    }

    const consultation = await Consultation.findOne({
      appointmentId: appointment._id,
    });
    if (!consultation) {
      return res.status(400).json({
        success: false,
        message:
          "Please save consultation observations and diagnosis before generating a prescription.",
      });
    }

    const prescriptionNumber = `RX-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    let createdPrescription;

    await session.withTransaction(async () => {
      const [rx] = await Prescription.create(
        [
          {
            prescriptionNumber,
            consultationId: consultation._id,
            appointmentId: appointment._id,
            patientId: appointment.patientId,
            doctorId: doctor._id,
            medications,
            testsAdvised: Array.isArray(testsAdvised) ? testsAdvised : [],
            followUpDate: followUpDate || undefined,
          },
        ],
        { session }
      );

      appointment.status = "Completed";
      await appointment.save({ session });
      createdPrescription = rx;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "PRESCRIPTION_ISSUED",
      resourceType: "Prescription",
      resourceId: createdPrescription._id,
      departmentId: doctor.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { prescriptionNumber },
    });

    const patientDoc = await Patient.findById(appointment.patientId)
      .select("userId")
      .lean();
    if (patientDoc?.userId) {
      await dispatchNotification({
        userId: patientDoc.userId,
        title: "Digital Prescription Ready",
        message: `Prescription ${prescriptionNumber} has been issued by your doctor.`,
        type: "prescription_available",
        channels: ["in_app", "email", "sms"],
        metadata: { prescriptionId: createdPrescription._id.toString() },
      });
    }

    return res.status(201).json({
      success: true,
      message: "Digital prescription generated successfully.",
      data: createdPrescription,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};
