import sequelize from "../config/db.js";

//Models  
import User from "./User.model.js";
import Plan from "./Plan.model.js";
import Feature from "./Feature.model.js";
import PlanFeature from "./PlanFeature.model.js";

import Consultant from "./Consultant.model.js";
import GymCenter from "./Gym.model.js";
import Event from "./Event.model.js";
import Meal from "./meal.model.js";
import Membership from "./Membership.model.js";
import Otp from "./Otp.model.js";
import Profile from "./Profile.model.js";
import WaterIntake from "./WaterIntake.model.js";
import WellnessAnswer from "./WellnessAnswer.model.js";
import Workout from "./workout.model.js";

/* ============================
   PLAN ↔ FEATURE (ORCHESTRATION)
============================ */
Plan.belongsToMany(Feature, {
  through: PlanFeature,
  foreignKey: "planId",
});
Feature.belongsToMany(Plan, {
  through: PlanFeature,
  foreignKey: "featureId",
});

/* ============================
   USER RELATIONS
============================ */
User.hasOne(Consultant, { foreignKey: "userId" });
Consultant.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Membership, { foreignKey: "userId" });
Membership.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Otp, { foreignKey: "userId" });
Otp.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Meal, { foreignKey: "userId" });
Meal.belongsTo(User, { foreignKey: "userId" });

User.hasOne(Profile, { foreignKey: "userId" });
Profile.belongsTo(User, { foreignKey: "userId" });

User.hasMany(WaterIntake, { foreignKey: "userId" });
WaterIntake.belongsTo(User, { foreignKey: "userId" });

User.hasOne(WellnessAnswer, { foreignKey: "userId" });
WellnessAnswer.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Workout, { foreignKey: "userId" });
Workout.belongsTo(User, { foreignKey: "userId" });

/* ============================
   GYM & EVENTS
============================ */
GymCenter.hasMany(Event, { foreignKey: "gymCenterId" });
Event.belongsTo(GymCenter, { foreignKey: "gymCenterId" });

User.hasMany(GymCenter, { foreignKey: "adminId", as: "managedGyms" });
GymCenter.belongsTo(User, { foreignKey: "adminId", as: "admin" });

User.hasMany(Event, { foreignKey: "createdById", as: "createdEvents" });
Event.belongsTo(User, { foreignKey: "createdById", as: "creator" });

export {
  sequelize,
  User,
  Plan,
  Feature,
  PlanFeature,
};