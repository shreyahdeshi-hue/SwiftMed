import { Router } from "express";
import {
  getPatientProfile,
  updatePatientProfile,
} from "../controllers/clinicalController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateJWT, authorizeRoles("patient"));

router.get("/profile", getPatientProfile);
router.patch("/profile", updatePatientProfile);

export default router;
