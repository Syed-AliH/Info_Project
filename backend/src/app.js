const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config');
require('dotenv').config();

// Route Imports
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const fileRoutes = require('./routes/fileROutes');

// DB Connection
connectDB();

const app = express();

// Security Middleware (Constraint 2.1.1: Store passwords securely is handled in authService)
app.use(helmet()); 

// CORS configuration
// Allow common local dev origins (3000 for CRA, 5173 for Vite) plus any CLIENT_URL env override
const defaultAllowedOrigins = ['http://localhost:5173', 'http://localhost:3000'];
const envClientUrl = process.env.CLIENT_URL;
const allowedOrigins = envClientUrl
  ? [...new Set([...defaultAllowedOrigins, envClientUrl])]
  : defaultAllowedOrigins;

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (no Origin header) and allowed origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    exposedHeaders: ['X-Encrypted-File-Metadata'],
  })
);

app.use(express.json()); // Body parser

// Serve files (only encrypted files from the 'uploads' directory)
const path = require('path');
app.use('/uploads/encrypted', express.static(path.join(__dirname, '..', 'uploads', 'encrypted')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/file', fileRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err.stack);
    res.status(500).json({ 
      message: 'A server error occurred.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

module.exports = app;