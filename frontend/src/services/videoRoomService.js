import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const WS_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/api\/?$/, '');

const videoRoomService = {
  connectSocket(groupId, onMessage, onConnected, onError) {
    const token = localStorage.getItem('token');
    if (!token) {
      onError?.('Not authenticated. Please log in again.');
      return { send: () => {}, disconnect: () => {} };
    }

    const sock = new SockJS(`${WS_BASE}/ws?token=${encodeURIComponent(token)}`);
    const client = new Client({
      webSocketFactory: () => sock,
      debug: () => {},
      reconnectDelay: 0,
      onConnect: () => {
        client.subscribe(`/topic/room/${groupId}`, (frame) => {
          try { onMessage(JSON.parse(frame.body)); } catch {}
        });
        onConnected?.();
      },
      onStompError: (frame) => {
        onError?.(frame.headers?.message || 'WebSocket connection error');
      },
    });
    client.activate();

    return {
      send(payload) {
        if (!client.connected) return;
        client.publish({
          destination: `/app/room/${groupId}/signal`,
          body: JSON.stringify(payload),
        });
      },
      disconnect: () => client.deactivate(),
    };
  },
};

export default videoRoomService;
