import crypto from "node:crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import Appointment from "../models/Appointment.js";
import Bill from "../models/Bill.js";
import Patient from "../models/Patient.js";
import Payment from "../models/Payment.js";
import { dispatchNotification } from "../services/notificationService.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const isConfigured = (val) =>
  Boolean(val) && !String(val).startsWith("replace_with_");

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!isConfigured(keyId) || !isConfigured(keySecret)) {
    return null;
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const safeTimingCompare = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

/**
 * GET /api/v1/payments/my
 * Returns bills and payment history for the authenticated patient.
 */
export const getMyBillingAndPayments = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const [bills, payments] = await Promise.all([
      Bill.find({ patientId: patient._id })
        .populate("appointmentId", "bookingCode appointmentDate timeSlot status")
        .populate("hospitalId", "name")
        .sort({ createdAt: -1 })
        .lean(),
      Payment.find({ patientId: patient._id })
        .populate({
          path: "billId",
          select: "billNumber totalAmount status hospitalId",
          populate: { path: "hospitalId", select: "name" },
        })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      data: { bills, payments },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/payments/demo
 * Processes an internal SwiftMed demo payment (SUCCESS or FAILED) atomically.
 */
export const processDemoPayment = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { billId, outcome } = req.body;
    const normalizedOutcome = String(outcome || "").trim().toUpperCase();

    if (!billId || !["SUCCESS", "FAILED"].includes(normalizedOutcome)) {
      return res.status(400).json({
        success: false,
        message: "billId and valid outcome ('SUCCESS' or 'FAILED') are required.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const bill = await Bill.findOne({ _id: billId, patientId: patient._id })
      .populate("hospitalId", "name")
      .lean();
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found.",
      });
    }

    if (bill.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot pay a cancelled bill.",
      });
    }

    if (bill.status !== "Unpaid") {
      return res.status(409).json({
        success: false,
        message: `Bill is already ${bill.status}. Duplicate payment prevented.`,
      });
    }

    const verifiedAmount = bill.totalAmount;
    const uniqueSuffix = `${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
    const transactionId = `TXN-${uniqueSuffix}`;
    const demoOrderId = `DEMO-ORD-${uniqueSuffix}`;

    if (normalizedOutcome === "FAILED") {
      const failedPayment = await Payment.create({
        billId: bill._id,
        patientId: patient._id,
        transactionId,
        razorpayOrderId: demoOrderId,
        amount: verifiedAmount,
        currency: "INR",
        paymentMode: "DEMO",
        status: "Failed",
      });

      await logAuditEvent({
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "DEMO_PAYMENT_FAILED",
        resourceType: "Payment",
        resourceId: failedPayment._id,
        outcome: "Denied",
        ipAddress: req.ip,
        details: { billNumber: bill.billNumber, transactionId },
      });

      return res.status(200).json({
        success: true,
        message: "Simulated payment failed. Consultation bill remains Unpaid.",
        data: {
          outcome: "FAILED",
          payment: failedPayment,
          bill,
        },
      });
    }

    let createdPayment;
    let updatedBill;
    const receiptNumber = `RCPT-${uniqueSuffix}`;

    await session.withTransaction(async () => {
      updatedBill = await Bill.findOneAndUpdate(
        { _id: bill._id, patientId: patient._id, status: "Unpaid" },
        { $set: { status: "Paid" } },
        { new: true, session }
      ).populate("hospitalId", "name");

      if (!updatedBill) {
        const err = new Error(
          "Bill is already Paid or cannot be paid. Duplicate payment prevented."
        );
        err.statusCode = 409;
        throw err;
      }

      const [paymentDoc] = await Payment.create(
        [
          {
            billId: updatedBill._id,
            patientId: patient._id,
            transactionId,
            razorpayOrderId: demoOrderId,
            razorpayPaymentId: transactionId,
            amount: verifiedAmount,
            currency: "INR",
            paymentMode: "DEMO",
            status: "Successful",
            receiptNumber,
            paidAt: new Date(),
          },
        ],
        { session }
      );
      createdPayment = paymentDoc;

      if (updatedBill.appointmentId) {
        await Appointment.findByIdAndUpdate(
          updatedBill.appointmentId,
          { paymentStatus: "Successful" },
          { session }
        );
      }
    });

    await dispatchNotification({
      userId: req.user.userId,
      title: "Demo Payment Confirmed",
      message: `Demo payment of ₹${verifiedAmount} for ${bill.billNumber} succeeded. Receipt: ${receiptNumber}`,
      type: "payment_confirmation",
      channels: ["in_app"],
      metadata: {
        paymentId: createdPayment._id.toString(),
        transactionId,
        receiptNumber,
      },
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "DEMO_PAYMENT_SUCCESS",
      resourceType: "Payment",
      resourceId: createdPayment._id,
      outcome: "Success",
      ipAddress: req.ip,
      details: { billNumber: bill.billNumber, transactionId, receiptNumber },
    });

    return res.status(200).json({
      success: true,
      message: "Demo payment successful!",
      data: {
        outcome: "SUCCESS",
        payment: createdPayment,
        bill: updatedBill,
      },
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * POST /api/v1/payments/create-order
 * Calls Razorpay Orders API outside any DB transaction, then persists Pending Payment.
 */
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { billId } = req.body;
    if (!billId) {
      return res.status(400).json({
        success: false,
        message: "billId is required.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const bill = await Bill.findOne({ _id: billId, patientId: patient._id });
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: "Bill not found.",
      });
    }

    if (bill.status !== "Unpaid") {
      return res.status(400).json({
        success: false,
        message: `Bill is already ${bill.status}.`,
      });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay keys are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.",
      });
    }

    // External API call happens BEFORE any DB transaction
    const order = await razorpay.orders.create({
      amount: Math.round(bill.totalAmount * 100), // paise
      currency: "INR",
      receipt: bill.billNumber,
    });

    const payment = await Payment.create({
      billId: bill._id,
      patientId: patient._id,
      razorpayOrderId: order.id,
      amount: bill.totalAmount,
      currency: "INR",
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentId: payment._id,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/payments/verify
 * Verifies HMAC-SHA256 signature BEFORE opening a DB transaction to update Payment, Bill, and Appointment.
 */
export const verifyRazorpayPayment = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = req.body;

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({
        success: false,
        message:
          "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.",
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!isConfigured(keySecret)) {
      return res.status(503).json({
        success: false,
        message: "RAZORPAY_KEY_SECRET is not configured.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    if (!safeTimingCompare(expectedSignature, signature)) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: orderId },
        { status: "Failed" }
      );
      return res.status(400).json({
        success: false,
        message: "Invalid Razorpay payment signature.",
      });
    }

    let updatedPayment;
    let updatedBill;

    await session.withTransaction(async () => {
      const payment = await Payment.findOne({
        razorpayOrderId: orderId,
      }).session(session);
      if (!payment) {
        const err = new Error("Payment order record not found.");
        err.statusCode = 404;
        throw err;
      }

      if (payment.status === "Successful") {
        updatedPayment = payment;
        return;
      }

      const existingBill = await Bill.findById(payment.billId).session(session);
      if (!existingBill || existingBill.status === "Cancelled") {
        const err = new Error("Cannot verify payment for a cancelled bill.");
        err.statusCode = 400;
        throw err;
      }

      payment.razorpayPaymentId = paymentId;
      payment.razorpaySignature = signature;
      payment.status = "Successful";
      payment.receiptNumber = `RCPT-${Date.now().toString(36).toUpperCase()}`;
      payment.paidAt = new Date();
      await payment.save({ session });

      updatedBill = await Bill.findByIdAndUpdate(
        payment.billId,
        { status: "Paid" },
        { new: true, session }
      );

      if (updatedBill?.appointmentId) {
        await Appointment.findByIdAndUpdate(
          updatedBill.appointmentId,
          { paymentStatus: "Successful" },
          { session }
        );
      }

      updatedPayment = payment;
    });

    await dispatchNotification({
      userId: req.user.userId,
      title: "Payment Confirmed",
      message: `Payment of ₹${updatedPayment.amount} received. Receipt: ${updatedPayment.receiptNumber}`,
      type: "payment_confirmation",
      channels: ["in_app", "email"],
      metadata: {
        paymentId: updatedPayment._id.toString(),
        receiptNumber: updatedPayment.receiptNumber,
      },
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "PAYMENT_VERIFIED",
      resourceType: "Payment",
      resourceId: updatedPayment._id,
      outcome: "Success",
      ipAddress: req.ip,
      details: { receiptNumber: updatedPayment.receiptNumber },
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified and confirmed.",
      data: {
        payment: {
          _id: updatedPayment._id,
          status: updatedPayment.status,
          amount: updatedPayment.amount,
          receiptNumber: updatedPayment.receiptNumber,
          paidAt: updatedPayment.paidAt,
        },
        bill: updatedBill,
      },
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * POST /api/v1/payments/webhook
 * Validates X-Razorpay-Signature and processes payment/refund events idempotently.
 */
export const handleRazorpayWebhook = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    if (!isConfigured(webhookSecret)) {
      return res.status(503).json({
        success: false,
        message: "RAZORPAY_WEBHOOK_SECRET is not configured.",
      });
    }

    const rawBody = req.rawBody
      ? req.rawBody.toString("utf8")
      : JSON.stringify(req.body);
    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (!safeTimingCompare(expected, signature)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    const event = req.body?.event;
    const entity = req.body?.payload?.payment?.entity;
    const refundEntity = req.body?.payload?.refund?.entity;

    if (event === "payment.captured" && entity?.order_id) {
      await session.withTransaction(async () => {
        const payment = await Payment.findOne({
          razorpayOrderId: entity.order_id,
        }).session(session);
        if (!payment || payment.status === "Successful") return; // Idempotent

        payment.razorpayPaymentId = entity.id;
        payment.status = "Successful";
        payment.receiptNumber =
          payment.receiptNumber || `RCPT-${Date.now().toString(36).toUpperCase()}`;
        payment.paidAt = payment.paidAt || new Date();
        await payment.save({ session });

        const bill = await Bill.findByIdAndUpdate(
          payment.billId,
          { status: "Paid" },
          { new: true, session }
        );
        if (bill?.appointmentId) {
          await Appointment.findByIdAndUpdate(
            bill.appointmentId,
            { paymentStatus: "Successful" },
            { session }
          );
        }
      });
    } else if (event === "payment.failed" && entity?.order_id) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: entity.order_id, status: "Pending" },
        { status: "Failed" }
      );
    } else if (event === "refund.processed" && refundEntity?.payment_id) {
      await session.withTransaction(async () => {
        const payment = await Payment.findOne({
          razorpayPaymentId: refundEntity.payment_id,
        }).session(session);
        if (!payment || payment.status === "Refunded") return; // Idempotent

        payment.status = "Refunded";
        payment.refundId = refundEntity.id;
        await payment.save({ session });

        const bill = await Bill.findByIdAndUpdate(
          payment.billId,
          { status: "Refunded" },
          { new: true, session }
        );
        if (bill?.appointmentId) {
          await Appointment.findByIdAndUpdate(
            bill.appointmentId,
            { paymentStatus: "Refunded" },
            { session }
          );
        }
      });
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};

/**
 * POST /api/v1/payments/:id/refund
 * Initiates a Razorpay refund outside any DB transaction, then updates Payment, Bill, and Appointment.
 */
export const refundPayment = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    if (req.user.role === "patient") {
      const patient = await Patient.findOne({ userId: req.user.userId }).lean();
      if (!patient || String(patient._id) !== String(payment.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden. You can only refund your own payments.",
        });
      }
    }

    if (payment.status !== "Successful" || !payment.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: "Only Successful payments with a Razorpay payment ID can be refunded.",
      });
    }

    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Razorpay keys are not configured on the server.",
      });
    }

    // External API call BEFORE DB transaction
    const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: Math.round(payment.amount * 100),
    });

    await session.withTransaction(async () => {
      payment.status = "Refunded";
      payment.refundId = refund.id;
      await payment.save({ session });

      const bill = await Bill.findByIdAndUpdate(
        payment.billId,
        { status: "Refunded" },
        { new: true, session }
      );
      if (bill?.appointmentId) {
        await Appointment.findByIdAndUpdate(
          bill.appointmentId,
          { paymentStatus: "Refunded" },
          { session }
        );
      }
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "PAYMENT_REFUNDED",
      resourceType: "Payment",
      resourceId: payment._id,
      outcome: "Success",
      ipAddress: req.ip,
      details: { refundId: refund.id },
    });

    return res.status(200).json({
      success: true,
      message: "Payment refunded successfully.",
      data: payment,
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};
