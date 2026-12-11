import AuditLog from "../models/AuditLog.js";

/**
 * Persists a sanitized audit log entry without blocking the primary request flow.
 */
export const logAuditEvent = async ({
  actorId = null,
  actorRole = null,
  action,
  resourceType,
  resourceId = null,
  departmentId = null,
  outcome,
  ipAddress = null,
  details = {},
}) => {
  try {
    await AuditLog.create({
      actorId,
      actorRole,
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : undefined,
      departmentId: departmentId || undefined,
      outcome,
      ipAddress,
      details,
    });
  } catch (error) {
    console.error(`[SwiftMed Audit] Failed to write audit log: ${error.message}`);
  }
};
