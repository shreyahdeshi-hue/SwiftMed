import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Bill from "../models/Bill.js";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { dispatchNotification } from "../services/notificationService.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const generateCode = (prefix) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;

/**
 * POST /api/v1/appointments
 * Books a doctor appointment for the authenticated patient and creates a bill atomically.
 */
export const createAppointment = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { doctorId, appointmentDate, timeSlot, reason } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: "doctorId, appointmentDate, and timeSlot are required.",
      });
    }

    const normalizedDate = new Date(`${appointmentDate}T00:00:00.000Z`);
    if (Number.isNaN(normalizedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointmentDate. Use YYYY-MM-DD format.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const doctor = await Doctor.findOne({
      _id: doctorId,
      isActive: true,
      isVerified: true,
      isDeleted: false,
    });
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Selected doctor is not available.",
      });
    }

    let createdAppointment;
    let createdBill;

    await session.withTransaction(async () => {
      const [appointment] = await Appointment.create(
        [
          {
            bookingCode: generateCode("APT"),
            patientId: patient._id,
            doctorId: doctor._id,
            hospitalId: doctor.hospitalId,
            departmentId: doctor.departmentId,
            appointmentDate: normalizedDate,
            timeSlot: String(timeSlot).trim(),
            reason: reason ? String(reason).trim() : "",
            status: "Scheduled",
            paymentStatus: "Pending",
          },
        ],
        { session }
      );

      const [bill] = await Bill.create(
        [
          {
            billNumber: generateCode("BILL"),
            appointmentId: appointment._id,
            patientId: patient._id,
            doctorId: doctor._id,
            hospitalId: doctor.hospitalId,
            lineItems: [
              {
                label: `Consultation Fee (${doctor.specialization})`,
                amount: doctor.consultationFee,
              },
            ],
            totalAmount: doctor.consultationFee,
            status: "Unpaid",
          },
        ],
        { session }
      );

      createdAppointment = appointment;
      createdBill = bill;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "APPOINTMENT_BOOKED",
      resourceType: "Appointment",
      resourceId: createdAppointment._id,
      departmentId: doctor.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { bookingCode: createdAppointment.bookingCode },
    });

    await Promise.all([
      dispatchNotification({
        userId: req.user.userId,
        title: "Appointment Confirmed",
        message: `Booking ${createdAppointment.bookingCode} scheduled on ${appointmentDate} at ${timeSlot}.`,
        type: "appointment_confirmation",
        channels: ["in_app", "email", "sms"],
        metadata: { appointmentId: createdAppointment._id.toString() },
      }),
      dispatchNotification({
        userId: doctor.userId,
        title: "New Patient Appointment",
        message: `New appointment ${createdAppointment.bookingCode} booked for ${appointmentDate} at ${timeSlot}.`,
        type: "doctor_appointment",
        channels: ["in_app", "email"],
        metadata: { appointmentId: createdAppointment._id.toString() },
      }),
    ]);

    const populated = await Appointment.findById(createdAppointment._id)
      .populate({
        path: "doctorId",
        select: "specialization consultationFee userId",
        populate: { path: "userId", select: "name" },
      })
      .populate("hospitalId", "name address")
      .populate("departmentId", "name code")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      data: {
        appointment: populated,
        bill: createdBill,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This time slot is already booked. Please choose another available slot.",
      });
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * GET /api/v1/appointments/my
 * Lists appointments for the authenticated patient.
 */
export const getMyAppointments = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate({
        path: "doctorId",
        select: "specialization consultationFee qualifications userId",
        populate: { path: "userId", select: "name" },
      })
      .populate("hospitalId", "name address contact")
      .populate("departmentId", "name code")
      .sort({ appointmentDate: -1, createdAt: -1 })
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
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels a Scheduled appointment owned by the authenticated patient.
 */
export const cancelMyAppointment = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: patient._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "Scheduled") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'.`,
      });
    }

    appointment.status = "Cancelled";
    appointment.cancellationReason =
      req.body?.reason || "Cancelled by patient";
    appointment.cancelledBy = req.user.userId;
    await appointment.save();

    await Bill.updateMany(
      { appointmentId: appointment._id, status: "Unpaid" },
      { $set: { status: "Cancelled" } }
    );

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "APPOINTMENT_CANCELLED",
      resourceType: "Appointment",
      resourceId: appointment._id,
      departmentId: appointment.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { bookingCode: appointment.bookingCode },
    });

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      data: appointment,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/reschedule
 * Reschedules a Scheduled appointment owned by the authenticated patient.
 */
export const rescheduleMyAppointment = async (req, res, next) => {
  try {
    const { appointmentDate, timeSlot } = req.body;
    if (!appointmentDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: "appointmentDate and timeSlot are required.",
      });
    }

    const normalizedDate = new Date(`${appointmentDate}T00:00:00.000Z`);
    if (Number.isNaN(normalizedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointmentDate. Use YYYY-MM-DD format.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: patient._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "Scheduled") {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment with status '${appointment.status}'.`,
      });
    }

    appointment.appointmentDate = normalizedDate;
    appointment.timeSlot = String(timeSlot).trim();
    await appointment.save();

    await dispatchNotification({
      userId: req.user.userId,
      title: "Appointment Rescheduled",
      message: `Booking ${appointment.bookingCode} moved to ${appointmentDate} at ${appointment.timeSlot}.`,
      type: "appointment_rescheduled",
      channels: ["in_app", "email"],
      metadata: { appointmentId: appointment._id.toString() },
    });

    return res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully.",
      data: appointment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "The selected new time slot is already booked.",
      });
    }
    return next(error);
  }
};
