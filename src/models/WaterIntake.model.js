import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";

class WaterIntake extends Model {}

WaterIntake.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    amount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "water_intakes",
    timestamps: true,
  }
);

export default WaterIntake;
