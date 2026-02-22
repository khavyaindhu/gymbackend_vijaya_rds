import { Model, DataTypes } from "sequelize";
import sequelize from "../config/db.js";


const Event = sequelize.define(
  "Event",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    instructor: {
      type: DataTypes.STRING,
    },

    cost: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    benefits: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },

    date: {
      type: DataTypes.DATE,
      allowNull: false,
    },

    location: {
      type: DataTypes.STRING,
      allowNull: true, // enforced via hook
    },

    eventType: {
      type: DataTypes.ENUM("offline", "online", "hybrid"),
      defaultValue: "offline",
    },

    onlineLink: {
      type: DataTypes.STRING,
      allowNull: true, // enforced via hook
    },

    // FK -> GymCenter (optional)
    gymCenterId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // FK -> User (creator)
    createdById: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: "events",
    timestamps: true,

    /* =================================
       Conditional validation
       (Mongo required: function)
    ================================= */
    hooks: {
      beforeValidate(event) {
        if (
          (event.eventType === "offline" || event.eventType === "hybrid") &&
          !event.location
        ) {
          throw new Error("Location is required for offline or hybrid events");
        }

        if (
          (event.eventType === "online" || event.eventType === "hybrid") &&
          !event.onlineLink
        ) {
          throw new Error("Online link is required for online or hybrid events");
        }
      },
    },
  }
);

export default Event;
