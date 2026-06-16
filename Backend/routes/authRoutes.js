import express from "express";
import { registerUser, onboardWorker, getAllWorkers } from "../controllers/authController.js";
import upload from "../middleware/upload.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", upload.single("profilePhoto"), registerUser);
router.post("/onboard-worker", protect, authorize('admin'), onboardWorker);
router.get("/workers", protect, authorize('admin'), getAllWorkers);


export default router;