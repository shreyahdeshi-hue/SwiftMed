import { Router } from "express";
import {
  createPrescription,
  getDoctorAppointmentById,
  getDoctorAppointments,
  getDoctorProfile,
  saveConsultation,
  updateAppointmentStatus,
  updateDoctorAvailability,
} from "../controllers/doctorController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateJWT, authorizeRoles("doctor"));

router.get("/profile", getDoctorProfile);
router.patch("/availability", updateDoctorAvailability);
router.get("/appointments", getDoctorAppointments);
router.get("/appointments/:id", getDoctorAppointmentById);
router.patch("/appointments/:id/status", updateAppointmentStatus);
router.post("/appointments/:id/consultation", saveConsultation);
router.post("/appointments/:id/prescription", createPrescription);

export default router;
