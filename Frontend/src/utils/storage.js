/**
 * Storage Utility
 * Provides a clean interface for interacting with localStorage.
 */
const storage = {
  /**
   * Set authentication token
   */
  setToken: (token) => {
    localStorage.setItem('token', token);
  },

  /**
   * Get authentication token
   */
  getToken: () => {
    return localStorage.getItem('token');
  },

  /**
   * Remove authentication token
   */
  removeToken: () => {
    localStorage.removeItem('token');
  },

  /**
   * Set user data to storage
   */
  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    // Backwards compatibility for the existing components
    if (user.role) localStorage.setItem('userRole', user.role);
    if (user.name) localStorage.setItem('userName', user.name);
    if (user.email) localStorage.setItem('userEmail', user.email);
  },

  /**
   * Get user data from storage
   */
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Clear all relevant storage data on logout
   */
  clearAll: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('rememberMe');
  },

  /**
   * Set simple key-value pair
   */
  setItem: (key, value) => {
    localStorage.setItem(key, value);
  },

  /**
   * Get value by key
   */
  getItem: (key) => {
    return localStorage.getItem(key);
  },

  /**
   * Remove item by key
   */
  removeItem: (key) => {
    localStorage.removeItem(key);
  }
};

export default storage;
