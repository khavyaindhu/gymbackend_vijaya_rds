import { Model, DataTypes, Op } from "sequelize";
import sequelize from "../config/db.js";


const Otp = sequelize.define(
  "Otp",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // FK -> User (optional)
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    email: {
      type: DataTypes.STRING,
      validate: { isEmail: true },
    },

    phone: {
      type: DataTypes.STRING,
    },

    otp: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "otps",
    updatedAt: false, // OTPs don't need updates
    indexes: [
      {
        fields: ["userId"],
      },
      {
        fields: ["email"],
      },
      {
        fields: ["phone"],
      },
      {
        fields: ["createdAt"],
      },
    ],
  }
);

export default Otp;
