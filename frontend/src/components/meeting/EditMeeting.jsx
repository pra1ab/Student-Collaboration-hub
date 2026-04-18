import { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, LockClosedIcon, UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline';
import meetingService from '../../services/meetingService';

const EditMeeting = ({ meeting, onMeetingUpdated, onCancel }) => {
  // Parse meeting start time
  const meetingStartTime = meeting.startTime ? new Date(meeting.startTime) : new Date();
  const startDate = meetingStartTime.toISOString().split('T')[0];
  const startTime = meetingStartTime.toTimeString().slice(0, 5);

  const [formData, setFormData] = useState({
    topic: meeting.topic || '',
    description: meeting.description || '',
    startDate: startDate,
    startTime: startTime,
    duration: meeting.duration || 60,
    timezone: meeting.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    requirePassword: !!meeting.password,
    password: meeting.password || '',
    enableWaitingRoom: true, // Not stored in DB, default
    enableJoinBeforeHost: false, // Not stored in DB, default
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [showTeacherDropdown, setShowTeacherDropdown] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');

  // Fetch teachers and populate selected teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const data = await meetingService.getAllTeachers();
        setTeachers(data || []);
        
        // Pre-populate selected teachers from meeting
        if (meeting.allowedTeacherEmails && meeting.allowedTeacherEmails.length > 0) {
          const selected = data.filter(teacher => 
            meeting.allowedTeacherEmails.includes(teacher.email)
          );
          setSelectedTeachers(selected);
        }
      } catch (err) {
        console.error('Error fetching teachers:', err);
      } finally {
        setLoadingTeachers(false);
      }
    };
    fetchTeachers();
  }, [meeting.allowedTeacherEmails]);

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
      const dateTimeString = `${formData.startDate}T${formData.startTime}`;
      const localDate = new Date(dateTimeString);
      
      if (isNaN(localDate.getTime())) {
        setError('Invalid date/time selected. Please try again.');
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
        allowedTeacherIds: selectedTeachers.map(t => t.id.toString()),
      };

      const response = await meetingService.updateMeeting(meeting.id, meetingData);
      
      if (onMeetingUpdated) {
        onMeetingUpdated(response);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update meeting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Edit Meeting</h2>
      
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
                      e.preventDefault();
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

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Updating Meeting...' : 'Update Meeting'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditMeeting;
