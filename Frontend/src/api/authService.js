import axiosInstance from './axiosInstance';
import storage from '../utils/storage';

/**
 * Authentication Service
 * Centralizes all authentication-related API calls.
 */
const authService = {
  /**
   * Login user
   * @param {Object} credentials - { email, phone, password, role }
   */
  login: async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Register user
   * @param {FormData} userData - Multi-part form data containing user profile
   */
  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Seed test users (Development only)
   */
  seedTestUsers: async () => {
    const response = await axiosInstance.post('/auth/seed');
    return response.data;
  },

  /**
   * Logout user
   */
  logout: () => {
    storage.clearAll();
    window.location.href = '/login';
  },

  /**
   * Onboard a new worker (Admin only)
   */
  onboardWorker: async (workerData) => {
    const response = await axiosInstance.post('/auth/onboard-worker', workerData);
    return response.data;
  },

  /**
   * Fetch all workers (Admin only)
   */
  getWorkers: async () => {
    const response = await axiosInstance.get('/auth/workers');
    return response.data;
  }
};

export default authService;
