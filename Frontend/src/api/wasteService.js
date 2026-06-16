import axiosInstance from './axiosInstance';
import axios from 'axios';

/**
 * Waste Management Service
 * Centralizes all waste reporting-related API calls.
 */
const wasteService = {
  /**
   * Submit waste report
   * @param {FormData} reportData - Multi-part form data containing report details
   */
  reportWaste: async (reportData) => {
    const response = await axiosInstance.post('/waste/report', reportData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Submit anonymous waste report (No login required)
   */
  reportWasteAnonymous: async (reportData) => {
    const response = await axiosInstance.post('/waste/report-anonymous', reportData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Get User's Reports (Citizen)
   */
  getMyReports: async () => {
    const response = await axiosInstance.get('/waste/my-reports');
    return response.data;
  },

  /**
   * Get Worker Jobs (Worker)
   */
  getWorkerJobs: async () => {
    const response = await axiosInstance.get('/waste/worker/jobs');
    return response.data;
  },

  /**
   * Update Report Status (Worker/Admin)
   */
  updateReportStatus: async (id, status) => {
    const response = await axiosInstance.put(`/waste/status/${id}`, { status });
    return response.data;
  },

  /**
   * Get Admin Dashboard Stats (Admin)
   */
  getAdminStats: async () => {
    const response = await axiosInstance.get('/waste/admin/stats');
    return response.data;
  },

  /**
   * Get All Reports (Admin)
   */
  getAllReports: async () => {
    const response = await axiosInstance.get('/waste/all-reports');
    return response.data;
  },

  /**
   * Get All Workers (Admin)
   */
  getAllWorkers: async () => {
    const response = await axiosInstance.get('/waste/admin/workers');
    return response.data;
  },

  /**
   * Get address from coordinates using Nominatim API (OpenStreetMap)
   */
  getAddressFromCoords: async (lat, lng) => {
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
    );
    return response.data;
  },

  /**
   * Export reports as CSV (Admin only)
   */
  exportReports: async () => {
    const response = await axiosInstance.get('/waste/admin/export', {
      responseType: 'blob'
    });
    
    // Create a download link for the blob
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `waste-reports-${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    return { success: true };
  }
};

export default wasteService;
