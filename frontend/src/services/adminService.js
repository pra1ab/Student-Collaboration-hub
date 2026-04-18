import apiClient from './apiClient';

const adminService = {
  getUsers: async () => {
    const response = await apiClient.get('/admin/users');
    return response.data;
  },

  updateUserClassCategories: async (userId, classCategoryIds) => {
    const response = await apiClient.put(`/admin/users/${userId}/class-categories`, classCategoryIds || []);
    return response.data;
  },
};

export default adminService;
