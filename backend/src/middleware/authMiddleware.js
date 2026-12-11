import User from "../models/User.js";
import DepartmentAdmin from "../models/DepartmentAdmin.js";
import { verifyToken } from "../utils/jwt.js";
import { logAuditEvent } from "../utils/auditLogger.js";

/**
 * Verifies the Bearer JWT, checks that the user account is active,
 * and attaches normalized user context to req.user.
 */
export const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Missing Bearer token.",
      });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Invalid authorization header.",
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      const message =
        err.name === "TokenExpiredError"
          ? "Session expired. Please log in again."
          : "Invalid authentication token.";
      return res.status(401).json({ success: false, message });
    }

    const user = await User.findById(decoded.userId).lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user no longer exists.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is inactive or pending administrator approval.",
      });
    }

    let departmentId = null;
    let hospitalId = null;

    if (user.role === "department_admin") {
      const assignment = await DepartmentAdmin.findOne({
        userId: user._id,
        isActive: true,
      }).lean();

      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: "Department Admin is not assigned to any active department.",
        });
      }

      departmentId = assignment.departmentId.toString();
      hospitalId = assignment.hospitalId.toString();
    }

    req.user = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      departmentId,
      hospitalId,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Enforces Role-Based Access Control (RBAC).
 */
export const authorizeRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      await logAuditEvent({
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "ROLE_ACCESS_DENIED",
        resourceType: req.baseUrl || "API",
        departmentId: req.user.departmentId,
        outcome: "Denied",
        ipAddress: req.ip,
        details: {
          method: req.method,
          path: req.originalUrl,
          requiredRoles: allowedRoles,
        },
      });

      return res.status(403).json({
        success: false,
        message: "Forbidden. You do not have permission to perform this action.",
      });
    }

    return next();
  };
};

/**
 * Enforces Department-Based Access Control (DBAC).
 * Department Admins may only access resources belonging to their assigned department.
 * Super Admins retain platform-wide access.
 */
export const verifyDepartmentScope = (resolveTargetDepartmentId) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required.",
        });
      }

      if (req.user.role === "super_admin") {
        return next();
      }

      if (req.user.role !== "department_admin") {
        return res.status(403).json({
          success: false,
          message: "Forbidden. Department administrator access required.",
        });
      }

      const targetDeptId =
        typeof resolveTargetDepartmentId === "function"
          ? await resolveTargetDepartmentId(req)
          : req.params?.departmentId ||
            req.body?.departmentId ||
            req.query?.departmentId;

      if (!req.user.departmentId || !targetDeptId) {
        await logAuditEvent({
          actorId: req.user.userId,
          actorRole: req.user.role,
          action: "DEPARTMENT_SCOPE_MISSING",
          resourceType: req.baseUrl || "DepartmentResource",
          departmentId: req.user.departmentId,
          outcome: "Denied",
          ipAddress: req.ip,
          details: { path: req.originalUrl },
        });

        return res.status(403).json({
          success: false,
          message: "Forbidden. Target department could not be verified.",
        });
      }

      if (String(targetDeptId) !== String(req.user.departmentId)) {
        await logAuditEvent({
          actorId: req.user.userId,
          actorRole: req.user.role,
          action: "CROSS_DEPARTMENT_ACCESS_DENIED",
          resourceType: req.baseUrl || "DepartmentResource",
          resourceId: String(targetDeptId),
          departmentId: req.user.departmentId,
          outcome: "Denied",
          ipAddress: req.ip,
          details: {
            assignedDepartmentId: req.user.departmentId,
            attemptedDepartmentId: String(targetDeptId),
            path: req.originalUrl,
          },
        });

        return res.status(403).json({
          success: false,
          message:
            "Forbidden. Department Admins can only access their assigned department.",
        });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};
