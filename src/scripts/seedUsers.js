import dotenv from "dotenv";
import bcrypt from "bcrypt";
import connectDB from "../config/db.js";
import User from "../models/User.model.js";


dotenv.config();

const seedUsers = async () => {
  try {
    await connectDB;

    // DELETE existing consultants (Sequelize way)
    await User.destroy({
      where: { role: "consultant" },
    });

    const password = await bcrypt.hash("Password@123", 10);

    const users = [
      {
        name: "Dr. Rohan Mehta",
        age: 38,
        gender: "male",
        phone: "9876543201",
        email: "rohan.mehta@example.com",
        password,
        role: "consultant",
        consent: true,
        privacyNoticeAccepted: true,
        emailVerified: true,
        phoneVerified: true,
      },
      {
        name: "Dr. Priya Sinha",
        age: 34,
        gender: "female",
        phone: "9876543202",
        email: "priya.sinha@example.com",
        password,
        role: "consultant",
        consent: true,
        privacyNoticeAccepted: true,
        emailVerified: true,
        phoneVerified: false,
      },
      {
        name: "Dr. Arjun Das",
        age: 41,
        gender: "male",
        phone: "9876543203",
        email: "arjun.das@example.com",
        password,
        role: "consultant",
        consent: true,
        privacyNoticeAccepted: true,
        emailVerified: false,
        phoneVerified: true,
      },
      {
        name: "Dr. Neha Kapoor",
        age: 36,
        gender: "female",
        phone: "9876543204",
        email: "neha.kapoor@example.com",
        password,
        role: "consultant",
        consent: true,
        privacyNoticeAccepted: true,
        emailVerified: true,
        phoneVerified: true,
        oauthProvider: "google",
      },
      {
        name: "Dr. Vikram Rao",
        age: 45,
        gender: "male",
        phone: "9876543205",
        email: "vikram.rao@example.com",
        password,
        role: "consultant",
        consent: true,
        privacyNoticeAccepted: true,
        emailVerified: true,
        phoneVerified: false,
        oauthProvider: "facebook",
      },
    ];

    // INSERT users (Sequelize way)
    await User.bulkCreate(users);

    console.log("Consultant users seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};
seedUsers();
