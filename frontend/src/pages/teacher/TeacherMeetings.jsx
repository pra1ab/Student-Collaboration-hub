import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  PlusIcon,
  VideoCameraIcon,
  CalendarIcon,
  ClockIcon,
  LinkIcon,
  ClipboardIcon,
  ArrowPathIcon,
  UserGroupIcon,
  UserIcon,
  PencilIcon,
} from '@heroicons/react/24/outline';
import CreateMeeting from '../../components/meeting/CreateMeeting';
import EditMeeting from '../../components/meeting/EditMeeting';
import meetingService from '../../services/meetingService';

const TeacherMeetings = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);

  // Fetch meetings from API
  const fetchMeetings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await meetingService.getUserMeetings();
      setMeetings(data || []);
    } catch (err) {
      console.error('Error fetching meetings:', err);
      setError('Failed to load meetings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleMeetingCreated = (meeting) => {
    setShowCreateForm(false);
    // Refresh meetings list after creation
    fetchMeetings();
  };

  const handleEditMeeting = (meeting) => {
    setEditingMeeting(meeting);
  };

  const handleMeetingUpdated = (updatedMeeting) => {
    setEditingMeeting(null);
    // Refresh meetings list after update
    fetchMeetings();
  };

  const handleCancelEdit = () => {
    setEditingMeeting(null);
  };

  const handleJoinMeeting = (meeting) => {
    navigate(`/teacher/meetings/${meeting.meetingId}`, {
      state: {
        meetingUrl: meeting.joinUrl,
        meetingId: meeting.meetingId,
        password: meeting.password,
      },
    });
  };

  const handleStartMeeting = (meeting) => {
    if (meeting.startUrl) {
      window.open(meeting.startUrl, '_blank');
    }
  };

  const copyToClipboard = (text) => {
    if (text) {
      navigator.clipboard.writeText(text);
      // You could add a toast notification here
    }
  };

  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return 'Not scheduled';
    try {
      const date = new Date(dateTimeString);
      return date.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateTimeString;
    }
  };

  const getMeetingStatus = (startTime) => {
    if (!startTime) return 'upcoming';
    const now = new Date();
    const meetingTime = new Date(startTime);
    if (meetingTime < now) return 'past';
    return 'upcoming';
  };

  return (
    <div className="p-8">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <p className="text-gray-600 mt-1">
            View your meetings and meetings shared with you. Create and manage your Zoom video meetings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMeetings}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            title="Refresh meetings"
          >
            <ArrowPathIcon className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Create Meeting</span>
          </button>
        </div>
      </div>

      {/* Create Meeting Form */}
      {showCreateForm && (
        <div className="mb-8">
          <CreateMeeting onMeetingCreated={handleMeetingCreated} />
        </div>
      )}

      {/* Edit Meeting Form */}
      {editingMeeting && (
        <div className="mb-8">
          <EditMeeting 
            meeting={editingMeeting} 
            onMeetingUpdated={handleMeetingUpdated}
            onCancel={handleCancelEdit}
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && meetings.length === 0 && (
        <div className="text-center py-12">
          <ArrowPathIcon className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading meetings...</p>
        </div>
      )}

      {/* Meetings List */}
      {!loading && meetings.length > 0 && (
        <div className="space-y-4">
          {meetings.map((meeting, index) => {
            const status = getMeetingStatus(meeting.startTime);
            const isCreatedByMe = user && meeting.hostEmail === user.email;
            const isSharedWithMe = !isCreatedByMe && meeting.allowedTeacherEmails && 
                                   meeting.allowedTeacherEmails.includes(user?.email);
            
            return (
              <div
                key={meeting.meetingId || index}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <VideoCameraIcon className="h-6 w-6 text-purple-600" />
                      <h3 className="text-lg font-semibold text-gray-900">{meeting.topic || 'Untitled Meeting'}</h3>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        status === 'upcoming' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {status}
                      </span>
                      {isCreatedByMe ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 flex items-center gap-1">
                          <UserIcon className="h-3 w-3" />
                          Created by me
                        </span>
                      ) : isSharedWithMe ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex items-center gap-1">
                          <UserGroupIcon className="h-3 w-3" />
                          Shared with me
                        </span>
                      ) : null}
                      {meeting.allowedTeacherEmails && meeting.allowedTeacherEmails.length > 0 && isCreatedByMe && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 flex items-center gap-1">
                          <UserGroupIcon className="h-3 w-3" />
                          {meeting.allowedTeacherEmails.length} teacher{meeting.allowedTeacherEmails.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    {meeting.description && (
                      <p className="text-sm text-gray-600 mb-4">{meeting.description}</p>
                    )}
                    
                    {/* Show meeting owner and shared teachers */}
                    <div className="mb-4 space-y-2">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <UserIcon className="h-4 w-4" />
                        <span className="font-medium">Host:</span>
                        <span>{meeting.hostEmail}</span>
                      </div>
                      {meeting.allowedTeacherEmails && meeting.allowedTeacherEmails.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <UserGroupIcon className="h-4 w-4 text-purple-600" />
                          <span className="text-xs font-medium text-gray-700">Also shared with:</span>
                          <div className="flex flex-wrap gap-1">
                            {meeting.allowedTeacherEmails.map((email, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs"
                              >
                                {email}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-6 flex-wrap">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <CalendarIcon className="h-4 w-4" />
                        {formatDateTime(meeting.startTime)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <ClockIcon className="h-4 w-4" />
                        {meeting.duration || 60} minutes
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="font-medium">Meeting ID:</span>
                        <span>{meeting.meetingId}</span>
                        <button
                          onClick={() => copyToClipboard(meeting.meetingId)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Copy Meeting ID"
                        >
                          <ClipboardIcon className="h-4 w-4" />
                        </button>
                      </div>
                      {meeting.password && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="font-medium">Password:</span>
                          <span>{meeting.password}</span>
                          <button
                            onClick={() => copyToClipboard(meeting.password)}
                            className="p-1 text-gray-400 hover:text-purple-600"
                            title="Copy Password"
                          >
                            <ClipboardIcon className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {/* Only show Edit button to the meeting creator */}
                    {isCreatedByMe && (
                      <button
                        onClick={() => handleEditMeeting(meeting)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                        title="Edit Meeting"
                      >
                        <PencilIcon className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                    )}
                    {meeting.joinUrl && (
                      <button
                        onClick={() => handleJoinMeeting(meeting)}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Join
                      </button>
                    )}
                    {/* Only show Start button to the meeting creator */}
                    {meeting.startUrl && isCreatedByMe && (
                      <button
                        onClick={() => handleStartMeeting(meeting)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Start
                      </button>
                    )}
                    {meeting.joinUrl && (
                      <button
                        onClick={() => copyToClipboard(meeting.joinUrl)}
                        className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Copy Join Link"
                      >
                        <LinkIcon className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && meetings.length === 0 && !showCreateForm && (
        <div className="text-center py-12">
          <VideoCameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No meetings created yet.</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Create Your First Meeting
          </button>
        </div>
      )}
    </div>
  );
};

export default TeacherMeetings;
