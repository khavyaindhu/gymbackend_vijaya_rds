import Plan from "../models/Plan.model.js";
import Feature from "../models/Feature.model.js";
import PlanFeature from "../models/PlanFeature.model.js";

/**
 * Toggle a feature ON/OFF for a plan
 * Admin only
 */
export const togglePlanFeature = async (req, res) => {
  try {
    const { planCode, featureKey, enabled } = req.body;

    if (!planCode || !featureKey || typeof enabled !== "boolean") {
      return res.status(400).json({
        message: "planCode, featureKey and enabled (boolean) are required",
      });
    }

    const plan = await Plan.findOne({ where: { code: planCode } });
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const feature = await Feature.findOne({ where: { key: featureKey } });
    if (!feature) {
      return res.status(404).json({ message: "Feature not found" });
    }

    await PlanFeature.update(
      { isEnabled: enabled },
      {
        where: {
          planId: plan.id,
          featureId: feature.id,
        },
      }
    );

    res.json({
      message: `Feature ${featureKey} is now ${
        enabled ? "ENABLED" : "DISABLED"
      } for ${planCode} plan`,
    });
  } catch (error) {
    console.error("Toggle feature error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
