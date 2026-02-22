import { Op } from "sequelize";
import Appointment from "../models/Appointment.model.js";
import Consultant from "../models/Consultant.model.js";

/* ============================
   Authorization helper
============================ */
const canModify = async (reqUser, appointment) => {
  if (!reqUser) return false;

  const uid = reqUser.id;

  // Admins can always modify
  if (["admin", "superadmin"].includes(reqUser.role)) return true;

  // User who created the appointment
  if (appointment.userId === uid) return true;

  // Check if logged-in user is the consultant
  const consultant = await Consultant.findByPk(appointment.consultantId);
  if (consultant && consultant.userId === uid) return true;

  return false;
};

/* ============================
   Create appointment
============================ */
export const createAppointment = async (req, res) => {
  try {
    const {
      consultantId,
      startAt,
      endAt,
      title,
      notes,
      mode,
      location,
      price,
    } = req.body;

    if (!consultantId || !startAt) {
      return res
        .status(400)
        .json({ message: "consultantId and startAt are required" });
    }

    const consultant = await Consultant.findByPk(consultantId);
    if (!consultant)
      return res.status(404).json({ message: "Consultant not found" });

    const start = new Date(startAt);
    if (isNaN(start.getTime()))
      return res.status(400).json({ message: "Invalid startAt" });

    const end = endAt
      ? new Date(endAt)
      : new Date(start.getTime() + 30 * 60 * 1000);
    if (isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: "Invalid endAt" });
    }

    // Exact duplicate
    const exactDuplicate = await Appointment.findOne({
      where: {
        userId: req.user.id,
        consultantId,
        startAt: start,
      },
    });

    if (exactDuplicate) {
      return res
        .status(409)
        .json({ message: "You already booked this slot" });
    }

    // Overlapping appointments
    const blockingStatuses = ["pending", "confirmed", "rescheduled"];

    const overlap = await Appointment.findOne({
      where: {
        consultantId,
        status: { [Op.in]: blockingStatuses },
        [Op.or]: [
          {
            startAt: { [Op.lt]: end },
            endAt: { [Op.gt]: start },
          },
          {
            startAt: {
              [Op.gte]: start,
              [Op.lt]: end,
            },
          },
        ],
      },
    });

    if (overlap) {
      if (overlap.userId === req.user.id) {
        return res.status(409).json({
          message: "You already have an overlapping appointment",
        });
      }
      return res
        .status(409)
        .json({ message: "Timeslot already booked" });
    }

    const appt = await Appointment.create({
      userId: req.user.id,
      consultantId,
      startAt: start,
      endAt: end,
      title,
      notes,
      mode: mode || consultant.modeOfTraining || "online",
      location,
      price:
        price !== undefined ? price : consultant.pricing?.perSession ?? null,
      lastModifiedById: req.user.id,
      status: "pending",
    });

    const populated = await Appointment.findByPk(appt.id, {
      include: [
        { association: "user", attributes: ["id", "name", "email"] },
        {
          association: "consultant",
          attributes: ["id", "name", "specialty", "contact"],
        },
      ],
    });

    return res.status(201).json(populated);
  } catch (err) {
    console.error("createAppointment error:", err);
    return res.status(500).json({ message: err.message });
  }
};

/* ============================
   Get appointments
============================ */
export const getAppointments = async (req, res) => {
  try {
    const { userId, consultantId, status, from, to } = req.query;

    const where = {};

    if (userId) where.userId = userId;
    if (consultantId) where.consultantId = consultantId;
    if (status) where.status = status;

    if (from || to) {
      where.startAt = {};
      if (from) where.startAt[Op.gte] = new Date(from);
      if (to) where.startAt[Op.lte] = new Date(to);
    }

    // Role-based access
    if (!["admin", "superadmin"].includes(req.user.role)) {
      const consultants = await Consultant.findAll({
        where: { userId: req.user.id },
        attributes: ["id"],
      });

      const consultantIds = consultants.map((c) => c.id);

      where[Op.or] = [
        { userId: req.user.id },
        { consultantId: { [Op.in]: consultantIds } },
      ];
    }

    const appointments = await Appointment.findAll({
      where,
      order: [["startAt", "ASC"]],
      include: [
        { association: "user", attributes: ["id", "name", "email"] },
        {
          association: "consultant",
          attributes: ["id", "name", "specialty", "contact"],
        },
      ],
    });

    res.json(appointments);
  } catch (err) {
    console.error("getAppointments error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Get single appointment
============================ */
export const getAppointmentById = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id, {
      include: [
        { association: "user", attributes: ["id", "name", "email"] },
        {
          association: "consultant",
          attributes: ["id", "name", "specialty", "contact"],
        },
      ],
    });

    if (!appt)
      return res.status(404).json({ message: "Appointment not found" });

    const allowed = await canModify(req.user, appt);
    if (!allowed) return res.status(403).json({ message: "Forbidden" });

    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Update appointment
============================ */
export const updateAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt)
      return res.status(404).json({ message: "Appointment not found" });

    const allowed = await canModify(req.user, appt);
    if (!allowed) return res.status(403).json({ message: "Forbidden" });

    const updates = req.body;

    // Status transitions
    if (updates.status) {
      const validTransitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["rescheduled", "completed", "cancelled"],
        rescheduled: ["confirmed", "cancelled"],
        completed: [],
        cancelled: [],
      };

      if (
        !validTransitions[appt.status].includes(updates.status) &&
        !["admin", "superadmin"].includes(req.user.role)
      ) {
        return res.status(400).json({
          message: `Cannot change status from ${appt.status} to ${updates.status}`,
        });
      }

      appt.status = updates.status;
    }

    // Updatable fields
    ["title", "notes", "startAt", "endAt", "mode", "location", "price"].forEach(
      (field) => {
        if (updates[field] !== undefined) {
          appt[field] = updates[field];
        }
      }
    );

    appt.lastModifiedById = req.user.id;
    await appt.save();

    const populated = await Appointment.findByPk(appt.id, {
      include: [
        { association: "user", attributes: ["id", "name", "email"] },
        {
          association: "consultant",
          attributes: ["id", "name", "specialty", "contact"],
        },
      ],
    });

    res.json(populated);
  } catch (err) {
    console.error("updateAppointment error:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Cancel appointment
============================ */
export const cancelAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt)
      return res.status(404).json({ message: "Appointment not found" });

    const allowed = await canModify(req.user, appt);
    if (!allowed) return res.status(403).json({ message: "Forbidden" });

    if (["completed", "cancelled"].includes(appt.status)) {
      return res.status(400).json({
        message: "Cannot cancel this appointment",
      });
    }

    appt.status = "cancelled";
    appt.lastModifiedById = req.user.id;
    await appt.save();

    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Delete appointment
============================ */
export const deleteAppointment = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt)
      return res.status(404).json({ message: "Appointment not found" });

    const allowed =
      ["admin", "superadmin"].includes(req.user.role) ||
      appt.userId === req.user.id;

    if (!allowed) return res.status(403).json({ message: "Forbidden" });

    await appt.destroy();
    res.json({ message: "Appointment deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
