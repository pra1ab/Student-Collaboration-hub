import apiClient from './apiClient';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const resourceService = {
  getClassCategories: async () => {
    const response = await apiClient.get('/resources/class-categories');
    return response.data;
  },

  getStudentsInClassCategory: async (classCategoryId) => {
    const response = await apiClient.get(`/resources/class-categories/${classCategoryId}/students`);
    return response.data;
  },

  createClassCategory: async (name, description = '') => {
    const response = await apiClient.post('/resources/class-categories', null, {
      params: { name, description },
    });
    return response.data;
  },

  uploadResource: async (title, description, classCategoryId, file) => {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description || '');
    formData.append('classCategoryId', classCategoryId);
    formData.append('file', file);
    const response = await apiClient.post('/resources', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getMyResources: async () => {
    const response = await apiClient.get('/resources');
    return response.data;
  },

  getResource: async (id) => {
    const response = await apiClient.get(`/resources/${id}`);
    return response.data;
  },

  /**
   * Fetches the PDF file as blob for ClassCategory-based resources.
   * Use with viewInNewTab to open in browser tab.
   */
  getResourceFileBlob: async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/resources/${id}/file`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to load resource');
    return response.blob();
  },

  /**
   * Fetches a group resource file as blob - determines endpoint based on user type
   * @param {number} resourceId - The GroupResource ID
   * @param {string} userType - 'student' or 'teacher'
   */
  getGroupResourceFileBlob: async (resourceId, userType = 'student') => {
    const token = localStorage.getItem('token');
    const endpoint = userType === 'teacher' 
      ? `/teacher/resources/${resourceId}/download`
      : `/student/resources/${resourceId}/download`;
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to load resource');
    return response.blob();
  },

  /**
   * Opens the resource PDF in a new browser tab.
   */
  viewResourceInNewTab: async (id) => {
    const blob = await resourceService.getResourceFileBlob(id);
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    // Revoke after a delay so the new tab can load it
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },

  deleteResource: async (id) => {
    await apiClient.delete(`/resources/${id}`);
  },
};

export default resourceService;
