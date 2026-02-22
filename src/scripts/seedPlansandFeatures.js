import dotenv from "dotenv";
dotenv.config();

import { sequelize, Plan, Feature, PlanFeature } from "../models/index.js";

(async () => {
  try {
    console.log("Seeding plans & features...");

    await sequelize.sync();

    //Features
    await Feature.bulkCreate([
      { key: "MEAL", name: "Meal Tracking" },
      { key: "WORKOUT", name: "Workout Logging" },
      { key: "WATER", name: "Water Tracking" },
      { key: "WELLNESS", name: "Wellness Answers" },
      { key: "PROFILE", name: "Profile" },
      { key: "USER", name: "User" },
      { key: "OTP", name: "OTP" },
      { key: "MEMBERSHIP", name: "Membership" },
      { key: "APPOINTMENT", name: "Appointment" },
      { key: "CONSULTANT", name: "Consultant" },
      { key: "EVENT", name: "Event" },
      { key: "GYM", name: "Gym" },
    ], { ignoreDuplicates: true });


    //Plans
    await Plan.bulkCreate([
      { code: "FREE", name: "Free Plan" },
      { code: "PRO", name: "Pro Plan" },
    ], { ignoreDuplicates: true });

    const free = await Plan.findOne({ where: { code: "FREE" } });
    const pro = await Plan.findOne({ where: { code: "PRO" } });
    const features = await Feature.findAll();

    const freeKeys = [
      "MEAL","WORKOUT","WATER","WELLNESS",
      "PROFILE","USER","OTP","MEMBERSHIP"
    ];

    //Free Plan Features
    await PlanFeature.bulkCreate(
      features.map(f => ({
        planId: free.id,
        featureId: f.id,
        isEnabled: freeKeys.includes(f.key),
      })),
      { ignoreDuplicates: true }
    );

    //Pro Plan Features
    await PlanFeature.bulkCreate(
      features.map(f => ({
        planId: pro.id,
        featureId: f.id,
        isEnabled: true,
      })),
      { ignoreDuplicates: true }
    );

    console.log("Seeding completed");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
})();
