require('dotenv').config();

const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const initializeChatSocket = require('./sockets/chatSocket');

// Ensure event listeners are registered on startup
require('./events/appEvents');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO server attached to HTTP server
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Core Express Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check / Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Secure Connect and Communication Platform API is running',
    endpoints: {
      auth: '/api/auth',
      notes: '/api/notes',
      socket: 'ws://localhost:' + (process.env.PORT || 5000),
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Initialize Real-Time Socket.IO Chat Handlers
initializeChatSocket(io);

// 404 and Centralized Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server after connecting to MongoDB
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
};

startServer();
