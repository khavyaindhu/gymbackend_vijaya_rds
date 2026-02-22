import PlanFeature from "../models/PlanFeature.model.js";
import Feature from "../models/Feature.model.js";

export const requireFeature = (featureKey) => {
    return async (req, res, next) => {
        const user = req.user;

        if (!user || !user.planId) {
            return res.status(403).json({ message: "Access denied. No active plan." });
        }

        const feature = await Feature.findOne({
            where: { key: featureKey },
        });

        if (!feature) {
            return res.status(500).json({ message: "Feature not found." });
        }

        const access = await PlanFeature.findOne({
            where: {
                planId: user.planId,
                featureId: feature.id,
                isEnabled: true,    
            },
        });

        if (!access) {
            return res.status(403).json({ 
                message: "Upgrade to Pro Plan to access this feature.",
             });
            }

            next();
    };
};