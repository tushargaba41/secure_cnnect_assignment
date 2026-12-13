const { verifyToken } = require('../utils/jwt');
const appEvents = require('../events/appEvents');

/**
 * Initializes Socket.IO real-time communication with JWT handshake authentication.
 * @param {import('socket.io').Server} io - Socket.IO server instance
 */
const initializeChatSocket = (io) => {
  // Socket.IO Authentication Middleware using JWT
  io.use((socket, next) => {
    try {
      // Clients can pass JWT via handshake auth ({ token }) or Authorization header
      const authToken =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (!authToken) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = verifyToken(authToken);
      socket.user = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
      };

      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid or expired token'));
    }
  });

  // Handle authenticated socket connections
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id} (${socket.user.username})`);

    // Automatically join the default 'general' room on connection
    const defaultRoom = 'general';
    socket.join(defaultRoom);
    console.log(`${socket.id} joined room ${defaultRoom}`);

    // Notify room members that user joined
    socket.to(defaultRoom).emit('systemMessage', {
      room: defaultRoom,
      message: `${socket.user.username} joined the chat`,
      timestamp: new Date().toISOString(),
    });

    // Allow client to join a specific room (defaults to 'general')
    socket.on('joinRoom', (roomName) => {
      const room = (roomName || 'general').trim();
      socket.join(room);
      console.log(`${socket.id} (${socket.user.username}) joined room ${room}`);

      socket.emit('joinedRoom', {
        room,
        message: `You joined room: ${room}`,
      });
    });

    // Handle incoming chat messages and broadcast to everyone in the same room
    socket.on('chatMessage', (payload) => {
      // Support both string messages and JSON object payloads { room, message }
      const room =
        typeof payload === 'object' && payload.room
          ? payload.room.trim()
          : defaultRoom;
      const text =
        typeof payload === 'string'
          ? payload.trim()
          : payload?.message?.trim();

      if (!text) {
        return;
      }

      const timestamp = new Date().toISOString();
      const messageData = {
        room,
        sender: socket.user.username,
        senderId: socket.user.id,
        message: text,
        timestamp,
      };

      // Log message in server console matching lab specification format
      console.log(`[${room}] ${socket.user.username}: ${text}`);

      // Broadcast message to all clients in the target room
      io.to(room).emit('chatMessage', messageData);

      // Emit EventEmitter event for chat activity
      appEvents.emit('chatMessageSent', messageData);
    });

    // Handle client disconnection
    socket.on('disconnect', (reason) => {
      console.log(
        `User disconnected: ${socket.id} (${socket.user.username}) - Reason: ${reason}`
      );
    });
  });
};

module.exports = initializeChatSocket;
