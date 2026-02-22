import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  logWaterIntake,
  getMyWaterIntake,
  deleteWaterIntake,
} from "../controllers/waterController.js";

const router = express.Router();

router.post("/", protect, logWaterIntake);
router.get("/", protect, getMyWaterIntake);
router.delete("/:id", protect, deleteWaterIntake);

export default router;
