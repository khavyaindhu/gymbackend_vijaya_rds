import User from "../models/User.model.js";
import GymCenter from "../models/Gym.model.js";

/**
 * Get admin dashboard metrics
 * Returns real counts for users and gyms, dummy data for others
 */
export const getAdminMetrics = async (req, res) => {
  try {
    // Real counts
    const totalUsers = await User.count({
      where: { role: "user" },
    });

    const totalConsultants = await User.count({
      where: { role: "consultant" },
    });

    const totalGyms = await GymCenter.count();

    // Response (real + dummy)
    const metrics = {
      totalGyms,
      gymsGrowth: 12.5, // dummy %
      totalUsers,
      usersGrowth: 8.3, // dummy %
      totalConsultants,
      activeConsultants: 38, // dummy
      consultantsGrowth: 2.7, // dummy %
      monthlyRevenue: 125000, // dummy currency
      revenueGrowth: 22.4, // dummy %
    };

    res.status(200).json(metrics);
  } catch (error) {
    console.error("Error fetching admin metrics:", error);
    res.status(500).json({
      message: "Failed to fetch admin metrics",
      error: error.message,
    });
  }
};
