const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

// Function to initialize the Socket.io server
const initSocketServer = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4173'], // Support Vite dev server ports
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'], // Allow both transports
  });

  // Secure the WebSocket connection
  io.use(async (socket, next) => {
    // 1. Get token from connection handshake
    const token = socket.handshake.auth.token;

    if (!token) {
      console.log('Socket connection rejected: No token provided.');
      return next(new Error('Authentication error: No token'));
    }

    try {
      // 2. Verify and decode token
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        console.error('JWT_SECRET not set in environment variables');
        return next(new Error('Authentication error: Server configuration error'));
      }

      const decoded = jwt.verify(token, jwtSecret);
      
      // 3. Find user and attach user ID to the socket object
      const user = await User.findById(decoded.id).select('_id username');
      if (!user) {
        console.log(`Socket connection rejected: User ${decoded.id} not found in database`);
        return next(new Error('Authentication error: User not found'));
      }
      socket.user = user;
      
      // 4. Join a private room named after the user's ID
      socket.join(user._id.toString()); 
      console.log(`✅ User ${user.username} connected via socket, joined room ${user._id}`);

      next();
    } catch (err) {
      console.log('Socket connection rejected: Invalid token.', err.message);
      return next(new Error(`Authentication error: ${err.message}`));
    }
  });

  io.on('connection', (socket) => {
    // We don't need extensive logic here, just the connection and authentication setup.
    // Real-time message relay happens in the chatController.
    socket.on('disconnect', () => {
      console.log(`User ${socket.user ? socket.user.username : 'unauthenticated'} disconnected.`);
    });
  });

  return io;
};

// Function to get the Socket.io instance for use in controllers
const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized.');
  }
  return io;
};

module.exports = { initSocketServer, getIo };