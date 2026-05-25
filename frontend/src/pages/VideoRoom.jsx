import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  MicrophoneIcon,
  VideoCameraIcon,
  VideoCameraSlashIcon,
  PhoneXMarkIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  UserGroupIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import apiClient from '../services/apiClient';
import videoRoomService from '../services/videoRoomService';

const ICE_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

// muted      — HTML attribute on <video> (always true for local tile, prevents feedback)
// micMuted   — actual mic state badge
function VideoTile({ stream, name, muted, mirrored, cameraOff, micMuted = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream || null;
  }, [stream]);

  return (
    <div className="relative bg-gray-800 rounded-xl overflow-hidden aspect-video flex items-center justify-center min-h-0">
      {cameraOff || !stream ? (
        <div className="flex flex-col items-center gap-2 text-gray-400">
          <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center text-xl font-bold text-gray-200">
            {name?.[0]?.toUpperCase() || '?'}
          </div>
          <span className="text-xs text-gray-400">{name}</span>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className={`w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
        />
      )}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
        <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-md truncate max-w-[70%]">
          {name}
        </span>
        {micMuted && (
          <span className="bg-red-600/80 text-white text-xs px-1.5 py-0.5 rounded-md">Muted</span>
        )}
      </div>
    </div>
  );
}

export default function VideoRoom({ isTeacher = false }) {
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const myUserId = user?.id;
  const myUserName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username
    : 'Me';

  // ── lobby state ──
  const [groups, setGroups]                   = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [joining, setJoining]                 = useState(false);
  const [lobbyError, setLobbyError]           = useState('');

  // Student-only: room status before joining
  // 'idle' | 'checking' | 'active' | 'waiting'
  const [roomStatus, setRoomStatus]           = useState('idle');

  // ── in-call state ──
  const [joined, setJoined]                   = useState(false);
  const [localStream, setLocalStream]         = useState(null);
  const [peers, setPeers]                     = useState([]);
  const [isMuted, setIsMuted]                 = useState(false);
  const [isCameraOff, setIsCameraOff]         = useState(false);

  // ── chat ──
  const [showChat, setShowChat]               = useState(false);
  const [messages, setMessages]               = useState([]);
  const [chatInput, setChatInput]             = useState('');
  const [unreadCount, setUnreadCount]         = useState(0);
  const messagesEndRef                        = useRef(null);

  // ── stable refs ──
  const pcsRef          = useRef({});   // { [userId]: RTCPeerConnection }
  const iceCandQueues   = useRef({});   // { [userId]: RTCIceCandidate[] }
  const localStreamRef  = useRef(null);
  const socketRef       = useRef(null); // full call socket
  const listenSocketRef = useRef(null); // student lobby listen-only socket
  const myUserIdRef     = useRef(myUserId);
  const showChatRef     = useRef(showChat);
  const pingTimeoutRef  = useRef(null);

  useEffect(() => { myUserIdRef.current = myUserId; }, [myUserId]);
  useEffect(() => { showChatRef.current = showChat; }, [showChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // load groups
  useEffect(() => {
    const endpoint = isTeacher ? '/teacher/groups' : '/student/groups';
    apiClient.get(endpoint)
      .then((r) => {
        const g = Array.isArray(r.data) ? r.data : [];
        setGroups(g);
        if (g.length > 0) setSelectedGroupId(g[0].id);
      })
      .catch(() => setLobbyError('Failed to load groups.'));
  }, [isTeacher]);

  // ── Student: connect listen socket whenever selectedGroupId changes ──
  const disconnectListenSocket = useCallback(() => {
    clearTimeout(pingTimeoutRef.current);
    listenSocketRef.current?.disconnect();
    listenSocketRef.current = null;
  }, []);

  useEffect(() => {
    if (isTeacher || joined || !selectedGroupId) return;

    disconnectListenSocket();
    setRoomStatus('checking');

    const sock = videoRoomService.connectSocket(
      selectedGroupId,
      (msg) => {
        // Listen for teacher presence signals in the lobby
        if (msg.type === 'room-pong' || msg.type === 'room-started') {
          clearTimeout(pingTimeoutRef.current);
          setRoomStatus('active');
        } else if (msg.type === 'room-ended') {
          setRoomStatus('waiting');
        }
      },
      () => {
        // Connected — ping to ask if teacher is already in the room
        sock.send({ type: 'room-ping' });
        pingTimeoutRef.current = setTimeout(() => {
          setRoomStatus((prev) => (prev === 'checking' ? 'waiting' : prev));
        }, 3000);
      },
      (err) => {
        setLobbyError(err);
        setRoomStatus('idle');
      }
    );
    listenSocketRef.current = sock;

    return () => disconnectListenSocket();
  }, [isTeacher, joined, selectedGroupId, disconnectListenSocket]);

  // ── peer connection helpers ──
  const createPC = useCallback((peerId) => {
    if (pcsRef.current[peerId]) return pcsRef.current[peerId];

    const pc = new RTCPeerConnection(ICE_CONFIG);
    pcsRef.current[peerId] = pc;

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) =>
        pc.addTrack(t, localStreamRef.current)
      );
    }

    pc.ontrack = (e) => {
      const stream = e.streams[0];
      if (stream) {
        setPeers((prev) =>
          prev.map((p) => (p.userId === peerId ? { ...p, stream } : p))
        );
      }
    };

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        socketRef.current?.send({
          type: 'ice-candidate',
          toUserId: peerId,
          payload: JSON.stringify(e.candidate),
        });
      }
    };

    return pc;
  }, []);

  const flushIceCandQueue = useCallback(async (peerId) => {
    const pc = pcsRef.current[peerId];
    const q  = iceCandQueues.current[peerId] || [];
    iceCandQueues.current[peerId] = [];
    for (const c of q) {
      try { await pc.addIceCandidate(c); } catch {}
    }
  }, []);

  // ── signal handler ──
  const onSignalRef = useRef(null);
  onSignalRef.current = async (msg) => {
    const me = myUserIdRef.current;
    if (msg.fromUserId === me) return;
    if (msg.toUserId && msg.toUserId !== me) return;

    const { type, fromUserId, fromUserName } = msg;

    // Teacher responds to student pings while in call
    if (type === 'room-ping' && isTeacher) {
      socketRef.current?.send({ type: 'room-pong', toUserId: fromUserId });
      return;
    }

    if (type === 'user-joined') {
      setPeers((prev) => {
        if (prev.find((p) => p.userId === fromUserId)) return prev;
        return [...prev, { userId: fromUserId, name: fromUserName, stream: null }];
      });
      if (me < fromUserId) {
        const pc = createPC(fromUserId);
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.send({
            type: 'offer',
            toUserId: fromUserId,
            payload: JSON.stringify(pc.localDescription),
          });
        } catch (e) { console.error('offer error', e); }
      }

    } else if (type === 'offer') {
      setPeers((prev) => {
        if (prev.find((p) => p.userId === fromUserId)) return prev;
        return [...prev, { userId: fromUserId, name: fromUserName, stream: null }];
      });
      const pc = createPC(fromUserId);
      try {
        await pc.setRemoteDescription(JSON.parse(msg.payload));
        await flushIceCandQueue(fromUserId);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socketRef.current?.send({
          type: 'answer',
          toUserId: fromUserId,
          payload: JSON.stringify(pc.localDescription),
        });
      } catch (e) { console.error('answer error', e); }

    } else if (type === 'answer') {
      const pc = pcsRef.current[fromUserId];
      if (pc) {
        try {
          await pc.setRemoteDescription(JSON.parse(msg.payload));
          await flushIceCandQueue(fromUserId);
        } catch (e) { console.error('answer setRemote error', e); }
      }

    } else if (type === 'ice-candidate') {
      const pc = pcsRef.current[fromUserId];
      const cand = JSON.parse(msg.payload);
      if (pc && pc.remoteDescription?.type) {
        try { await pc.addIceCandidate(cand); } catch {}
      } else {
        if (!iceCandQueues.current[fromUserId]) iceCandQueues.current[fromUserId] = [];
        iceCandQueues.current[fromUserId].push(cand);
      }

    } else if (type === 'user-left') {
      pcsRef.current[fromUserId]?.close();
      delete pcsRef.current[fromUserId];
      delete iceCandQueues.current[fromUserId];
      setPeers((prev) => prev.filter((p) => p.userId !== fromUserId));

    } else if (type === 'chat') {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          userId: fromUserId,
          name: fromUserName,
          text: msg.message,
          ts: msg.timestamp,
          own: false,
        },
      ]);
      if (!showChatRef.current) setUnreadCount((n) => n + 1);
    }
  };

  // ── join call ──
  const joinRoom = async () => {
    if (!selectedGroupId) { setLobbyError('Select a group first.'); return; }
    if (!isTeacher && roomStatus !== 'active') return;
    setJoining(true);
    setLobbyError('');
    try {
      let stream;
      let videoFailed = false;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } catch (mediaErr) {
        // Camera already in use by another app/browser — join with audio only
        if (mediaErr.name === 'NotReadableError' || mediaErr.name === 'AbortError') {
          stream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
          videoFailed = true;
        } else {
          throw mediaErr;
        }
      }
      localStreamRef.current = stream;
      setLocalStream(stream);
      if (videoFailed) setIsCameraOff(true);

      // Disconnect listen socket before creating the full call socket
      disconnectListenSocket();

      const socket = videoRoomService.connectSocket(
        selectedGroupId,
        (msg) => onSignalRef.current(msg),
        () => {
          if (isTeacher) socket.send({ type: 'room-started' });
          socket.send({ type: 'user-joined' });
          setJoined(true);
          setJoining(false);
        },
        (err) => {
          setLobbyError(err);
          setJoining(false);
          stream.getTracks().forEach((t) => t.stop());
          localStreamRef.current = null;
          setLocalStream(null);
        }
      );
      socketRef.current = socket;
    } catch (err) {
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setLobbyError('Camera/microphone permission denied. Allow access in your browser and try again.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setLobbyError('No camera or microphone found. Please connect a device and try again.');
      } else if (name === 'NotReadableError' || name === 'AbortError') {
        setLobbyError('Could not access camera/microphone — it may be in use by another application.');
      } else {
        setLobbyError(err?.message || 'Could not access camera or microphone.');
      }
      setJoining(false);
    }
  };

  // ── leave call ──
  const leaveRoom = useCallback(() => {
    if (isTeacher) socketRef.current?.send({ type: 'room-ended' });
    socketRef.current?.send({ type: 'user-left' });
    Object.values(pcsRef.current).forEach((pc) => pc.close());
    pcsRef.current = {};
    iceCandQueues.current = {};
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    socketRef.current?.disconnect();
    socketRef.current = null;
    setLocalStream(null);
    setPeers([]);
    setMessages([]);
    setUnreadCount(0);
    setJoined(false);
  }, [isTeacher]);

  // cleanup on unmount
  useEffect(() => () => {
    disconnectListenSocket();
    if (socketRef.current) leaveRoom();
  }, [leaveRoom, disconnectListenSocket]);

  const toggleMute = () => {
    const t = localStreamRef.current?.getAudioTracks()[0];
    if (!t) return;
    t.enabled = !t.enabled;
    setIsMuted(!t.enabled);
  };

  const toggleCamera = () => {
    const t = localStreamRef.current?.getVideoTracks()[0];
    if (!t) return;
    t.enabled = !t.enabled;
    setIsCameraOff(!t.enabled);
  };

  const sendChat = () => {
    const text = chatInput.trim();
    if (!text) return;
    socketRef.current?.send({ type: 'chat', message: text });
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), userId: myUserId, name: myUserName, text, ts: new Date().toISOString(), own: true },
    ]);
    setChatInput('');
  };

  const openChat = () => { setShowChat(true); setUnreadCount(0); };

  // ── lobby UI ──
  if (!joined) {
    const canJoin = isTeacher || roomStatus === 'active';

    const statusBadge = !isTeacher && (
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm mb-4 ${
        roomStatus === 'active'   ? 'bg-green-900/40 border border-green-700 text-green-300' :
        roomStatus === 'checking' ? 'bg-yellow-900/40 border border-yellow-700 text-yellow-300' :
        roomStatus === 'waiting'  ? 'bg-gray-800 border border-gray-700 text-gray-400' :
        'hidden'
      }`}>
        {roomStatus === 'active' && (
          <><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /> Room is active — teacher is present</>
        )}
        {roomStatus === 'checking' && (
          <><span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" /> Checking room status…</>
        )}
        {roomStatus === 'waiting' && (
          <><span className="w-2 h-2 bg-gray-500 rounded-full" /> Waiting for teacher to start the call…</>
        )}
      </div>
    );

    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full text-white shadow-2xl">
          <button
            onClick={() => navigate(isTeacher ? '/teacher' : '/dashboard')}
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 text-sm mb-6"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Back
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center">
              <VideoCameraIcon className="h-7 w-7 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Video Room</h1>
              <p className="text-gray-400 text-sm">
                {isTeacher ? 'Start a group video call' : 'Join your group video call'}
              </p>
            </div>
          </div>

          {lobbyError && (
            <div className="mb-4 p-3 bg-red-900/40 border border-red-700 text-red-300 rounded-lg text-sm">
              {lobbyError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Group</label>
              <select
                value={selectedGroupId || ''}
                onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-600 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Choose a group…</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            {statusBadge}

            <button
              onClick={joinRoom}
              disabled={joining || !selectedGroupId || !canJoin}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-colors"
            >
              <VideoCameraIcon className="h-5 w-5" />
              {joining
                ? (isTeacher ? 'Starting…' : 'Joining…')
                : (isTeacher ? 'Start Call' : 'Join Call')}
            </button>
          </div>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Your browser will ask for camera &amp; microphone access.
          </p>
        </div>
      </div>
    );
  }

  // ── in-call UI ──
  const allTiles = [
    { userId: myUserId, name: `${myUserName} (You)`, stream: localStream, local: true },
    ...peers,
  ];

  const gridClass =
    allTiles.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' :
    allTiles.length <= 4  ? 'grid-cols-2' :
    'grid-cols-3';

  const selectedGroup = groups.find((g) => g.id === selectedGroupId);

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-white font-semibold text-sm">{selectedGroup?.name || 'Video Room'}</span>
          </span>
          <span className="text-gray-500 text-xs">
            {allTiles.length} participant{allTiles.length !== 1 ? 's' : ''}
          </span>
        </div>

        <button
          onClick={showChat ? () => setShowChat(false) : openChat}
          className="relative flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4" />
          Chat
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Video grid */}
        <div className="flex-1 p-3 overflow-y-auto">
          {allTiles.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-gray-500">
                <UserGroupIcon className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p className="text-sm">Waiting for others to join…</p>
              </div>
            </div>
          ) : (
            <div className={`grid ${gridClass} gap-3 h-full`}>
              {allTiles.map((p) => (
                <VideoTile
                  key={p.userId}
                  stream={p.stream}
                  name={p.name}
                  muted={p.local}
                  mirrored={p.local}
                  cameraOff={p.local && isCameraOff}
                  micMuted={p.local ? isMuted : false}
                />
              ))}
            </div>
          )}
        </div>

        {/* Chat panel */}
        {showChat && (
          <div className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col flex-shrink-0">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <span className="text-white font-medium text-sm">Chat</span>
              <button onClick={() => setShowChat(false)} className="text-gray-400 hover:text-white">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 ? (
                <p className="text-gray-600 text-xs text-center mt-8">No messages yet. Say hello!</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.own ? 'items-end' : 'items-start'}`}>
                    {!m.own && (
                      <span className="text-xs text-gray-400 mb-0.5 px-1">{m.name}</span>
                    )}
                    <div className={`max-w-[90%] px-3 py-2 rounded-2xl text-sm break-words ${
                      m.own
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-gray-700 text-gray-100 rounded-bl-none'
                    }`}>
                      {m.text}
                    </div>
                    <span className="text-xs text-gray-600 mt-0.5 px-1">
                      {new Date(m.ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 border-t border-gray-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
                  }}
                  placeholder="Message…"
                  className="flex-1 bg-gray-800 text-white text-sm px-3 py-2 rounded-xl border border-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button
                  onClick={sendChat}
                  disabled={!chatInput.trim()}
                  className="p-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-xl text-white transition-colors"
                >
                  <PaperAirplaneIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-900 border-t border-gray-800 px-4 py-4 flex items-center justify-center gap-3 flex-shrink-0">
        <button
          onClick={toggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isMuted ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'
          }`}
        >
          <MicrophoneIcon className="h-5 w-5" />
          {isMuted ? 'Unmute' : 'Mute'}
        </button>

        <button
          onClick={toggleCamera}
          title={isCameraOff ? 'Start Camera' : 'Stop Camera'}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isCameraOff ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'
          }`}
        >
          {isCameraOff
            ? <VideoCameraSlashIcon className="h-5 w-5" />
            : <VideoCameraIcon className="h-5 w-5" />}
          {isCameraOff ? 'Start Camera' : 'Stop Camera'}
        </button>

        <button
          onClick={leaveRoom}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
        >
          <PhoneXMarkIcon className="h-5 w-5" />
          Leave
        </button>
      </div>
    </div>
  );
}
