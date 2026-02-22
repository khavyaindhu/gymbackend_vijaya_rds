import Profile from "../models/Profile.model.js";
import User from "../models/User.model.js";

// ===============================
// CREATE PROFILE
// ===============================
export const createProfile = async (
  req, res
) => {
  try {
    const { email, ...profileData } = req.body;

    let user;

    if (req.user.role === "user") {
      user = req.user;
    } else if (email) {
      user = await User.findOne({
                     where: { email, role: 'user' }
      })
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingProfile = await Profile.findOne({ where: { userId: user._id } });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: "Profile already exists for this user",
      });
    }

    const profile = await Profile.create({
      userId: user._id,
      ...profileData,
    });

    res.status(201).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET PROFILE
// ===============================
export const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await Profile.findOne({ userId });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// UPDATE PROFILE (CREATE IF MISSING)
// ===============================
export const updateProfile = async (
  req,res
) => {
  try {
    const { userId } = req.params;

    // ownership check
    if (req.user._id.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden" });
    }


    const profile = await Profile.findOne({ where: { userId } });
    
    if (profile) {
      await profile.update(req.body);
    } else {
      await Profile.create({ userId, ...req.body });
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// DELETE PROFILE
// ===============================
export const deleteProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user._id.toString() !== userId) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const profile = await Profile.findOne({ where: { userId } });
    if (profile) {
      await profile.destroy();
    }

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.json({
      success: true,
      message: "Profile deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
