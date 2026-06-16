import express from "express";
import { 
  createReport, 
  getAllReports, 
  getWorkerJobs, 
  getUserReports, 
  updateReportStatus, 
  getAdminStats,
  generateReportCSV,
  getAllWorkers
} from "../controllers/wasteController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// 1. Citizen Routes
router.post("/report", protect, authorize('user', 'admin'), upload.single("wasteImage"), createReport);
router.post("/report-anonymous", upload.single("wasteImage"), createReport);
router.get("/my-reports", protect, authorize('user', 'admin'), getUserReports);

// 2. Worker Routes
router.get("/worker/jobs", protect, authorize('worker', 'admin'), getWorkerJobs);
router.put("/status/:id", protect, authorize('worker', 'admin'), updateReportStatus);

// 3. Admin Routes
router.get("/all-reports", protect, authorize('admin', 'admin'), getAllReports);
router.get("/admin/workers", protect, authorize('admin', 'admin'), getAllWorkers);
router.get("/admin/stats", protect, authorize('admin', 'admin'), getAdminStats);
router.get("/admin/export", protect, authorize('admin', 'admin'), generateReportCSV);

export default router;
