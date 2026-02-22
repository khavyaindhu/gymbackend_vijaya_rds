import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const PlanFeature = sequelize.define("PlanFeature", {
  planId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  featureId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  isEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

export default PlanFeature;
