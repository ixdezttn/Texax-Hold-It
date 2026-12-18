import { io } from 'socket.io-client';

// Connects to same origin in production (Render), or proxied via Vite dev server
export const socket = io({
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  transports: ['websocket', 'polling']
});
