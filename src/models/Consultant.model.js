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

    /* ======================
       Relationships
    ====================== */
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },

    gymId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    createdById: {
      type: DataTypes.UUID,
    },

    lastModifiedById: {
      type: DataTypes.UUID,
    },

    /* ======================
       Basic Info
    ====================== */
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

    gender: {
      type: DataTypes.ENUM("male", "female", "other"),
    },

    dateOfBirth: {
      type: DataTypes.DATE,
    },

    yearsOfExperience: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 50 },
    },

    certifications: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    badges: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    qualification: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    /* ======================
       Training & Pricing
    ====================== */
    modeOfTraining: {
      type: DataTypes.ENUM("online", "offline", "hybrid"),
      defaultValue: "online",
    },

    pricing: {
      type: DataTypes.JSONB,
      defaultValue: {
        currency: "INR",
      },
    },

    availability: {
      type: DataTypes.JSONB,
      defaultValue: {
        status: "Available Now",
      },
    },

    /* ======================
       Contact & Compliance
    ====================== */
    contact: {
      type: DataTypes.JSONB,
      allowNull: false,
    },

    consent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    privacyNoticeAccepted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    /* ======================
       Reputation
    ====================== */
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      validate: { min: 0, max: 5 },
    },

    reviewsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0 },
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
