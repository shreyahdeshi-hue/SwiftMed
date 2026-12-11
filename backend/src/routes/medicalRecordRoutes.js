import { Router } from "express";
import {
  downloadMedicalRecord,
  getMyMedicalRecords,
  uploadMedicalRecord,
} from "../controllers/clinicalController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.post(
  "/",
  authenticateJWT,
  authorizeRoles("patient"),
  uploadMedicalRecord
);
router.get(
  "/my",
  authenticateJWT,
  authorizeRoles("patient"),
  getMyMedicalRecords
);
router.get("/:id/download", authenticateJWT, downloadMedicalRecord);

export default router;
