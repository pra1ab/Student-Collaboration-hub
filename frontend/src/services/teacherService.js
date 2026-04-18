import apiClient from './apiClient';

const teacherService = {
  getStudents: async () => {
    const response = await apiClient.get('/teacher/students');
    return response.data;
  },

  updateStudentClassCategories: async (userId, classCategoryIds) => {
    const response = await apiClient.put(`/teacher/students/${userId}/class-categories`, classCategoryIds || []);
    return response.data;
  },

  getTeacherGroups: async () => {
    const response = await apiClient.get('/teacher/groups');
    return response.data;
  },
};

export default teacherService;
