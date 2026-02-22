import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";

class Gym extends Model {}

Gym.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    adminId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Gym",
    tableName: "gyms",
    timestamps: true,
  }
);

export default Gym;
