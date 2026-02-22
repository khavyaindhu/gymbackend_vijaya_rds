import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Plan = sequelize.define("Plan", {
    code: { type: DataTypes.STRING, unique: true },
    name: DataTypes.STRING,
    price: DataTypes.FLOAT,
});

export default Plan;