import apiClient from './apiClient';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const taskService = {
  // Teacher
  createTask: (data) => apiClient.post('/teacher/tasks', data).then((r) => r.data),
  updateTask: (taskId, data) => apiClient.put(`/teacher/tasks/${taskId}`, data).then((r) => r.data),
  deleteTask: (taskId) => apiClient.delete(`/teacher/tasks/${taskId}`),
  getTeacherTasks: () => apiClient.get('/teacher/tasks').then((r) => r.data),
  getGroupTasks: (groupId) => apiClient.get(`/teacher/tasks/group/${groupId}`).then((r) => r.data),
  getTaskSubmissions: (taskId) => apiClient.get(`/teacher/tasks/${taskId}/submissions`).then((r) => r.data),
  gradeSubmission: (submissionId, data) =>
    apiClient.put(`/teacher/tasks/submissions/${submissionId}/grade`, data).then((r) => r.data),
  getSubmissionFileBlob: async (submissionId, role = 'teacher') => {
    const token = localStorage.getItem('token');
    const response = await fetch(
      `${API_BASE_URL}/${role}/tasks/submissions/${submissionId}/file`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!response.ok) throw new Error('Failed to load submission file');
    return response.blob();
  },

  // Student — submit uses multipart/form-data
  getStudentTasks: () => apiClient.get('/student/tasks').then((r) => r.data),
  submitTask: (taskId, { content, file }) => {
    const fd = new FormData();
    if (content) fd.append('content', content);
    if (file) fd.append('file', file);
    return apiClient
      .post(`/student/tasks/${taskId}/submit`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  getStudentSubmissions: () => apiClient.get('/student/tasks/submissions').then((r) => r.data),
  getSubmissionForTask: (taskId) =>
    apiClient.get(`/student/tasks/${taskId}/submission`).then((r) => r.data).catch(() => null),
};

export default taskService;
