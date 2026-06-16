import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Register User
export const registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      address,
      city,
      pincode
    } = req.body;

    // 🔍 Validate required fields
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    // 🔍 Check existing user
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 💾 Save user
    const user = await User.create({
      fullName,
      email,
      phone,
      password: hashedPassword,
      address,
      city,
      pincode,
      profilePhoto: req.file ? req.file.path : null
    });

    // ✅ IMPORTANT FIX (added success: true)
    res.status(201).json({
      success: true,   // 👈 THIS FIXES YOUR ISSUE
      message: "User registered successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Onboard Worker (Admin Only)
export const onboardWorker = async (req, res) => {
  try {
    const { fullName, email, phone, password, city, pincode } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: "Please fill all required fields" });
    }

    const workerExists = await User.findOne({ email });
    if (workerExists) {
      return res.status(400).json({ success: false, message: "Worker with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const worker = await User.create({
      fullName,
      email,
      phone,
      password: hashedPassword,
      role: 'worker',
      city,
      pincode
    });

    res.status(201).json({
      success: true,
      message: "Worker onboarded successfully! 🔧",
      worker: {
        id: worker._id,
        fullName: worker.fullName,
        email: worker.email,
        role: worker.role
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Workers (Admin Only)
export const getAllWorkers = async (req, res) => {
  try {
    const workers = await User.find({ role: 'worker' }).select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, workers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};