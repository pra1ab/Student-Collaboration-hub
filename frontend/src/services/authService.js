import apiClient from './apiClient';

// OAuth2 configuration
const OAUTH2_REDIRECT_URI = 'http://localhost:5173/oauth2/redirect';
const API_BASE_URL = 'http://localhost:8080';

const authService = {
  // Register new user
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  // Validate token
  validateToken: async (token) => {
    const response = await apiClient.post(`/auth/validate?token=${token}`);
    return response.data;
  },

  // Get Google OAuth2 URL
  getGoogleOAuthUrl: () => {
    return `${API_BASE_URL}/oauth2/authorize/google?redirect_uri=${encodeURIComponent(OAUTH2_REDIRECT_URI)}`;
  },

  // Handle OAuth2 redirect - extract token from URL
  handleOAuthRedirect: () => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const error = urlParams.get('error');
    
    return { token, error };
  },

  // Forgot password - request reset code
  forgotPassword: async (email) => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Verify reset code
  verifyResetCode: async (email, code) => {
    const response = await apiClient.post('/auth/verify-reset-code', { email, code });
    return response.data;
  },

  // Reset password
  resetPassword: async (email, code, newPassword) => {
    const response = await apiClient.post('/auth/reset-password', { email, code, newPassword });
    return response.data;
  },

  // Register teacher (admin only)
  registerTeacher: async (teacherData) => {
    const response = await apiClient.post('/admin/register-teacher', teacherData);
    return response.data;
  },
};

export default authService;
