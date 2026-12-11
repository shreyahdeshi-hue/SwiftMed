import { Router } from "express";
import {
  createAmbulance,
  getAmbulances,
} from "../controllers/emergencyController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateJWT, authorizeRoles("department_admin", "super_admin"));

router.get("/", getAmbulances);
router.post("/", createAmbulance);

export default router;
