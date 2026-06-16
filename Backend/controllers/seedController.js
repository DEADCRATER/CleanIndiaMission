import User from "../models/User.js";
import bcrypt from "bcryptjs";

/**
 * Seed Test Users
 * Creates or updates the standard test accounts in the database.
 */
export const seedTestUsers = async (req, res) => {
  try {
    const testUsers = [
      {
        fullName: "Citizen User",
        email: "user@ecoclean.com",
        phone: "9876543210",
        password: "password",
        role: "user",
        city: "Mumbai",
        pincode: "400001"
      },
      {
        fullName: "Worker User",
        email: "worker@ecoclean.com",
        phone: "9876543211",
        password: "password",
        role: "worker",
        city: "Delhi",
        pincode: "110001"
      },
      {
        fullName: "Admin User",
        email: "admin@ecoclean.com",
        phone: "9876543212",
        password: "password",
        role: "admin",
        city: "Bangalore",
        pincode: "560001"
      }
    ];

    const results = [];

    for (const userData of testUsers) {
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Update if exists, or create new
      const user = await User.findOneAndUpdate(
        { email: userData.email },
        { 
          ...userData, 
          password: hashedPassword 
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      
      results.push({ email: user.email, role: user.role, status: "Created/Updated" });
    }

    res.status(200).json({
      success: true,
      message: "Test users seeded successfully! 🚀",
      results
    });
  } catch (error) {
    console.error("Seeding error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to seed test users",
      error: error.message
    });
  }
};
