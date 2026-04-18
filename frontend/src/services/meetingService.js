import apiClient from './apiClient';

const meetingService = {
  // Create a new Zoom meeting
  createMeeting: async (meetingData) => {
    const response = await apiClient.post('/meetings', meetingData);
    return response.data;
  },

  // Get all meetings for the current user
  getUserMeetings: async () => {
    const response = await apiClient.get('/meetings');
    return response.data;
  },

  // Get meeting by ID
  getMeeting: async (meetingId) => {
    const response = await apiClient.get(`/meetings/${meetingId}`);
    return response.data;
  },

  // Update an existing meeting
  updateMeeting: async (meetingId, meetingData) => {
    const response = await apiClient.put(`/meetings/${meetingId}`, meetingData);
    return response.data;
  },

  // Get all teachers for meeting sharing
  getAllTeachers: async () => {
    const response = await apiClient.get('/meetings/teachers');
    return response.data;
  },
};

export default meetingService;
