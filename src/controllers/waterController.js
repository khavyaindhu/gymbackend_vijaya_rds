import WaterIntake from "../models/WaterIntake.model.js";


/**
 * Log water intake
 */
export const logWaterIntake = async (req, res) => {
  try {
    const { amount, date } = req.body;

    if (!amount) {
      return res.status(400).json({ message: "Amount is required" });
    }

    const water = await WaterIntake.create({
      userId: req.user.id,
      amount,
      date: date ?? new Date(),
    });

    res.status(201).json({
      success: true,
      data: water,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get current user's water intake
 */
export const getMyWaterIntake = async (req, res) => {
  try {
    const records = await WaterIntake.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete water intake record
 */
export const deleteWaterIntake = async (req, res) => {
  try {
    const record = await WaterIntake.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    await record.destroy();

    res.json({
      success: true,
      message: "Water intake deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
