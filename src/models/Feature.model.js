import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Feature = sequelize.define("Feature", {
    key: { type: DataTypes.STRING, unique: true },
    name: DataTypes.STRING,
    description: DataTypes.TEXT,
});

export default Feature;