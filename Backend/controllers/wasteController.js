import WasteReport from "../models/WasteReport.js";
import User from "../models/User.js";
import { exec } from "child_process";
import path, { dirname } from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Waste Management Controller
 * Handles report submission, assignment, and status tracking.
 */

/**
 * Task Assignment Algorithm: Proximity-based Round Robin
 * Finds available workers in the same city and assigns the one with the least active jobs.
 */
const autoAssignWorker = async (lat, lng, city) => {
  try {
    // 1. Find all workers in the same city
    const workers = await User.find({ role: 'worker', city: new RegExp(city, 'i') });
    
    if (!workers || workers.length === 0) return null;

    // 2. Map workers to their current active job count
    const workerAssignments = await Promise.all(workers.map(async (worker) => {
      const activeJobCount = await WasteReport.countDocuments({ 
        worker: worker._id, 
        status: { $in: ['assigned', 'in-progress'] } 
      });
      return { worker, activeJobCount };
    }));

    // 3. Sort by workload (least busy first)
    workerAssignments.sort((a, b) => a.activeJobCount - b.activeJobCount);

    // 4. Return the best candidate
    return workerAssignments[0].worker._id;
  } catch (error) {
    console.error("Auto-assignment algorithm error:", error);
    return null;
  }
};

// 1. Create a new waste report (Citizen)
export const createReport = async (req, res) => {
  try {
    const { wasteType, description, lat, lng, address, severity, anonymous } = req.body;
    
    if (!wasteType || !description || !lat || !lng || !address) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Waste image is required for AI verification" });
    }

    // AI Verification via FastAPI Server
    let isGarbage = false;
    try {
      const imageData = await fs.readFile(req.file.path);
      const formData = new FormData();
      // Using native Node Fetch (v18+) and FormData
      formData.append('file', new Blob([imageData]), path.basename(req.file.path));

      const response = await fetch('http://localhost:8001/predict', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || "AI Verification error");
      }
      isGarbage = result.is_garbage;
    } catch (aiError) {
      console.error("AI Server Error:", aiError);
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(500).json({ success: false, message: "AI verification server is unreachable or failed" });
    }

    if (!isGarbage) {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, message: "Our AI detected no garbage in this image. Please upload a clear image of waste." });
    }

    // Attempt auto-assignment
    const cityName = address.split(',').reverse()[2]?.trim() || ''; // Rough extraction
    const assignedWorkerId = await autoAssignWorker(lat, lng, cityName);

    const report = await WasteReport.create({
      wasteType,
      description,
      location: { lat: Number(lat), lng: Number(lng), address },
      severity,
      anonymous: req.user ? anonymous === 'true' : true,
      wasteImage: req.file.path,
      reporter: req.user?.id || null,
      worker: assignedWorkerId,
      status: assignedWorkerId ? 'assigned' : 'pending'
    });

    res.status(201).json({ 
      success: true, 
      message: assignedWorkerId ? "Report submitted and assigned to a worker! 🚚" : "Report submitted! Awaiting assignment. ⌛", 
      report 
    });
  } catch (error) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Get all reports (Admin)
export const getAllReports = async (req, res) => {
  try {
    const reports = await WasteReport.find()
      .populate("reporter", "fullName email")
      .populate("worker", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Get Worker Jobs (Worker)
export const getWorkerJobs = async (req, res) => {
  try {
    const jobs = await WasteReport.find({ worker: req.user.id })
      .populate("reporter", "fullName phone")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Get User Reports (Citizen)
export const getUserReports = async (req, res) => {
  try {
    const reports = await WasteReport.find({ reporter: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Update Report Status (Worker/Admin)
export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const report = await WasteReport.findByIdAndUpdate(
      id,
      { 
        status,
        resolvedAt: status === 'resolved' ? new Date() : null
      },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    res.status(200).json({ success: true, message: `Status updated to ${status}`, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 6. Get Admin Dashboard Stats
export const getAdminStats = async (req, res) => {
  try {
    const totalReports = await WasteReport.countDocuments();
    const pendingReports = await WasteReport.countDocuments({ status: 'pending' });
    const resolvedReports = await WasteReport.countDocuments({ status: 'resolved' });
    const totalWorkers = await User.countDocuments({ role: 'worker' });
    const totalCitizens = await User.countDocuments({ role: 'user' });

    // Latest 5 reports for dashboard
    const latestReports = await WasteReport.find().limit(5).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      stats: {
        totalReports,
        pendingReports,
        resolvedReports,
        totalWorkers,
        totalCitizens
      },
      latestReports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Workers (Admin)
export const getAllWorkers = async (req, res) => {
  try {
    const workers = await User.find({ role: 'worker' }).select("-password");
    res.status(200).json({ success: true, workers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 7. Generate Report CSV (Admin)
export const generateReportCSV = async (req, res) => {
  try {
    const reports = await WasteReport.find().populate("reporter", "fullName").populate("worker", "fullName");
    
    let csv = "ID,Type,Severity,Status,Reporter,Worker,Location,Date\n";
    
    reports.forEach(report => {
      csv += `${report._id},${report.wasteType},${report.severity},${report.status},${report.reporter?.fullName || 'Anon'},${report.worker?.fullName || 'Unassigned'},"${report.location.address}",${new Date(report.createdAt).toLocaleDateString()}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=waste-reports.csv');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
