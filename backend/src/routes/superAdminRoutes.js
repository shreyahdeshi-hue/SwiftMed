import { Router } from "express";
import {
  createAndAssignDepartmentAdmin,
  createDepartment,
  createHospital,
  getAllAppointmentsGlobal,
  getAllDepartmentAdmins,
  getAllDepartments,
  getAllDoctorsGlobal,
  getAllHospitals,
  getAllPatientsGlobal,
  getAuditLogs,
  getGlobalDashboard,
  reassignDepartmentAdmin,
  toggleDepartmentAdminStatus,
  toggleDoctorStatusGlobal,
  updateDepartment,
  updateHospital,
} from "../controllers/superAdminController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateJWT, authorizeRoles("super_admin"));

router.get("/dashboard", getGlobalDashboard);

router.get("/hospitals", getAllHospitals);
router.post("/hospitals", createHospital);
router.patch("/hospitals/:id", updateHospital);

router.get("/departments", getAllDepartments);
router.post("/departments", createDepartment);
router.patch("/departments/:id", updateDepartment);

router.get("/department-admins", getAllDepartmentAdmins);
router.post("/department-admins", createAndAssignDepartmentAdmin);
router.patch("/department-admins/:id/reassign", reassignDepartmentAdmin);
router.patch("/department-admins/:id/status", toggleDepartmentAdminStatus);

router.get("/doctors", getAllDoctorsGlobal);
router.patch("/doctors/:id/status", toggleDoctorStatusGlobal);
router.get("/patients", getAllPatientsGlobal);
router.get("/appointments", getAllAppointmentsGlobal);
router.get("/audit-logs", getAuditLogs);

export default router;
