import express from "express";
import dotenv from "dotenv";
import { sequelize } from "./models/index.js";


/* ROUTES */
import authRoutes from "./routes/authRoutes.js";
import waterRoutes from "./routes/waterRoutes.js";
import consultantRoutes from "./routes/consultantRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import gymRoutes from "./routes/gymRoutes.js";
import metricsRoutes from "./routes/metricsRoutes.js";
import mealRoutes from "./routes/mealRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import wellnessRoutes from "./routes/wellnessRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/water", waterRoutes);
app.use("/api/consultants", consultantRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/gyms", gymRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/wellness", wellnessRoutes);
app.use("/api/admin", adminRoutes);

/* START SERVER */
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync();
    console.log("Tables synced");

    const PORT = process.env.PORT || 10000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
};

startServer();
