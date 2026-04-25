import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  TrashIcon,
  UserGroupIcon,
  PencilSquareIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import apiClient from '../services/apiClient';
import whiteboardService from '../services/whiteboardService';
import WhiteboardCanvas from '../components/whiteboard/WhiteboardCanvas';

export default function WhiteboardPage({ isTeacher = false }) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [whiteboard, setWhiteboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [connecting, setConnecting] = useState(false);
  const socketRef = useRef(null);
  const contentRef = useRef(null);

  // loadGroups depends only on isTeacher; uses functional setSelectedGroupId to avoid stale closure
  const loadGroups = useCallback(async () => {
    setError('');
    try {
      const endpoint = isTeacher ? '/teacher/groups' : '/student/groups';
      const response = await apiClient.get(endpoint);
      setGroups(response.data);
      if (response.data.length > 0) {
        setSelectedGroupId((prev) => prev || response.data[0].id);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load groups');
    }
  }, [isTeacher]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // Fetch whiteboard state whenever selected group changes
  useEffect(() => {
    if (!selectedGroupId) {
      setWhiteboard(null);
      setNotice('');
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    setNotice('');
    whiteboardService
      .getWhiteboard(selectedGroupId)
      .then((data) => {
        if (!cancelled) {
          setWhiteboard(data);
          contentRef.current = data.content;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const msg = err.response?.data?.message || err.message || 'Failed to load whiteboard';
          // "Not started" is informational, not an error
          if (msg.toLowerCase().includes('not started') || msg.toLowerCase().includes('has not started')) {
            setNotice(msg);
          } else {
            setError(msg);
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedGroupId]);

  // WebSocket connection for real-time sync
  useEffect(() => {
    if (!selectedGroupId) return;
    setConnecting(true);
    const { send, disconnect } = whiteboardService.connectSocket(
      selectedGroupId,
      (msg) => {
        if (msg.type === 'content' && msg.content !== undefined) {
          contentRef.current = msg.content;
          setWhiteboard((prev) => (prev ? { ...prev, content: msg.content } : null));
        }
        if (msg.type === 'permission' && msg.allowStudentEdit !== undefined) {
          setWhiteboard((prev) => {
            if (!prev) return null;
            // Teachers and admins can always edit; students follow allowStudentEdit
            const newCanEdit = isTeacher || msg.allowStudentEdit;
            return { ...prev, allowStudentEdit: msg.allowStudentEdit, canEdit: newCanEdit };
          });
        }
      },
      () => setConnecting(false),
      (errMsg) => {
        setConnecting(false);
        setError(errMsg);
      }
    );
    socketRef.current = { send, disconnect };
    return () => {
      disconnect();
      socketRef.current = null;
      setConnecting(false);
    };
  }, [selectedGroupId, isTeacher]);

  const handleContentChange = useCallback(
    (newContent) => {
      if (!socketRef.current || !whiteboard?.canEdit) return;
      if (!socketRef.current.isConnected?.()) {
        // Will be checked inside send() — it guards on client.connected
      }
      contentRef.current = newContent;
      socketRef.current.send('content', { content: newContent });
    },
    [whiteboard?.canEdit]
  );

  const handleClear = () => {
    if (!whiteboard?.canEdit || !window.confirm('Clear the entire whiteboard?')) return;
    socketRef.current?.send('clear');
  };

  const handlePermissionChange = async (allow) => {
    if (!isTeacher || !selectedGroupId) return;
    setError('');
    try {
      await whiteboardService.setAllowStudentEdit(selectedGroupId, allow);
      socketRef.current?.send('permission', { allowStudentEdit: allow });
      setWhiteboard((prev) => (prev ? { ...prev, allowStudentEdit: allow } : null));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update permission');
    }
  };

  const backPath = isTeacher ? '/teacher' : '/dashboard';

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-5xl mx-auto">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900">Whiteboard</h1>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={selectedGroupId || ''}
              onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : null)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">Select group</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
            {whiteboard?.canEdit && (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 text-sm"
              >
                <TrashIcon className="h-4 w-4" />
                Clear
              </button>
            )}
            {isTeacher && whiteboard && (
              <label className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg text-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={whiteboard.allowStudentEdit === true}
                  onChange={(e) => handlePermissionChange(e.target.checked)}
                />
                <PencilSquareIcon className="h-4 w-4" />
                Allow students to edit
              </label>
            )}
          </div>
        </div>

        {/* Errors */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center justify-between gap-2">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="text-red-500 hover:text-red-700 flex-shrink-0">✕</button>
          </div>
        )}

        {/* Info notice (non-error messages) */}
        {notice && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm flex items-center gap-2">
            <InformationCircleIcon className="h-5 w-5 flex-shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {!selectedGroupId ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
            <UserGroupIcon className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            Select a group to open the whiteboard.
          </div>
        ) : loading ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
            Loading whiteboard…
          </div>
        ) : whiteboard ? (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            {connecting && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg mb-2">
                Connecting to real-time sync… Drawing is paused until connected.
              </p>
            )}
            {!connecting && !whiteboard.canEdit && (
              <p className="text-sm text-amber-700 bg-amber-50 rounded-lg p-2 mb-3">
                View only.{isTeacher ? '' : ' The teacher can allow you to draw.'}
              </p>
            )}
            <WhiteboardCanvas
              content={whiteboard.content}
              onContentChange={handleContentChange}
              canEdit={whiteboard.canEdit && !connecting}
              width={800}
              height={500}
            />
          </div>
        ) : !notice && !error ? null : null}
      </div>
    </div>
  );
}
