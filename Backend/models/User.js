import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },

  email: {
    type: String,
    unique: true,
    required: true
  },

  phone: {
    type: String
  },

  password: {
    type: String,
    required: true
  },

  // ✅ ADD THIS (VERY IMPORTANT)
  role: {
    type: String,
    enum: ["user", "worker", "admin"],
    default: "user"
  },

  city: String,
  pincode: String,
  location: {
    lat: Number,
    lng: Number
  },
  profilePhoto: String

}, { timestamps: true });

export default mongoose.model("User", userSchema);