import { Model, DataTypes, Op } from "sequelize";
import sequelize from "../config/db.js";

const Membership = sequelize.define(
  "Membership",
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
    },

    gymCenterId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    createdById: {
      type: DataTypes.UUID,
    },

    /* ======================
       Membership details
    ====================== */
    membershipType: {
      type: DataTypes.ENUM("basic", "premium", "vip", "trial"),
      defaultValue: "basic",
    },

    status: {
      type: DataTypes.ENUM(
        "active",
        "inactive",
        "suspended",
        "expired",
        "cancelled"
      ),
      defaultValue: "active",
    },

    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    price: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: { min: 0 },
    },

    features: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    notes: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: "memberships",
    timestamps: true,

    /* ======================
       Indexes
    ====================== */
    indexes: [
      // Prevent multiple active memberships for same user+gym
      {
        unique: true,
        fields: ["userId", "gymCenterId"],
        where: {
          status: "active",
        },
      },

      {
        fields: ["userId", "status"],
      },

      {
        fields: ["gymCenterId", "status"],
      },

      {
        fields: ["endDate", "status"],
      },
    ],
  }
);

export default Membership;
