import Consultant from "../models/Consultant.model.js";
import GymCenter from "../models/Gym.model.js";
import User from "../models/User.model.js";
import bcrypt from "bcrypt";

/* =========================================
   Admin onboarding: create User + Consultant
========================================= */
export const adminOnboardConsultant = async (req, res) => {
  try {
    const { email, phone, password, gym, ...profileData } = req.body;

    if (!gym) {
      return res.status(400).json({ message: "Gym reference (gym) is required." });
    }

    if (!email || !phone || !password) {
      return res.status(400).json({
        message: "Email, phone, and password are required.",
      });
    }

    const gymExists = await GymCenter.findByPk(gym);
    if (!gymExists) {
      return res.status(400).json({ message: "Invalid gym reference." });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      phone,
      password: hashedPassword,
      role: "consultant",
      name: req.body.name,
      consent: true,
      privacyNoticeAccepted: true,
    });

    if (!profileData.consent || !profileData.privacyNoticeAccepted) {
      return res.status(400).json({
        message: "Consent and privacy notice acceptance required.",
      });
    }

    const existingConsultant = await Consultant.findOne({
      where: { userId: user.id },
    });

    if (existingConsultant) {
      return res.status(400).json({
        message: "Consultant profile already exists.",
      });
    }

    const consultant = await Consultant.create({
      userId: user.id,
      gymId: gym,
      createdById: req.user.id,
      lastModifiedById: req.user.id,
      ...profileData,
    });

    res.status(201).json({
      consultant,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Create consultant (self)
============================ */
export const createConsultant = async (req, res) => {
  try {
    if (!req.body.gymId) {
      return res.status(400).json({ message: "Gym reference (gymId) is required." });
    }

    const gymExists = await GymCenter.findByPk(req.body.gymId);
    if (!gymExists) {
      return res.status(400).json({ message: "Invalid gym reference." });
    }

    const existing = await Consultant.findOne({
      where: { userId: req.user.id },
    });

    if (existing) {
      return res.status(400).json({ message: "Consultant profile already exists." });
    }

    if (!req.body.consent || !req.body.privacyNoticeAccepted) {
      return res
        .status(400)
        .json({ message: "Consent and privacy acceptance required." });
    }

    const consultant = await Consultant.create({
      userId: req.user.id,
      createdById: req.user.id,
      lastModifiedById: req.user.id,
      ...req.body,
    });

    res.status(201).json(consultant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Get consultants (filters)
============================ */
export const getConsultants = async (req, res) => {
  try {
    const { userId, specialty, verified } = req.query;

    const where = {};
    if (userId) where.userId = userId;
    if (specialty) where.specialty = specialty;
    if (verified !== undefined) where.isVerified = verified === "true";

    const consultants = await Consultant.findAll({
      where,
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email"],
        },
      ],
    });

    res.json(consultants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Get consultant by ID
============================ */
export const getConsultantById = async (req, res) => {
  try {
    const consultant = await Consultant.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "role"],
        },
        {
          model: GymCenter,
          as: "gym",
          attributes: ["id", "name", "address"],
        },
      ],
    });

    if (!consultant) {
      return res.status(404).json({ message: "Consultant not found" });
    }

    res.json(consultant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Update consultant (self)
============================ */
export const updateConsultant = async (req, res) => {
  try {
    if (req.body.gymId) {
      const gymExists = await GymCenter.findByPk(req.body.gymId);
      if (!gymExists) {
        return res.status(400).json({ message: "Invalid gym reference." });
      }
    }

    const consultant = await Consultant.findOne({
      where: { userId: req.user.id },
    });

    if (!consultant) {
      return res.status(404).json({ message: "Consultant profile not found" });
    }

    await consultant.update({
      ...req.body,
      lastModifiedById: req.user.id,
    });

    res.json(consultant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ============================
   Get consultant by user ID
============================ */
export const getConsultantByUserId = async (req, res) => {
  try {
    const consultant = await Consultant.findOne({
      where: { userId: req.params.userId },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "role"],
        },
        {
          model: GymCenter,
          as: "gym",
          attributes: ["id", "name", "address"],
        },
      ],
    });

    if (!consultant) {
      return res.status(404).json({ message: "Consultant profile not found" });
    }

    res.json(consultant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
