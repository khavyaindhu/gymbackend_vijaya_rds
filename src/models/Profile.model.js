import { Model, DataTypes } from "sequelize";
import  sequelize  from "../config/db.js";
import { Op } from "sequelize";

const Profile = sequelize.define(
  "Profile",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    /* ======================
       Relationship
    ====================== */
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
    },

    /* ======================
       Basic Info
    ====================== */
    fullName: {
      type: DataTypes.STRING,
    },

    email: {
      type: DataTypes.STRING,
      validate: { isEmail: true },
    },

    phone: {
      type: DataTypes.STRING,
    },

    bio: {
      type: DataTypes.TEXT,
    },

    profileImage: {
      type: DataTypes.STRING,
    },

    dateOfBirth: {
      type: DataTypes.STRING, // keep same as Mongo for now
    },

    /* ======================
       National IDs (India)
    ====================== */
    aadharNumber: {
      type: DataTypes.STRING,
      defaultValue: "",
      validate: {
        isValidAadhar(value) {
          if (!value || value.length === 0) return;
          if (!/^[0-9]{12}$/.test(value)) {
            throw new Error("Aadhar number must be exactly 12 digits");
          }
        },
      },
    },

    abhaId: {
      type: DataTypes.STRING,
      defaultValue: "",
      validate: {
        isValidAbha(value) {
          if (!value || value.length === 0) return;
          if (value.length < 14) {
            throw new Error("ABHA ID must be at least 14 characters");
          }
        },
      },
    },

    /* ======================
       Health & Preferences
    ====================== */
    healthMetrics: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },

    workPreferences: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },

    notifications: {
      type: DataTypes.JSONB,
      defaultValue: {
        workoutReminders: true,
        newContent: true,
        promotionOffers: false,
        appointmentReminders: true,
      },
    },

    security: {
      type: DataTypes.JSONB,
      defaultValue: {
        biometricLogin: false,
        twoFactorAuth: false,
      },
    },

    address: {
      type: DataTypes.JSONB,
      defaultValue: {
        street: "",
        city: "",
        state: "",
        pincode: "",
      },
    },

    /* ======================
       Usage & Rewards
    ====================== */
    lastLogin: {
      type: DataTypes.DATE,
    },

    loginCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    membershipStatus: {
      type: DataTypes.ENUM("active", "trial", "suspended"),
      defaultValue: "trial",
    },

    badgeCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    achievements: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    referralCode: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },
  },
  {
    tableName: "profiles",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["referralCode"],
        where: {
          referralCode: { [Op.ne]: null },
        },
      },
    ],
  }
);

export default Profile;
