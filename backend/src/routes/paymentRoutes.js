import { Router } from "express";
import {
  createRazorpayOrder,
  getMyBillingAndPayments,
  handleRazorpayWebhook,
  processDemoPayment,
  refundPayment,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";
import {
  authenticateJWT,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

// Razorpay webhook uses X-Razorpay-Signature verification
router.post("/webhook", handleRazorpayWebhook);

// Patient payment routes
router.get(
  "/my",
  authenticateJWT,
  authorizeRoles("patient"),
  getMyBillingAndPayments
);
router.post(
  "/demo",
  authenticateJWT,
  authorizeRoles("patient"),
  processDemoPayment
);
router.post(
  "/create-order",
  authenticateJWT,
  authorizeRoles("patient"),
  createRazorpayOrder
);
router.post(
  "/verify",
  authenticateJWT,
  authorizeRoles("patient"),
  verifyRazorpayPayment
);
router.post(
  "/:id/refund",
  authenticateJWT,
  authorizeRoles("patient", "department_admin", "super_admin"),
  refundPayment
);

export default router;
