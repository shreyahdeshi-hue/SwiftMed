import { Router } from "express";
import RoomRequest from "../models/RoomRequest.js";
import {
  createRoomRequest,
  getMyRoomRequests,
  getRoomAvailability,
  getRoomRequests,
  reviewRoomRequest,
  upsertRoomInventory,
} from "../controllers/roomController.js";
import {
  authenticateJWT,
  authorizeRoles,
  verifyDepartmentScope,
} from "../middleware/authMiddleware.js";

const router = Router();

const resolveRoomRequestDepartment = async (req) => {
  const rr = await RoomRequest.findById(req.params.id)
    .select("departmentId")
    .lean();
  return rr?.departmentId || null;
};

// Public / shared availability lookup
router.get("/availability", getRoomAvailability);

// Patient room allotment requests
router.post(
  "/requests",
  authenticateJWT,
  authorizeRoles("patient"),
  createRoomRequest
);
router.get(
  "/requests/my",
  authenticateJWT,
  authorizeRoles("patient"),
  getMyRoomRequests
);

// Dept Admin (own dept) & Super Admin room inventory + approvals
router.post(
  "/",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  verifyDepartmentScope((req) =>
    req.user.role === "department_admin"
      ? req.user.departmentId
      : req.body?.departmentId
  ),
  upsertRoomInventory
);

router.get(
  "/requests",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  getRoomRequests
);

router.patch(
  "/requests/:id/review",
  authenticateJWT,
  authorizeRoles("department_admin", "super_admin"),
  verifyDepartmentScope(resolveRoomRequestDepartment),
  reviewRoomRequest
);

export default router;
