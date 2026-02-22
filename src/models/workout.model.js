import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";


const Workout = sequelize.define(
  "Workout",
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
    },

    workoutType: {
      type: DataTypes.ENUM("Cardio", "Strength", "Yoga", "HIIT"),
      allowNull: false,
    },

    duration: {
      type: DataTypes.INTEGER, // minutes
      allowNull: false,
      validate: {
        min: 1,
      },
    },

    caloriesBurned: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    intensity: {
      type: DataTypes.ENUM("low", "medium", "high"),
      defaultValue: "medium",
      allowNull: false,
    },

    notes: {
      type: DataTypes.STRING(500),
      defaultValue: "",
    },
  },
  {
    tableName: "workouts",
    timestamps: true,

    /* ======================
       Indexes
    ====================== */
    indexes: [
      {
        fields: ["userId", "createdAt"],
      },
    ],
  }
);

export default Workout;
