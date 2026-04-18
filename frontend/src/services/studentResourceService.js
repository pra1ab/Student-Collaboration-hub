import apiClient from './apiClient';

const studentResourceService = {
  getStudentGroups: async () => {
    const response = await apiClient.get('/student/groups');
    return response.data;
  },

  getGroupResources: async (groupId) => {
    const response = await apiClient.get(`/student/groups/${groupId}/resources`);
    return response.data;
  },

  getResourceById: async (resourceId) => {
    const response = await apiClient.get(`/student/resources/${resourceId}`);
    return response.data;
  },

  downloadResource: async (resourceId) => {
    const response = await apiClient.get(`/student/resources/${resourceId}/download`, { responseType: 'blob' });
    return response.data;
  },
};

export default studentResourceService;
