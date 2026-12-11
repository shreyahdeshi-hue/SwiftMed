import mongoose from "mongoose";
import Department from "../models/Department.js";
import Patient from "../models/Patient.js";
import Room from "../models/Room.js";
import RoomRequest from "../models/RoomRequest.js";
import { logAuditEvent } from "../utils/auditLogger.js";

/**
 * GET /api/v1/rooms/availability
 * Public/shared lookup of room & bed availability.
 */
export const getRoomAvailability = async (req, res, next) => {
  try {
    const { hospitalId, departmentId, category } = req.query;
    const filter = {};
    if (hospitalId) filter.hospitalId = hospitalId;
    if (departmentId) filter.departmentId = departmentId;
    if (category) filter.category = category;

    const rooms = await Room.find(filter)
      .populate("hospitalId", "name address.city")
      .populate("departmentId", "name code")
      .sort({ category: 1 })
      .lean();

    return res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/rooms
 * Dept Admin (own dept) or Super Admin configures totalBeds for a room category.
 */
export const upsertRoomInventory = async (req, res, next) => {
  try {
    const isDeptAdmin = req.user.role === "department_admin";
    const hospitalId = isDeptAdmin ? req.user.hospitalId : req.body.hospitalId;
    const departmentId = isDeptAdmin
      ? req.user.departmentId
      : req.body.departmentId;
    const { category, totalBeds } = req.body;

    if (!hospitalId || !departmentId || !category || totalBeds === undefined) {
      return res.status(400).json({
        success: false,
        message: "hospitalId, departmentId, category, and totalBeds are required.",
      });
    }

    const parsedTotal = Number(totalBeds);
    if (!Number.isInteger(parsedTotal) || parsedTotal < 0) {
      return res.status(400).json({
        success: false,
        message: "totalBeds must be a non-negative integer.",
      });
    }

    const department = await Department.findById(departmentId).lean();
    if (!department || String(department.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hospitalId or departmentId combination.",
      });
    }

    const existing = await Room.findOne({ hospitalId, departmentId, category });
    if (existing) {
      if (parsedTotal < existing.occupiedBeds) {
        return res.status(400).json({
          success: false,
          message: `totalBeds (${parsedTotal}) cannot be less than currently occupiedBeds (${existing.occupiedBeds}).`,
        });
      }
      existing.totalBeds = parsedTotal;
      await existing.save();

      await logAuditEvent({
        actorId: req.user.userId,
        actorRole: req.user.role,
        action: "ROOM_INVENTORY_UPDATED",
        resourceType: "Room",
        resourceId: existing._id,
        departmentId,
        outcome: "Success",
        ipAddress: req.ip,
        details: { category, totalBeds: parsedTotal },
      });

      return res.status(200).json({
        success: true,
        message: "Room inventory updated.",
        data: existing,
      });
    }

    const room = await Room.create({
      hospitalId,
      departmentId,
      category,
      totalBeds: parsedTotal,
      occupiedBeds: 0,
      availableBeds: parsedTotal,
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "ROOM_INVENTORY_CREATED",
      resourceType: "Room",
      resourceId: room._id,
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { category, totalBeds: parsedTotal },
    });

    return res.status(201).json({
      success: true,
      message: "Room inventory created.",
      data: room,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/rooms/requests
 * Patient submits a room allotment request (remains Pending until admin approves).
 */
export const createRoomRequest = async (req, res, next) => {
  try {
    const { hospitalId, departmentId, roomCategory, reason, urgency } = req.body;
    if (!hospitalId || !departmentId || !roomCategory || !reason) {
      return res.status(400).json({
        success: false,
        message: "hospitalId, departmentId, roomCategory, and reason are required.",
      });
    }

    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const department = await Department.findById(departmentId).lean();
    if (!department || String(department.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hospitalId or departmentId combination.",
      });
    }

    const request = await RoomRequest.create({
      patientId: patient._id,
      hospitalId,
      departmentId,
      roomCategory,
      reason,
      urgency: urgency || "Normal",
      status: "Pending",
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: "ROOM_REQUEST_SUBMITTED",
      resourceType: "RoomRequest",
      resourceId: request._id,
      departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: { roomCategory },
    });

    return res.status(201).json({
      success: true,
      message: "Room allotment request submitted and pending admin confirmation.",
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/rooms/requests/my
 */
export const getMyRoomRequests = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId }).lean();
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found.",
      });
    }

    const requests = await RoomRequest.find({ patientId: patient._id })
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
      .sort({ requestedAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/rooms/requests
 * Dept Admin sees own department; Super Admin sees all.
 */
export const getRoomRequests = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "department_admin"
        ? { departmentId: req.user.departmentId }
        : {};

    const requests = await RoomRequest.find(filter)
      .populate({
        path: "patientId",
        select: "bloodGroup userId",
        populate: { path: "userId", select: "name phone" },
      })
      .populate("hospitalId", "name")
      .populate("departmentId", "name code")
      .sort({ requestedAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/rooms/requests/:id/review
 * Approves (atomic bed decrement), rejects, or releases (atomic bed increment) a room request.
 */
export const reviewRoomRequest = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { action, assignedBedNumber, reviewNote } = req.body;
    if (!["approve", "reject", "release"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "action must be 'approve', 'reject', or 'release'.",
      });
    }

    if (action === "approve" && (!assignedBedNumber || !String(assignedBedNumber).trim())) {
      return res.status(400).json({
        success: false,
        message: "assignedBedNumber is required when approving a room request.",
      });
    }

    let updatedRequest;
    let updatedRoom = null;

    await session.withTransaction(async () => {
      const request = await RoomRequest.findById(req.params.id).session(session);
      if (!request) {
        const err = new Error("Room request not found.");
        err.statusCode = 404;
        throw err;
      }

      if (action === "approve") {
        if (request.status !== "Pending") {
          const err = new Error("Only Pending requests can be approved.");
          err.statusCode = 400;
          throw err;
        }

        const room = await Room.findOne({
          hospitalId: request.hospitalId,
          departmentId: request.departmentId,
          category: request.roomCategory,
        }).session(session);

        if (!room) {
          const err = new Error(
            `No ${request.roomCategory} inventory configured for this department.`
          );
          err.statusCode = 404;
          throw err;
        }

        // Conditional atomic update prevents overbooking under concurrency
        updatedRoom = await Room.allocateBed(room._id, session);
        if (!updatedRoom) {
          const err = new Error(
            `No available beds in ${request.roomCategory} for this department.`
          );
          err.statusCode = 409;
          throw err;
        }

        request.status = "Approved";
        request.assignedBedNumber = String(assignedBedNumber).trim();
        request.reviewedBy = req.user.userId;
        request.reviewNote = reviewNote || "";
        request.reviewedAt = new Date();
      } else if (action === "reject") {
        if (request.status !== "Pending") {
          const err = new Error("Only Pending requests can be rejected.");
          err.statusCode = 400;
          throw err;
        }

        request.status = "Rejected";
        request.reviewedBy = req.user.userId;
        request.reviewNote = reviewNote || "Rejected by administrator";
        request.reviewedAt = new Date();
      } else if (action === "release") {
        if (request.status !== "Approved") {
          const err = new Error("Only Approved room allotments can be released.");
          err.statusCode = 400;
          throw err;
        }

        const room = await Room.findOne({
          hospitalId: request.hospitalId,
          departmentId: request.departmentId,
          category: request.roomCategory,
        }).session(session);

        if (room) {
          updatedRoom = await Room.releaseBed(room._id, session);
        }

        request.status = "Released";
        request.reviewNote = reviewNote || "Bed released";
      }

      await request.save({ session });
      updatedRequest = request;
    });

    await logAuditEvent({
      actorId: req.user.userId,
      actorRole: req.user.role,
      action: `ROOM_REQUEST_${action.toUpperCase()}`,
      resourceType: "RoomRequest",
      resourceId: updatedRequest._id,
      departmentId: updatedRequest.departmentId,
      outcome: "Success",
      ipAddress: req.ip,
      details: {
        status: updatedRequest.status,
        assignedBedNumber: updatedRequest.assignedBedNumber,
      },
    });

    return res.status(200).json({
      success: true,
      message: `Room request ${updatedRequest.status.toLowerCase()} successfully.`,
      data: {
        request: updatedRequest,
        room: updatedRoom,
      },
    });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
};
