const API_BASE_URL = 'http://localhost:8000/tasks_manager';

// Get token from localStorage
const getToken = () => {
  return localStorage.getItem('token');
};

// Get user info from localStorage
const getUserInfo = () => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? JSON.parse(userInfo) : null;
};

// Refresh access token using refresh token
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    
    // Store new access token
    if (data.access) {
      localStorage.setItem('token', data.access);
    }
    
    // Store new refresh token if provided
    if (data.refresh) {
      localStorage.setItem('refreshToken', data.refresh);
    }

    return data.access;
  } catch (error) {
    // If refresh fails, clear tokens
    logout();
    // Don't redirect here - let the calling code handle it
    throw error;
  }
};

// API request helper with automatic token refresh
const apiRequest = async (endpoint, options = {}, requireAuth = true, retry = true) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Only add token if authentication is required AND token exists
  if (requireAuth) {
    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    let data;
    try {
      data = await response.json();
    } catch (e) {
      // If response is not JSON, create a generic error
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return null;
    }

    // If token expired (401) and we have a refresh token, try to refresh and retry
    if (response.status === 401 && requireAuth && retry) {
      try {
        await refreshAccessToken();
        // Retry the request with new token
        return apiRequest(endpoint, options, requireAuth, false); // Don't retry again
      } catch (refreshError) {
        // Refresh failed, user needs to login again
        throw new Error('Session expired. Please login again.');
      }
    }

    if (!response.ok) {
      // Handle different error response formats
      const errorMessage = 
        data.message || 
        data.error || 
        (data.detail && (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail))) ||
        `HTTP error! status: ${response.status}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    // Re-throw if it's already an Error, otherwise wrap it
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error or invalid response');
  }
};

// Auth API - These endpoints should NOT send tokens (requireAuth = false)
export const authAPI = {
  // Register user - NO authentication required
  register: async (userData) => {
    return apiRequest('/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    }, false); // requireAuth = false
  },

  // Login user - NO authentication required
  login: async (email, password) => {
    const response = await apiRequest('/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false); // requireAuth = false
    return response;
  },
};

// Tasks API
export const tasksAPI = {
  // Get user's tasks
  getTasks: async () => {
    return apiRequest('/get_tasks/');
  },

  // Get all tasks (admin only)
  getAllTasks: async () => {
    return apiRequest('/get_all_tasks/');
  },

  // Add new task
  addTask: async (taskData) => {
    return apiRequest('/add_task/', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    return apiRequest(`/update_task/${taskId}/`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  },

  // Delete task
  deleteTask: async (taskId) => {
    return apiRequest(`/delete_task/${taskId}/`, {
      method: 'DELETE',
    });
  },

  // Get tasks with filters
  getTasksWithFilters: async (status = null, search = null) => {
    let endpoint = '/get_tasks/';
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (search) params.append('search', search);
    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }
    return apiRequest(endpoint);
  },
};

// Check if user is admin
export const isAdmin = () => {
  const userInfo = getUserInfo();
  return userInfo?.is_staff || userInfo?.is_superuser || false;
};

// User API
export const userAPI = {
  // Get user profile
  getProfile: async () => {
    return apiRequest('/profile/');
  },

  // Change password
  changePassword: async (oldPassword, newPassword) => {
    return apiRequest('/change_password/', {
      method: 'POST',
      body: JSON.stringify({
        old_password: oldPassword,
        new_password: newPassword,
      }),
    });
  },
};

// Logout (clear localStorage)
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userInfo');
};

