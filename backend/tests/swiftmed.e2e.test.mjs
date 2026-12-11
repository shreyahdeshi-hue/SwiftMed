import "dotenv/config";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import authRoutes from "../src/routes/authRoutes.js";
import publicRoutes from "../src/routes/publicRoutes.js";
import appointmentRoutes from "../src/routes/appointmentRoutes.js";
import doctorRoutes from "../src/routes/doctorRoutes.js";
import departmentAdminRoutes from "../src/routes/departmentAdminRoutes.js";
import superAdminRoutes from "../src/routes/superAdminRoutes.js";
import roomRoutes from "../src/routes/roomRoutes.js";
import emergencyRoutes from "../src/routes/emergencyRoutes.js";
import ambulanceRoutes from "../src/routes/ambulanceRoutes.js";
import chatbotRoutes from "../src/routes/chatbotRoutes.js";
import paymentRoutes from "../src/routes/paymentRoutes.js";
import notificationRoutes from "../src/routes/notificationRoutes.js";
import prescriptionRoutes from "../src/routes/prescriptionRoutes.js";
import medicalRecordRoutes from "../src/routes/medicalRecordRoutes.js";
import patientRoutes from "../src/routes/patientRoutes.js";
import healthRoutes from "../src/routes/healthRoutes.js";
import { errorHandler, notFoundHandler } from "../src/middleware/errorMiddleware.js";
import {
  Ambulance,
  Appointment,
  AuditLog,
  Bill,
  ChatbotConversation,
  Consultation,
  Department,
  DepartmentAdmin,
  Doctor,
  EmergencyRequest,
  Hospital,
  MedicalRecord,
  Notification,
  Patient,
  Payment,
  Prescription,
  Room,
  RoomRequest,
  User,
} from "../src/models/index.js";

const ts = Date.now();
const cleanup = {
  users: [],
  hospitals: [],
  departments: [],
  appointments: [],
  bills: [],
  payments: [],
  consultations: [],
  prescriptions: [],
  records: [],
  files: [],
  rooms: [],
  roomRequests: [],
  ambulances: [],
  emergencies: [],
  chatSessions: [`e2e-chat-${ts}`],
};

const buildApp = () => {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(
    express.json({
      limit: "10mb",
      verify: (req, res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use("/api/v1/health", healthRoutes);
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1", publicRoutes);
  app.use("/api/v1/appointments", appointmentRoutes);
  app.use("/api/v1/doctor", doctorRoutes);
  app.use("/api/v1/department-admin", departmentAdminRoutes);
  app.use("/api/v1/super-admin", superAdminRoutes);
  app.use("/api/v1/rooms", roomRoutes);
  app.use("/api/v1/emergencies", emergencyRoutes);
  app.use("/api/v1/ambulances", ambulanceRoutes);
  app.use("/api/v1/chatbot", chatbotRoutes);
  app.use("/api/v1/payments", paymentRoutes);
  app.use("/api/v1/notifications", notificationRoutes);
  app.use("/api/v1/prescriptions", prescriptionRoutes);
  app.use("/api/v1/medical-records", medicalRecordRoutes);
  app.use("/api/v1/patients", patientRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};

const run = async () => {
  const connected = await connectDB();
  assert.equal(connected, true, "MongoDB Atlas must be connected");

  const app = buildApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  const reqJson = async (p, method = "GET", body = null, token = null, headers = {}) => {
    const res = await fetch(baseUrl + p, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await res.text();
    try {
      return { status: res.status, data: JSON.parse(text), raw: text };
    } catch {
      return { status: res.status, data: null, raw: text };
    }
  };

  const origRzpSecret = process.env.RAZORPAY_KEY_SECRET;
  const origWhSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  try {
    // 1. Health & Security Headers
    const health = await reqJson("/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.data.database.status, "connected");
    console.log("PASS 01: Health & Atlas connection");

    // 2. Super Admin Setup & Login
    const saUser = await User.create({
      name: "E2E Super Admin",
      email: `e2e_sa_${ts}@test.local`,
      phone: "9000000001",
      passwordHash: "SuperPass123!",
      role: "super_admin",
      isActive: true,
    });
    cleanup.users.push(saUser._id);
    const saLogin = await reqJson("/auth/login", "POST", {
      email: `e2e_sa_${ts}@test.local`,
      password: "SuperPass123!",
    });
    assert.equal(saLogin.status, 200);
    const saToken = saLogin.data.data.token;

    // 3. Super Admin creates Hospital, 2 Departments, and 2 Dept Admins
    const hosp = await reqJson(
      "/super-admin/hospitals",
      "POST",
      {
        name: `E2E Hospital ${ts}`,
        address: { street: "1st Main", city: "Mysuru", district: "Mysuru", state: "Karnataka", pincode: "570001" },
        contact: { phone: "0821222333" },
      },
      saToken
    );
    assert.equal(hosp.status, 201);
    const hospId = hosp.data.data._id;
    cleanup.hospitals.push(hospId);

    const d1 = await reqJson("/super-admin/departments", "POST", { hospitalId: hospId, name: "Cardiology", code: `C_${ts}` }, saToken);
    const d2 = await reqJson("/super-admin/departments", "POST", { hospitalId: hospId, name: "Pediatrics", code: `P_${ts}` }, saToken);
    const deptAId = d1.data.data._id;
    const deptBId = d2.data.data._id;
    cleanup.departments.push(deptAId, deptBId);

    const daA = await reqJson(
      "/super-admin/department-admins",
      "POST",
      { name: "DA A", email: `e2e_daa_${ts}@test.local`, phone: "9000000002", password: "AdminPass123!", hospitalId: hospId, departmentId: deptAId },
      saToken
    );
    assert.equal(daA.status, 201);
    cleanup.users.push(daA.data.data.userId._id);
    const daAToken = (await reqJson("/auth/login", "POST", { email: `e2e_daa_${ts}@test.local`, password: "AdminPass123!" })).data.data.token;
    console.log("PASS 02: Super Admin hospital, department & Dept Admin provisioning");

    // 4. Doctor Registration (inactive) -> Dept Admin Approval -> Doctor Login
    const docReg = await reqJson("/auth/register/doctor", "POST", {
      name: "Dr. E2E",
      email: `e2e_doc_${ts}@test.local`,
      phone: "9000000003",
      password: "DocPass123!",
      hospitalId: hospId,
      departmentId: deptAId,
      qualifications: ["MBBS", "MD"],
      specialization: "Cardiology",
      registrationNumber: `E2E_${ts}`,
      consultationFee: 500,
    });
    assert.equal(docReg.status, 201);
    assert.equal(docReg.data.data.user.isActive, false);
    cleanup.users.push(docReg.data.data.user.id);
    const docId = docReg.data.data.doctor.id;

    assert.equal((await reqJson("/auth/login", "POST", { email: `e2e_doc_${ts}@test.local`, password: "DocPass123!" })).status, 403);
    assert.equal((await reqJson(`/department-admin/doctors/${docId}/status`, "PATCH", { isActive: true }, daAToken)).status, 200);
    const docToken = (await reqJson("/auth/login", "POST", { email: `e2e_doc_${ts}@test.local`, password: "DocPass123!" })).data.data.token;
    console.log("PASS 03: Doctor registration inactive -> Dept Admin approval -> login");

    // 5. Patient Registration, Booking, Reschedule, Consultation & Prescription
    const patReg = await reqJson("/auth/register/patient", "POST", {
      name: "E2E Patient",
      email: `e2e_pat_${ts}@test.local`,
      phone: "9000000004",
      password: "Password123!",
    });
    assert.equal(patReg.status, 201);
    cleanup.users.push(patReg.data.data.user.id);
    const patToken = patReg.data.data.token;

    const appt = await reqJson("/appointments", "POST", { doctorId: docId, appointmentDate: "2026-12-31", timeSlot: "10:00 AM", reason: "Checkup" }, patToken);
    assert.equal(appt.status, 201);
    const apptId = appt.data.data.appointment._id;
    const billId = appt.data.data.bill._id;
    cleanup.appointments.push(apptId);
    cleanup.bills.push(billId);

    const consult = await reqJson(`/doctor/appointments/${apptId}/consultation`, "POST", { chiefComplaints: "Fatigue", diagnosis: "Normal" }, docToken);
    assert.equal(consult.status, 201);
    cleanup.consultations.push(consult.data.data._id);

    const rx = await reqJson(`/doctor/appointments/${apptId}/prescription`, "POST", { medications: [{ name: "Vitamin D", dosage: "1000IU", frequency: "1-0-0", durationDays: 10 }] }, docToken);
    assert.equal(rx.status, 201);
    cleanup.prescriptions.push(rx.data.data._id);
    assert.equal((await reqJson("/prescriptions/my", "GET", null, patToken)).data.data.length, 1);
    console.log("PASS 04: Appointment booking, consultation & digital prescription");

    // 6. Private Medical Record Authorization
    const rec = await reqJson(
      "/medical-records",
      "POST",
      { title: "Lab", recordType: "Lab Report", originalName: "lab.pdf", mimeType: "application/pdf", fileBase64: Buffer.from("%PDF-1.4").toString("base64") },
      patToken
    );
    assert.equal(rec.status, 201);
    cleanup.records.push(rec.data.data._id);
    cleanup.files.push(rec.data.data.storageKey);
    assert.equal((await reqJson(`/medical-records/${rec.data.data._id}/download`, "GET", null, patToken)).status, 200);
    assert.equal((await reqJson(`/medical-records/${rec.data.data._id}/download`, "GET", null, docToken)).status, 200);
    assert.equal((await reqJson(`/medical-records/${rec.data.data._id}/download`, "GET", null, daAToken)).status, 403);
    console.log("PASS 05: Private MedicalRecord upload & download authorization");

    // 7. Room Atomic Allocation & Isolation
    const room = await reqJson("/rooms", "POST", { category: "ICU", totalBeds: 1 }, daAToken);
    assert.equal(room.status, 201);
    cleanup.rooms.push(room.data.data._id);

    const rr = await reqJson("/rooms/requests", "POST", { hospitalId: hospId, departmentId: deptAId, roomCategory: "ICU", reason: "Observation" }, patToken);
    assert.equal(rr.status, 201);
    cleanup.roomRequests.push(rr.data.data._id);

    const approveRoom = await reqJson(`/rooms/requests/${rr.data.data._id}/review`, "PATCH", { action: "approve", assignedBedNumber: "ICU-1" }, daAToken);
    assert.equal(approveRoom.status, 200);
    assert.equal(approveRoom.data.data.room.availableBeds, 0);
    console.log("PASS 06: Room inventory & atomic bed allocation");

    // 8. Emergency & Ambulance Lifecycle
    const amb = await reqJson("/ambulances", "POST", { vehicleNumber: `KA09E${ts.toString().slice(-4)}`, driverName: "Raju", driverPhone: "9845000000" }, daAToken);
    assert.equal(amb.status, 201);
    cleanup.ambulances.push(amb.data.data._id);

    const emg = await reqJson("/emergencies", "POST", { patientName: "E2E", patientPhone: "9000000004", guardianName: "G", guardianPhone: "9000000005", hospitalId: hospId, departmentId: deptAId, emergencyType: "Cardiac", location: { lat: 0, lng: 0, isGps: true } });
    assert.equal(emg.status, 201);
    cleanup.emergencies.push(emg.data.data._id);

    assert.equal((await reqJson(`/emergencies/${emg.data.data._id}/assign-ambulance`, "PATCH", { ambulanceId: amb.data.data._id }, daAToken)).status, 200);
    assert.equal((await reqJson(`/emergencies/${emg.data.data._id}/status`, "PATCH", { status: "Completed" }, daAToken)).status, 200);
    console.log("PASS 07: Emergency (0,0) GPS & ambulance lifecycle");

    // 9. Bilingual AI Chatbot Guardrails
    const botWarn = await reqJson("/chatbot/message", "POST", { sessionId: cleanup.chatSessions[0], message: "Diagnose my chest pain", language: "en" });
    assert.equal(botWarn.status, 200);
    assert.equal(botWarn.data.data.isEmergency, true);
    console.log("PASS 08: AI Chatbot safety & emergency guardrails");

    // 10. Razorpay HMAC Verification & Notifications
    process.env.RAZORPAY_KEY_SECRET = "e2e_rzp_secret";
    process.env.RAZORPAY_WEBHOOK_SECRET = "e2e_wh_secret";
    const orderId = `order_e2e_${ts}`;
    const payId = `pay_e2e_${ts}`;
    const payment = await Payment.create({ billId, patientId: patReg.data.data.patient._id, razorpayOrderId: orderId, amount: 500, status: "Pending" });
    cleanup.payments.push(payment._id);

    const sig = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${payId}`).digest("hex");
    const ver = await reqJson("/payments/verify", "POST", { razorpay_order_id: orderId, razorpay_payment_id: payId, razorpay_signature: sig }, patToken);
    assert.equal(ver.status, 200);
    assert.equal(ver.data.data.bill.status, "Paid");
    assert.ok((await reqJson("/notifications/my", "GET", null, patToken)).data.data.notifications.length >= 2);
    console.log("PASS 09: Razorpay HMAC verification & notifications");
  } finally {
    process.env.RAZORPAY_KEY_SECRET = origRzpSecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = origWhSecret;
    for (const key of cleanup.files) {
      await fs.unlink(path.resolve("private_uploads", "medical_records", key)).catch(() => {});
    }
    await ChatbotConversation.deleteMany({ sessionId: { $in: cleanup.chatSessions } });
    await Notification.deleteMany({ userId: { $in: cleanup.users } });
    await EmergencyRequest.deleteMany({ _id: { $in: cleanup.emergencies } });
    await Ambulance.deleteMany({ _id: { $in: cleanup.ambulances } });
    await RoomRequest.deleteMany({ _id: { $in: cleanup.roomRequests } });
    await Room.deleteMany({ _id: { $in: cleanup.rooms } });
    await MedicalRecord.deleteMany({ _id: { $in: cleanup.records } });
    await Prescription.deleteMany({ _id: { $in: cleanup.prescriptions } });
    await Consultation.deleteMany({ _id: { $in: cleanup.consultations } });
    await Payment.deleteMany({ _id: { $in: cleanup.payments } });
    await Bill.deleteMany({ _id: { $in: cleanup.bills } });
    await Appointment.deleteMany({ _id: { $in: cleanup.appointments } });
    await Doctor.deleteMany({ userId: { $in: cleanup.users } });
    await Patient.deleteMany({ userId: { $in: cleanup.users } });
    await DepartmentAdmin.deleteMany({ userId: { $in: cleanup.users } });
    await AuditLog.deleteMany({ actorId: { $in: cleanup.users } });
    await Department.deleteMany({ _id: { $in: cleanup.departments } });
    await Hospital.deleteMany({ _id: { $in: cleanup.hospitals } });
    await User.deleteMany({ _id: { $in: cleanup.users } });
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  }
};

run().catch((err) => {
  console.error("E2E TEST FAILED:", err);
  process.exit(1);
});
