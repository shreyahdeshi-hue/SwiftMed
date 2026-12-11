import { Router } from "express";
import EmergencyRequest from "../models/EmergencyRequest.js";
import {
  assignAmbulance,
  createEmergencyRequest,
  getAdminEmergencies,
  getMyEmergencies,
  trackEmergencyByCode,
  updateEmergencyStatus,
} from "../controllers/emergencyController.js";
import {
  authenticateJWT,
  authorizeRoles,
  verifyDepartmentScope,
} from "../middleware/authMiddleware.js";
import { verifyToken } from "../utils/jwt.js";

const router = Router();

// Optional JWT attachment for public/patient emergency submission
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const decoded = verifyToken(authHeader.split(" ")[1]);
      req.user = { userId: decoded.userId, role: decoded.role };
    } catch {
      // Ignore invalid optional token on public emergency endpoint
    }
  }
  return next();
};

const resolveEmergencyDepartment = async (req) => {
  const emg = await EmergencyRequest.findById(req.params.id)
    .select("departmentId hospitalId")
    .lean();
  if (!emg) return null;
  if (!emg.departmentId && String(emg.hospitalId) === String(req.user.hospitalId)) {
    return req.user.departmentId;
  }
  return emg.departmentId || null;
};

router.post("/", optionalAuth, createEmergencyRequest);
router.get("/track/:code", trackEmergencyByCode);

router.get(
  "/my",
  authenticateJWT,
  authorizeRoles("patient"),
  getMyEmergencies
);

router.get(
  "/",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  getAdminEmergencies
);

router.patch(
  "/:id/assign-ambulance",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  verifyDepartmentScope(resolveEmergencyDepartment),
  assignAmbulance
);

router.patch(
  "/:id/status",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  verifyDepartmentScope(resolveEmergencyDepartment),
  updateEmergencyStatus
);

export default router;
