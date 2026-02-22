import Plan from "../models/Plan.model.js";
import User from "../models/User.model.js";
import bcrypt from "bcrypt";
import generateToken from "../utils/generateToken.js";

// ==================== REGISTER ====================
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    //get FREE plan
    const freePlan = await Plan.findOne({
      where: { code: "FREE" },
    });

    if (!freePlan) {
      return res.status(500).json({ message: "Free plan not found" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      planId: freePlan.id,
      role: "user",
    });

    res.status(201).json({
      userId: user.id,
      token: generateToken(user.id),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
};

// ==================== LOGIN ====================
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ where: { email } });
  if (!user || !user.password) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json({
    userId: user.id,
    token: generateToken(user.id),
  });
};

// ==================== GET ME ====================
export const getMe = async (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    role: req.user.role,
    planId: req.user.planId,
  });
};
