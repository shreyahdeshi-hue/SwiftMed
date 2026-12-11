import { Router } from "express";
import {
  getChatbotHistory,
  sendChatbotMessage,
} from "../controllers/chatbotController.js";
import { verifyToken } from "../utils/jwt.js";

const router = Router();

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const decoded = verifyToken(authHeader.split(" ")[1]);
      req.user = { userId: decoded.userId, role: decoded.role };
    } catch {
      // Public access allowed for chatbot
    }
  }
  return next();
};

router.post("/message", optionalAuth, sendChatbotMessage);
router.get("/history/:sessionId", optionalAuth, getChatbotHistory);

export default router;
