import { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, LockClosedIcon, UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline';
import meetingService from '../../services/meetingService';
import teacherService from '../../services/teacherService';

const CreateMeeting = ({ onMeetingCreated }) => {
  // Get current date/time for min values
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().slice(0, 5); // HH:mm format

  const [formData, setFormData] = useState({
    topic: '',
    description: '',
    startDate: today,
    startTime: currentTime,
    duration: 60,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    requirePassword: false,
    password: '',
    enableWaitingRoom: true,
    enableJoinBeforeHost: false,
    groupId: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [createdMeeting, setCreatedMeeting] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');

  // Fetch teachers on component mount
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const data = await meetingService.getAllTeachers();
        setTeachers(data || []);
      } catch (err) {
        console.error('Error fetching teachers:', err);
        // Don't show error to user, just log it
      } finally {
        setLoadingTeachers(false);
      }
    };
    fetchTeachers();
  }, []);

  // Fetch groups on component mount
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoadingGroups(true);
        const response = await teacherService.getTeacherGroups();
        setGroups(response);
      } catch (err) {
        console.error('Error fetching groups:', err);
      } finally {
        setLoadingGroups(false);
      }
    };
    fetchGroups();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    setError(null);
  };

  const handleTeacherSelect = (teacher) => {
    if (!selectedTeachers.find(t => t.id === teacher.id)) {
      setSelectedTeachers([...selectedTeachers, teacher]);
    }
    setShowTeacherDropdown(false);
    setTeacherSearchQuery('');
  };

  const handleRemoveTeacher = (teacherId) => {
    setSelectedTeachers(selectedTeachers.filter(t => t.id !== teacherId));
  };

  const filteredTeachers = teachers.filter(teacher => {
    const searchLower = teacherSearchQuery.toLowerCase();
    const fullName = (teacher.fullName || '').toLowerCase();
    const email = (teacher.email || '').toLowerCase();
    const username = (teacher.username || '').toLowerCase();
    
    return (fullName.includes(searchLower) || 
            email.includes(searchLower) || 
            username.includes(searchLower)) &&
           !selectedTeachers.find(t => t.id === teacher.id);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate date and time are filled
      if (!formData.startDate || !formData.startTime) {
        setError('Please select both date and time for the meeting');
        setLoading(false);
        return;
      }

      // Combine date and time into ISO format
      // Format: YYYY-MM-DDTHH:mm (local time)
      const dateTimeString = `${formData.startDate}T${formData.startTime}`;
      const localDate = new Date(dateTimeString);
      
      if (isNaN(localDate.getTime())) {
        setError('Invalid date/time selected. Please try again.');
        setLoading(false);
        return;
      }
      
      // Check if the selected time is in the past
      const now = new Date();
      if (localDate <= now) {
        setError('Meeting start time must be in the future. Please select a later date and time.');
        setLoading(false);
        return;
      }
      
      const startTime = localDate.toISOString();
      
      const meetingData = {
        topic: formData.topic,
        description: formData.description,
        startTime: startTime,
        duration: parseInt(formData.duration),
        timezone: formData.timezone,
        requirePassword: formData.requirePassword,
        password: formData.requirePassword ? formData.password : null,
        enableWaitingRoom: formData.enableWaitingRoom,
        enableJoinBeforeHost: formData.enableJoinBeforeHost,
        allowedTeacherIds: selectedTeachers.map(t => t.id.toString()), // Send teacher IDs
        groupId: formData.groupId ? parseInt(formData.groupId) : null,
      };

      const response = await meetingService.createMeeting(meetingData);
      setCreatedMeeting(response);
      setSuccess(true);
      
      if (onMeetingCreated) {
        onMeetingCreated(response);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create meeting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success && createdMeeting) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="text-center mb-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <svg className="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Meeting Created Successfully!</h2>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Meeting Details:</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Topic:</p>
              <p className="font-medium text-gray-900">{createdMeeting.topic}</p>
            </div>
            {createdMeeting.description && (
              <div>
                <p className="text-sm text-gray-600">Description:</p>
                <p className="font-medium text-gray-900">{createdMeeting.description}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Meeting ID:</p>
              <p className="font-medium text-gray-900">{createdMeeting.meetingId}</p>
            </div>
            {createdMeeting.password && (
              <div>
                <p className="text-sm text-gray-600">Password:</p>
                <p className="font-medium text-gray-900">{createdMeeting.password}</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => {
              setSuccess(false);
              setCreatedMeeting(null);
              setSelectedTeachers([]);
              setFormData({
                topic: '',
                description: '',
                startDate: today,
                startTime: currentTime,
                duration: 60,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                requirePassword: false,
                password: '',
                enableWaitingRoom: true,
                enableJoinBeforeHost: false,
                groupId: null,
              });
            }}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Create Another
          </button>
          <a
            href={createdMeeting.startUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-center"
          >
            Start Meeting
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Create New Meeting</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-1">
            Meeting Topic <span className="text-red-500">*</span>
          </label>
          <input
            id="topic"
            name="topic"
            type="text"
            required
            value={formData.topic}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Enter meeting topic"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="Enter meeting description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
              Start Date <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <CalendarIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="startDate"
                name="startDate"
                type="date"
                required
                value={formData.startDate}
                onChange={handleChange}
                min={today}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">
              Start Time <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <ClockIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="startTime"
                name="startTime"
                type="time"
                required
                value={formData.startTime}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                step="60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
              Duration (minutes)
            </label>
            <div className="relative">
              <ClockIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="duration"
                name="duration"
                type="number"
                min="15"
                max="240"
                value={formData.duration}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="requirePassword"
              checked={formData.requirePassword}
              onChange={handleChange}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-700">Require password</span>
          </label>
        </div>

        {formData.requirePassword && (
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Meeting Password
            </label>
            <div className="relative">
              <LockClosedIcon className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                name="password"
                type="text"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter password (leave empty for auto-generated)"
              />
            </div>
          </div>
        )}

        {/* Share with Teachers Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <UserGroupIcon className="h-5 w-5 inline mr-2" />
            Share with Teachers (Optional)
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Select teachers who can see and join this meeting. If none selected, only you can see it.
          </p>
          
          {/* Selected Teachers */}
          {selectedTeachers.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedTeachers.map((teacher) => (
                <span
                  key={teacher.id}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                >
                  {teacher.fullName || teacher.email || teacher.username}
                  <button
                    type="button"
                    onClick={() => handleRemoveTeacher(teacher.id)}
                    className="hover:bg-purple-200 rounded-full p-0.5"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Teacher Selection Dropdown */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search and select teachers..."
              value={teacherSearchQuery}
              onChange={(e) => {
                setTeacherSearchQuery(e.target.value);
                setShowTeacherDropdown(true);
              }}
              onFocus={() => setShowTeacherDropdown(true)}
              onBlur={() => {
                // Delay closing to allow button clicks
                setTimeout(() => setShowTeacherDropdown(false), 200);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            
            {showTeacherDropdown && filteredTeachers.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                {filteredTeachers.map((teacher) => (
                  <button
                    key={teacher.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevent blur from firing
                      handleTeacherSelect(teacher);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-purple-50 transition-colors"
                  >
                    <div className="font-medium text-gray-900">
                      {teacher.fullName || 'No name'}
                    </div>
                    <div className="text-sm text-gray-500">{teacher.email}</div>
                  </button>
                ))}
              </div>
            )}
            
            {showTeacherDropdown && teacherSearchQuery && filteredTeachers.length === 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-sm text-gray-500">
                No teachers found matching "{teacherSearchQuery}"
              </div>
            )}
          </div>
          
          {loadingTeachers && (
            <p className="text-xs text-gray-500 mt-2">Loading teachers...</p>
          )}
        </div>

        {/* Group Selection Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <UserGroupIcon className="h-5 w-5 inline mr-2" />
            Assign to Group (Optional)
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Select a group to make this meeting accessible to all students in that group.
          </p>
          
          <select
            name="groupId"
            value={formData.groupId || ''}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            disabled={loadingGroups}
          >
            <option value="">No group selected</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name} ({group.students?.length || 0} students)
              </option>
            ))}
          </select>
          
          {loadingGroups && (
            <p className="text-xs text-gray-500 mt-2">Loading groups...</p>
          )}
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="enableWaitingRoom"
              checked={formData.enableWaitingRoom}
              onChange={handleChange}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-700">Enable waiting room</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="enableJoinBeforeHost"
              checked={formData.enableJoinBeforeHost}
              onChange={handleChange}
              className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-700">Allow participants to join before host</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating Meeting...' : 'Create Meeting'}
        </button>
      </form>
    </div>
  );
};

export default CreateMeeting;
