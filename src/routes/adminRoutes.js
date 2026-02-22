import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { roleCheck } from "../middleware/authMiddleware.js";
import { togglePlanFeature } from "../controllers/adminController.js";

const router = express.Router();

/**
 * Admin-only feature toggle
 */
router.post(
  "/feature-toggle",
  protect,
  roleCheck("admin"), // or "superadmin"
  togglePlanFeature
);

export default router;

