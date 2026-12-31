
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    // Check environment variables
    const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Missing required environment variables in .env file.");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected successfully!");

    // Check whether an admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("An admin account already exists.");
      return;
    }

    // Check whether the email is already registered
    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      throw new Error("This email address is already registered.");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Create admin account
    await User.create({
      fullName: ADMIN_NAME.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      mustChangePassword: false,
      isActive: true
    });

    console.log("Admin account created successfully!");
    console.log(`Admin email: ${normalizedEmail}`);

  } catch (error) {
    console.error("Admin creation failed:", error.message);

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB connection closed.");
    }
  }
};

createAdmin();
