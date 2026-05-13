const socketIo = require('socket.io');

const initSocket = (server) => {
  const io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      credentials: true,
    },
  });

  // Track online users per board (Simple in-memory store for demonstration)
  // Structure: { boardId: [{ socketId, user: { _id, name } }] }
  const boardUsers = {};

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join a specific board room
    socket.on('join-board', ({ boardId, user }) => {
      socket.join(boardId);
      console.log(`User ${user.name} joined board ${boardId}`);

      if (!boardUsers[boardId]) {
        boardUsers[boardId] = [];
      }

      // Check if user is already in the list to avoid duplicates
      const existingUser = boardUsers[boardId].find(
        (u) => u.user._id === user._id
      );
      if (!existingUser) {
        boardUsers[boardId].push({ socketId: socket.id, user });
      } else {
        // Update socket ID if reconnected
        existingUser.socketId = socket.id;
      }

      // Broadcast online users to the room
      io.to(boardId).emit(
        'online-users',
        boardUsers[boardId].map((u) => u.user)
      );
    });

    // Task Events - Broadcast to others in the room
    socket.on('task-created', ({ boardId, task }) => {
      socket.to(boardId).emit('task-created', task);
    });

    socket.on('task-updated', ({ boardId, task }) => {
      socket.to(boardId).emit('task-updated', task);
    });

    socket.on('task-deleted', ({ boardId, taskId }) => {
      socket.to(boardId).emit('task-deleted', taskId);
    });

    socket.on('task-moved', ({ boardId, task }) => {
      socket.to(boardId).emit('task-moved', task);
    });

    // Typing Indicators
    socket.on('typing', ({ boardId, user }) => {
      socket.to(boardId).emit('typing', user);
    });

    socket.on('stop-typing', ({ boardId, user }) => {
      socket.to(boardId).emit('stop-typing', user);
    });

    // Handle Leave/Disconnect
    socket.on('leave-board', ({ boardId, userId }) => {
      socket.leave(boardId);
      if (boardUsers[boardId]) {
        boardUsers[boardId] = boardUsers[boardId].filter(
          (u) => u.user._id !== userId
        );
        io.to(boardId).emit(
          'online-users',
          boardUsers[boardId].map((u) => u.user)
        );
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      // Clean up user from any boards they were in
      for (const boardId in boardUsers) {
        boardUsers[boardId] = boardUsers[boardId].filter(
          (u) => u.socketId !== socket.id
        );
        io.to(boardId).emit(
          'online-users',
          boardUsers[boardId].map((u) => u.user)
        );
      }
    });
  });

  return io;
};

module.exports = initSocket;
