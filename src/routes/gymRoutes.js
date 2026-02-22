import express from "express";
import {
  createGym,
  getGyms,
  getGymById,
  updateGym,
  deleteGym,
} from "../controllers/gymController.js";
import { protect, roleCheck } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, roleCheck("admin"), createGym);
router.get("/", protect, getGyms);
router.get("/:id", protect, getGymById);
router.put("/:id", protect, roleCheck("admin"), updateGym);
router.delete("/:id", protect, roleCheck("admin"), deleteGym);

export default router;
