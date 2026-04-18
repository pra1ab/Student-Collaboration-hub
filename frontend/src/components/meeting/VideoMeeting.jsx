import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { XMarkIcon, PhoneIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';

const VideoMeeting = () => {
  const { meetingId: paramMeetingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const zoomContainerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joinMethod, setJoinMethod] = useState('redirect'); // 'redirect' or 'embed'

  // Get meeting data from location state or use params
  const meetingUrl = location.state?.meetingUrl;
  const meetingId = location.state?.meetingId || paramMeetingId;
  const password = location.state?.password;

  useEffect(() => {
    if (!meetingUrl && !meetingId) {
      setError('Meeting information not found');
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [meetingUrl, meetingId]);

  const handleJoinMeeting = () => {
    if (meetingUrl) {
      // Use the join URL directly - this is the most reliable method
      window.location.href = meetingUrl;
    } else if (meetingId) {
      // Construct join URL if we have meeting ID
      let joinUrl = `https://zoom.us/j/${meetingId}`;
      if (password) {
        joinUrl += `?pwd=${password}`;
      }
      window.location.href = joinUrl;
    }
  };

  const handleJoinInNewTab = () => {
    if (meetingUrl) {
      window.open(meetingUrl, '_blank');
    } else if (meetingId) {
      let joinUrl = `https://zoom.us/j/${meetingId}`;
      if (password) {
        joinUrl += `?pwd=${password}`;
      }
      window.open(joinUrl, '_blank');
    }
  };

  const handleLeave = () => {
    navigate('/teacher/meetings');
  };

  const copyMeetingInfo = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="bg-white rounded-lg p-8 max-w-md">
          <div className="text-center">
            <XMarkIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Meeting Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={handleLeave}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading meeting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-8">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl w-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <PhoneIcon className="h-8 w-8 text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to Join Meeting?</h2>
          <p className="text-gray-600 mb-6">
            Choose how you'd like to join the Zoom meeting.
          </p>
          
          {meetingId && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Meeting Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Meeting ID:</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono font-semibold text-gray-900 flex-1">{meetingId}</p>
                    <button
                      onClick={() => copyMeetingInfo(meetingId)}
                      className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                      title="Copy Meeting ID"
                    >
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  </div>
                </div>
                {password && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Password:</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-semibold text-gray-900 flex-1">{password}</p>
                      <button
                        onClick={() => copyMeetingInfo(password)}
                        className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Copy Password"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      </button>
                    </div>
                  </div>
                )}
                {meetingUrl && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Join Link:</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-mono text-gray-700 flex-1 truncate">{meetingUrl}</p>
                      <button
                        onClick={() => copyMeetingInfo(meetingUrl)}
                        className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Copy Join Link"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={handleJoinMeeting}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <PhoneIcon className="h-5 w-5" />
              <span>Join Meeting (This Window)</span>
            </button>
            
            <button
              onClick={handleJoinInNewTab}
              className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
            >
              <PhoneIcon className="h-5 w-5" />
              <span>Join Meeting (New Tab)</span>
            </button>

            <button
              onClick={handleLeave}
              className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span>Go Back</span>
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-6">
            Note: The meeting will open in Zoom. Make sure you have the Zoom desktop app installed or use Zoom in your browser.
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoMeeting;
