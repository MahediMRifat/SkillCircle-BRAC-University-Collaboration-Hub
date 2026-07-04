// client/src/lib/socket.js
import { io } from 'socket.io-client';


const URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';


export const socket = io(URL, { withCredentials: true });


export const joinMe = (userId) => socket.emit('me', userId);
export const joinProjectRoom = (projectId) => socket.emit('joinProject', projectId);