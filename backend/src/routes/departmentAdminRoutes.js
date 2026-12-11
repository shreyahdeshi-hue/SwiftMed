import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import {
  addDepartmentDoctor,
  deleteDepartmentDoctor,
  getDepartmentAppointments,
  getDepartmentDashboard,
  getDepartmentDoctors,
  toggleDepartmentDoctorStatus,
  updateDepartmentAppointmentStatus,
  updateDepartmentDoctor,
} from "../controllers/departmentAdminController.js";
import {
  authenticateJWT,
  authorizeRoles,
  verifyDepartmentScope,
} from "../middleware/authMiddleware.js";

const router = Router();

const resolveDoctorDepartment = async (req) => {
  const doc = await Doctor.findById(req.params.id).select("departmentId").lean();
  return doc?.departmentId || null;
};

const resolveAppointmentDepartment = async (req) => {
  const appt = await Appointment.findById(req.params.id)
    .select("departmentId")
    .lean();
  return appt?.departmentId || null;
};

router.use(authenticateJWT, authorizeRoles("department_admin"));

router.get("/dashboard", getDepartmentDashboard);
router.get("/doctors", getDepartmentDoctors);
router.post("/doctors", addDepartmentDoctor);
router.patch(
  "/doctors/:id",
  verifyDepartmentScope(resolveDoctorDepartment),
  updateDepartmentDoctor
);
router.patch(
  "/doctors/:id/status",
  verifyDepartmentScope(resolveDoctorDepartment),
  toggleDepartmentDoctorStatus
);
router.delete(
  "/doctors/:id",
  verifyDepartmentScope(resolveDoctorDepartment),
  deleteDepartmentDoctor
);

router.get("/appointments", getDepartmentAppointments);
router.patch(
  "/appointments/:id/status",
  verifyDepartmentScope(resolveAppointmentDepartment),
  updateDepartmentAppointmentStatus
);

export default router;
