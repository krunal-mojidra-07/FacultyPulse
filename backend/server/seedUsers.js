const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");

const User = require("./models/User");
const Faculty = require("./models/Faculty");

dotenv.config();

const seedUsers = async () => {
  try {
    await connectDB();

    console.log("Creating Admin and Faculty accounts...");

    const hashedAdminPassword = await bcrypt.hash(
      "Admin@123",
      10
    );

    // Create Admin
    const existingAdmin = await User.findOne({
      email: "admin@college.edu",
    });

    if (!existingAdmin) {
      await User.create({
        name: "System Administrator",
        email: "admin@college.edu",
        password: hashedAdminPassword,
        role: "admin",
      });

      console.log("Admin account created");
    } else {
      console.log("Admin account already exists");
    }

    // Faculty accounts
    const facultyList = await Faculty.find({
      isActive: true,
    });

    for (const faculty of facultyList) {
      const email = faculty.email.toLowerCase();

      const existingUser = await User.findOne({
        email,
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(
          "Faculty@123",
          10
        );

        await User.create({
          name: faculty.name,
          email,
          password: hashedPassword,
          role: "faculty",
          faculty: faculty._id,
        });

        console.log(`Faculty account created: ${email}`);
      } else {
        console.log(`Faculty account already exists: ${email}`);
      }
    }

    console.log("=================================");
    console.log("User seeding completed!");
    console.log("=================================");
    console.log("Admin:");
    console.log("Email: admin@college.edu");
    console.log("Password: Admin@123");
    console.log("");
    console.log("Faculty:");
    console.log("Password: Faculty@123");
    console.log("=================================");

    process.exit(0);
  } catch (error) {
    console.error("User seeding failed:");
    console.error(error.message);
    process.exit(1);
  }
};

seedUsers();