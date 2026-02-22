import { Op } from "sequelize";
import Workout from "../models/workout.model.js";

// Log a new workout

export const logWorkout = async (req, res) => {
  try {
    const { workoutType, duration, caloriesBurned, intensity, notes } = req.body;

    if (
      !workoutType ||
      !duration ||
      caloriesBurned === undefined ||
      !intensity
    ) {
      return res.status(400).json({
        message:
          "Please provide workoutType, duration, caloriesBurned, and intensity",
      });
    }

    const validWorkoutTypes = ["Cardio", "Strength", "Yoga", "HIIT"];
    if (!validWorkoutTypes.includes(workoutType)) {
      return res.status(400).json({ message: "Invalid workout type" });
    }

    const validIntensities = ["low", "medium", "high"];
    if (!validIntensities.includes(intensity)) {
      return res.status(400).json({ message: "Invalid intensity level" });
    }

    if (duration < 1) {
      return res
        .status(400)
        .json({ message: "Duration must be at least 1 minute" });
    }

    const entry = await Workout.create({
      userId: req.user.id,
      workoutType,
      duration,
      caloriesBurned,
      intensity,
      notes: notes || "",
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all workouts (user)

export const getMyWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    res.json(workouts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get today’s workouts + stats

export const getTodayWorkouts = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const workouts = await Workout.findAll({
      where: {
        userId: req.user.id,
        createdAt: {
          [Op.between]: [startOfDay, endOfDay],
        },
      },
      order: [["createdAt", "DESC"]],
    });

    const stats = workouts.reduce(
      (acc, w) => {
        acc.totalCalories += w.caloriesBurned;
        acc.totalDuration += w.duration;
        acc.totalWorkouts += 1;
        return acc;
      },
      { totalCalories: 0, totalDuration: 0, totalWorkouts: 0 }
    );

    res.json({ workouts, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Workout stats (week / month / year)

export const getWorkoutStats = async (req, res) => {
  try {
    const { period = "week" } = req.query;

    let startDate = new Date();

    switch (period) {
      case "month":
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case "year":
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const workouts = await Workout.findAll({
      where: {
        userId: req.user.id,
        createdAt: { [Op.gte]: startDate },
      },
    });

    const totals = {
      totalWorkouts: workouts.length,
      totalCalories: 0,
      totalDuration: 0,
    };

    const workoutsByType= {};

    workouts.forEach((w) => {
      totals.totalCalories += w.caloriesBurned;
      totals.totalDuration += w.duration;

      if (!workoutsByType[w.workoutType]) {
        workoutsByType[w.workoutType] = {
          count: 0,
          totalCalories: 0,
          totalDuration: 0,
        };
      }

      workoutsByType[w.workoutType].count++;
      workoutsByType[w.workoutType].totalCalories += w.caloriesBurned;
      workoutsByType[w.workoutType].totalDuration += w.duration;
    });

    res.json({
      period,
      ...totals,
      avgCaloriesPerWorkout:
        totals.totalWorkouts > 0
          ? Math.round(totals.totalCalories / totals.totalWorkouts)
          : 0,
      avgDuration:
        totals.totalWorkouts > 0
          ? Math.round(totals.totalDuration / totals.totalWorkouts)
          : 0,
      workoutsByType,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update workout

export const updateWorkout = async (req, res) => {
  try {
    const workout = await Workout.findByPk(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }

    if (workout.userId !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const { workoutType, duration, caloriesBurned, intensity, notes } = req.body;

    if (workoutType) workout.workoutType = workoutType;
    if (duration !== undefined) workout.duration = duration;
    if (caloriesBurned !== undefined)
      workout.caloriesBurned = caloriesBurned;
    if (intensity) workout.intensity = intensity;
    if (notes !== undefined) workout.notes = notes;

    await workout.save();
    res.json(workout);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete workout

export const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findByPk(req.params.id);

    if (!workout) {
      return res.status(404).json({ message: "Workout not found" });
    }

    if (workout.userId !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await workout.destroy();
    res.json({ message: "Workout removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};