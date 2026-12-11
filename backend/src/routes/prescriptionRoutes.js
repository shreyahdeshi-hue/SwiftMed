import { Router } from "express";
import { getMyPrescriptions } from "../controllers/clinicalController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/my", authenticateJWT, authorizeRoles("patient"), getMyPrescriptions);

export default router;
