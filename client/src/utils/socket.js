// client/src/utils/socket.js
import { io } from 'socket.io-client';

const API_BASE_URL =
  process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

// Keep a single shared connection
export const socket = io(API_BASE_URL, {
  autoConnect: true,
  withCredentials: true,
  transports: ['websocket', 'polling'],
});

// helpers to join rooms used by server.js
export function joinUserRoom(userId) {
  if (userId) socket.emit('me', userId);
}

export function joinProjectRoom(projectId) {
  if (projectId) socket.emit('joinProject', projectId);
}

export default socket;
