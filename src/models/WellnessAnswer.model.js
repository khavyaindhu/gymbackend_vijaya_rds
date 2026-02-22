import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";


const WellnessAnswer = sequelize.define(
  "WellnessAnswer",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // FK -> User
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true, // one wellness answer per user
    },

    // Answers map (string | number | array etc.)
    answers: {
      type: DataTypes.JSONB,
      allowNull: false,
    },

    completedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    userRole: {
      type: DataTypes.ENUM("user", "consultant"),
      allowNull: false,
    },
  },
  {
    tableName: "wellness_answers",
    timestamps: true,

    /* ======================
       Indexes
    ====================== */
    indexes: [
      {
        unique: true,
        fields: ["userId"],
      },
    ],
  }
);

export default WellnessAnswer;
