import { Router } from "express";
import {
  cancelMyAppointment,
  createAppointment,
  getMyAppointments,
  rescheduleMyAppointment,
} from "../controllers/appointmentController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateJWT, authorizeRoles("patient"));

router.post("/", createAppointment);
router.get("/my", getMyAppointments);
router.patch("/:id/cancel", cancelMyAppointment);
router.patch("/:id/reschedule", rescheduleMyAppointment);

export default router;
