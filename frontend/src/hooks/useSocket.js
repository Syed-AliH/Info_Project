/**
 * useSocket - Thin wrapper around socket.io-client
 *
 * - Establishes a real-time connection to the backend Socket.io server
 * - Authenticates using the JWT token (sent as `auth.token` in the handshake)
 * - Exposes a simple subscription API for `new_message` events
 *
 * This matches the pattern expected by `backend/src/services/socketService.js`.
 */

import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_BASE_URL =
  import.meta.env.VITE_SOCKET_BASE_URL ||
  // Must match the backend origin; HTTP is fine for local development
  'http://localhost:5000';

export function useSocket(token, { onNewMessage } = {}) {
  const socketRef = useRef(null);

  useEffect(() => {
    // Don't connect if no token
    if (!token || token.trim() === '') {
      console.log('useSocket: No token available, skipping connection');
      return;
    }

    console.log('useSocket: Initializing socket connection...');

    // Initialize socket connection with JWT in the auth payload
    const socket = io(SOCKET_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'], // Try websocket first, fallback to polling
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    // Connection successful
    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    // Listen for new encrypted messages relayed by chatController
    if (typeof onNewMessage === 'function') {
      socket.on('new_message', (msg) => {
        console.log('📨 Received new message via socket:', msg);
        onNewMessage(msg);
      });
    }

    // Connection errors
    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
      // If it's an auth error, the token might be invalid
      if (err.message.includes('Authentication')) {
        console.error('Authentication failed - token may be invalid or expired');
      }
    });

    // Disconnection
    socket.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason);
    });

    // Reconnection attempts
    socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`🔄 Reconnection attempt ${attemptNumber}...`);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log(`✅ Socket reconnected after ${attemptNumber} attempts`);
    });

    socket.on('reconnect_failed', () => {
      console.error('❌ Socket reconnection failed after all attempts');
    });

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        console.log('🧹 Cleaning up socket connection');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [token, onNewMessage]);

  return socketRef;
}


