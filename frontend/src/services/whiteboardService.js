import apiClient from './apiClient';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const WS_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/api\/?$/, '');

const whiteboardService = {
  getWhiteboard: async (groupId) => {
    const response = await apiClient.get('/whiteboard', { params: { groupId } });
    return response.data;
  },

  updateContent: async (groupId, content) => {
    await apiClient.put('/whiteboard/content', { content }, { params: { groupId } });
  },

  setAllowStudentEdit: async (groupId, allowStudentEdit) => {
    await apiClient.put('/whiteboard/permission', null, {
      params: { groupId, allowStudentEdit },
    });
  },

  /**
   * Connect to whiteboard WebSocket, subscribe to updates, and return a send function.
   * @param {number} groupId
   * @param {(msg: { type, content?, allowStudentEdit? }) => void} onMessage
   * @returns {{ send: (type: string, payload: object) => void, disconnect: () => void }}
   */
  connectSocket(groupId, onMessage) {
    const token = localStorage.getItem('token');
    const sock = new SockJS(WS_BASE + '/ws?token=' + encodeURIComponent(token || ''));
    const client = new Client({
      webSocketFactory: () => sock,
      connectHeaders: {},
      debug: (str) => {},
      onConnect: () => {
        client.subscribe('/topic/whiteboard/' + groupId, (frame) => {
          try {
            const msg = JSON.parse(frame.body);
            onMessage(msg);
          } catch (e) {
            onMessage({ type: 'content', content: frame.body });
          }
        });
      },
      onStompError: (frame) => {
        console.error('STOMP error', frame);
      },
    });
    client.activate();

    return {
      send(type, payload = {}) {
        if (client.connected) {
          client.publish({
            destination: '/app/whiteboard/' + groupId + '/update',
            body: JSON.stringify({ type, ...payload }),
          });
        }
      },
      disconnect: () => client.deactivate(),
    };
  },
};

export default whiteboardService;
