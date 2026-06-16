/**
 * Constants Utility
 * Centralizes all static strings, configuration values, and developer-defined data.
 */

export const APP_NAME = 'EcoClean';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

/**
 * Roles for different user types
 */
export const ROLES = [
  { 
    id: 'user', 
    name: 'Citizen', 
    icon: '👤', 
    description: 'Report waste & earn rewards',
    gradient: 'from-emerald-500 to-teal-500',
    redirect: '/user-dashboard'
  },
  { 
    id: 'worker', 
    name: 'Worker', 
    icon: '🔧', 
    description: 'Collect waste & update status',
    gradient: 'from-blue-500 to-cyan-500',
    redirect: '/worker-dashboard'
  },
  { 
    id: 'admin', 
    name: 'Admin', 
    icon: '👨‍💼', 
    description: 'Manage system & view reports',
    gradient: 'from-purple-500 to-pink-500',
    redirect: '/admin-dashboard'
  }
];

/**
 * Test credentials for different user types.
 * These are verified from the backend during development.
 */
export const TEST_CREDENTIALS = {
  CITIZEN: {
    email: 'user@ecoclean.com',
    phone: '9876543210',
    password: 'password',
    role: 'user',
    name: 'Citizen User'
  },
  WORKER: {
    email: 'worker@ecoclean.com',
    phone: '9876543211',
    password: 'password',
    role: 'worker',
    name: 'Worker User'
  },
  ADMIN: {
    email: 'admin@ecoclean.com',
    phone: '9876543212',
    password: 'password',
    role: 'admin',
    name: 'Admin User'
  }
};

/**
 * Common waste types for reporting
 */
export const WASTE_TYPES = [
  { id: 'plastic', name: 'Plastic Waste', icon: '🥤', color: 'from-blue-500 to-cyan-500' },
  { id: 'organic', name: 'Organic Waste', icon: '🍎', color: 'from-green-500 to-emerald-500' },
  { id: 'electronic', name: 'E-Waste', icon: '💻', color: 'from-purple-500 to-pink-500' },
  { id: 'hazardous', name: 'Hazardous', icon: '⚠️', color: 'from-red-500 to-orange-500' },
  { id: 'construction', name: 'Construction', icon: '🏗️', color: 'from-yellow-500 to-amber-500' },
  { id: 'other', name: 'Other', icon: '🗑️', color: 'from-gray-500 to-gray-600' }
];

/**
 * Severity levels for waste reports
 */
export const SEVERITY_LEVELS = [
  { id: 'low', name: 'Low', icon: '🟢', color: 'text-green-500' },
  { id: 'medium', name: 'Medium', icon: '🟡', color: 'text-yellow-500' },
  { id: 'high', name: 'High', icon: '🔴', color: 'text-red-500' },
  { id: 'urgent', name: 'Urgent', icon: '🚨', color: 'text-orange-500' }
];

/**
 * Indian Cities for registration and address selection
 */
export const INDIAN_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 
  'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Lucknow', 
  'Nagpur', 'Indore', 'Bhopal', 'Surat', 'Patna'
];
