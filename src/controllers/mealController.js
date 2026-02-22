import { Op, fn, col } from "sequelize";
import Meal from "../models/meal.model.js";

// Log single meal
export const logMeal = async (req, res) => {
  try {
    const {
      mealType,
      foodName,
      calories,
      protein,
      carbs,
      fats,
      servingSize,
      fiber,
      sugar,
      sodium,
      cholesterol,
      saturatedFat,
      potassium,
      imageId,
      metadata,
    } = req.body;

    const validMealTypes = ["breakfast", "lunch", "dinner", "snack"];

    if (!mealType || !foodName) {
      return res
        .status(400)
        .json({ message: "mealType and foodName are required" });
    }

    if (!validMealTypes.includes(mealType)) {
      return res.status(400).json({ message: "Invalid mealType" });
    }

    const entry = await Meal.create({
      userId: req.user.id,
      mealType,
      foodName,
      calories: calories ?? 0,
      protein: protein ?? 0,
      carbs: carbs ?? 0,
      fats: fats ?? 0,
      servingSize: servingSize ?? 0,
      fiber: fiber ?? 0,
      sugar: sugar ?? 0,
      sodium: sodium ?? 0,
      cholesterol: cholesterol ?? 0,
      saturatedFat: saturatedFat ?? 0,
      potassium: potassium ?? 0,
      imageId,
      metadata,
    });

    res.status(201).json(entry);
  } catch (error) {
    console.error("Error logging meal:", error);
    res.status(500).json({ message: error.message });
  }
};

// Log bulk meals
export const logBulkMeals = async (req, res) => {
  try {
    const { mealType, meals, imageId } = req.body;
    const validMealTypes = ["breakfast", "lunch", "dinner", "snack"];

    if (!mealType || !validMealTypes.includes(mealType) || !Array.isArray(meals)) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const mealEntries = meals.map((meal) => ({
      userId: req.user.id,
      mealType,
      foodName: meal.name || meal.foodName,
      calories: meal.calories ?? 0,
      protein: meal.protein_g ?? meal.protein ?? 0,
      carbs: meal.carbohydrates_total_g ?? meal.carbs ?? 0,
      fats: meal.fat_total_g ?? meal.fats ?? 0,
      servingSize: meal.serving_size_g ?? meal.servingSize ?? 0,
      fiber: meal.fiber_g ?? meal.fiber ?? 0,
      sugar: meal.sugar_g ?? meal.sugar ?? 0,
      sodium: meal.sodium_mg ?? meal.sodium ?? 0,
      cholesterol: meal.cholesterol_mg ?? meal.cholesterol ?? 0,
      saturatedFat: meal.fat_saturated_g ?? meal.saturatedFat ?? 0,
      potassium: meal.potassium_mg ?? meal.potassium ?? 0,
      imageId: imageId || meal.imageId,
      metadata: meal.metadata,
    }));

    const savedEntries = await Meal.bulkCreate(mealEntries);

    res.status(201).json({
      message: `Successfully logged ${savedEntries.length} meal(s)`,
      meals: savedEntries,
      count: savedEntries.length,
    });
  } catch (error) {
    console.error("Error logging bulk meals:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get my meals
export const getMyMeals = async (req, res) => {
  try {
    const { date, mealType, from, to } = req.query;
    const where = { userId: req.user.id };

    if (mealType) where.mealType = mealType;

    if (date || (!from && !to)) {
      const d = date ? new Date(date) : new Date();
      where.createdAt = {
        [Op.between]: [
          new Date(d.setHours(0, 0, 0, 0)),
          new Date(d.setHours(23, 59, 59, 999)),
        ],
      };
    } else {
      where.createdAt = {};
      if (from) where.createdAt[Op.gte] = new Date(from);
      if (to) where.createdAt[Op.lte] = new Date(to);
    }

    const meals = await Meal.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    res.json(meals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get meal by ID
export const getMealById = async (req, res) => {
  try {
    const meal = await Meal.findByPk(req.params.id);

    if (!meal) return res.status(404).json({ message: "Meal not found" });
    if (meal.userId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(meal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update meal
export const updateMeal = async (req, res) => {
  try {
    const meal = await Meal.findByPk(req.params.id);

    if (!meal) return res.status(404).json({ message: "Meal not found" });
    if (meal.userId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const allowedUpdates = [
      "mealType",
      "foodName",
      "calories",
      "protein",
      "carbs",
      "fats",
      "servingSize",
      "fiber",
      "sugar",
      "sodium",
      "cholesterol",
      "saturatedFat",
      "potassium",
      "metadata",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        meal[field] = req.body[field];
      }
    });

    await meal.save();
    res.json(meal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete meal
export const deleteMeal = async (req, res) => {
  try {
    const meal = await Meal.findByPk(req.params.id);

    if (!meal) return res.status(404).json({ message: "Meal not found" });
    if (meal.userId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await meal.destroy();
    res.json({ message: "Meal entry removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMealSummary = async (req, res) => {
  try {
    const { from, to } = req.query;

    const where = { userId: req.user.id };

    if (!from && !to) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      where.createdAt = { $between: [start, end] };
    } else {
      where.createdAt = {};
      if (from) where.createdAt.$gte = new Date(from);
      if (to) where.createdAt.$lte = new Date(to);
    }

    res.json({ byMealType: [], overall: {} });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

