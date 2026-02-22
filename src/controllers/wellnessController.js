import { Op } from "sequelize";
import WellnessAnswer from "../models/WellnessAnswer.model.js";
import User from "../models/User.model.js";

// Submit / Update Wellness Answers

export const submitWellnessAnswers = async (
  req,res
) => {
  try {
    const { userId, answers, userRole } = req.body;

    if (!userId || !answers || !userRole) {
      return res.status(400).json({
        success: false,
        message: "userId, answers, and userRole are required",
      });
    }

    // Validate user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!["user", "consultant"].includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    // Check if record exists
    const existing = await WellnessAnswer.findOne({
      where: { userId },
    });

    if (existing) {
      existing.answers = answers; // JSONB
      existing.completedAt = new Date();
      existing.userRole = userRole;
      await existing.save();

      return res.status(200).json({
        success: true,
        message: "Wellness answers updated successfully",
        data: existing,
      });
    }

    const wellnessAnswer = await WellnessAnswer.create({
      userId,
      answers,
      userRole,
      completedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Wellness answers submitted successfully",
      data: wellnessAnswer,
    });
  } catch (error) {
    console.error("Submit wellness answers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting wellness answers",
      error: error.message,
    });
  }
};

// Get Wellness Answers for a User

export const getWellnessAnswers = async (
  req,res
) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const wellnessAnswer = await WellnessAnswer.findOne({
      where: { userId },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "phone", "role"],
        },
      ],
    });

    if (!wellnessAnswer) {
      return res.status(404).json({
        success: false,
        message: "Wellness answers not found for this user",
      });
    }

    return res.status(200).json({
      success: true,
      data: wellnessAnswer,
    });
  } catch (error) {
    console.error("Get wellness answers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching wellness answers",
      error: error.message,
    });
  }
};

//Get All Wellness Answers (Admin / Consultant)

export const getAllWellnessAnswers = async (
  req,res
) => {
  try {
    const { role, page = 1, limit = 10 } = req.query;

    const where = {};
    if (role) where.userRole = role;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const offset = (pageNum - 1) * limitNum;

    const { rows, count } = await WellnessAnswer.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name", "email", "phone", "role"],
        },
      ],
      order: [["completedAt", "DESC"]],
      offset,
      limit: limitNum,
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  } catch (error) {
    console.error("Get all wellness answers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching wellness answers",
      error: error.message,
    });
  }
};

// Delete Wellness Answers

export const deleteWellnessAnswers = async (
  req,res
) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "userId is required",
      });
    }

    const answer = await WellnessAnswer.findOne({
      where: { userId },
    });

    if (!answer) {
      return res.status(404).json({
        success: false,
        message: "Wellness answers not found for this user",
      });
    }

    await answer.destroy();

    return res.status(200).json({
      success: true,
      message: "Wellness answers deleted successfully",
    });
  } catch (error) {
    console.error("Delete wellness answers error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting wellness answers",
      error: error.message,
    });
  }
};

