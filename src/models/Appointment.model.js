import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";


const Consultant = sequelize.define(
  "Consultant",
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
      unique: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    specialty: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    yearsOfExperience: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    certifications: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    badges: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    modeOfTraining: {
      type: DataTypes.ENUM("online", "offline", "hybrid"),
      defaultValue: "online",
    },

    pricing: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },

    availability: {
      type: DataTypes.JSONB,
      defaultValue: {
        status: "Available Now",
      },
    },

    contact: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },

    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    reviewsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    image: {
      type: DataTypes.STRING,
    },

    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "consultants",
    timestamps: true,
  }
);

export default Consultant;
