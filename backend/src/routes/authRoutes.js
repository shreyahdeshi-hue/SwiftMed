import { Router } from "express";
import {
  changePassword,
  getCurrentUser,
  login,
  registerDoctor,
  registerPatient,
} from "../controllers/authController.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

router.post("/register/patient", authRateLimiter, registerPatient);
router.post("/register/doctor", authRateLimiter, registerDoctor);
router.post("/login", authRateLimiter, login);
router.get("/me", authenticateJWT, getCurrentUser);
router.patch("/change-password", authenticateJWT, changePassword);

export default router;
