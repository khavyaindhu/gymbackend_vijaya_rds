import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";


const Meal = sequelize.define(
  "Meal",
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

    mealType: {
      type: DataTypes.ENUM("breakfast", "lunch", "dinner", "snack"),
      allowNull: false,
    },

    foodName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    calories: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },

    protein: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    carbs: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    fats: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    servingSize: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    fiber: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    sugar: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    sodium: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    cholesterol: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    saturatedFat: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    potassium: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    imageId: {
      type: DataTypes.STRING,
    },

    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    tableName: "meals",
    timestamps: true,

    /* ======================
       Indexes (same as Mongo)
    ====================== */
    indexes: [
      {
        fields: ["userId", "createdAt"],
      },
      {
        fields: ["userId", "mealType"],
      },
    ],
  }
);

export default Meal;
