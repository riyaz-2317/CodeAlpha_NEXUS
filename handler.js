// In-memory room state
const rooms = new Map();

function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      participants: new Map(),
      chatMessages: [],
      whiteboardData: [],
      sharedFiles: [],
      startedAt: Date.now()
    });
  }
  return rooms.get(roomId);
}

function socketHandler(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // ─── JOIN ROOM ───────────────────────────────────────────────
    socket.on('join-room', ({ roomId, user }) => {
      socket.join(roomId);
      socket.roomId = roomId;
      socket.user = user;

      const room = getOrCreateRoom(roomId);
      room.participants.set(socket.id, {
        socketId: socket.id,
        name: user.name,
        userId: user._id || socket.id,
        micOn: true,
        camOn: true,
        isScreenSharing: false,
        joinedAt: Date.now()
      });

      // Tell everyone else in the room a new user joined (for WebRTC signaling)
      socket.to(roomId).emit('user-joined', {
        socketId: socket.id,
        user
      });

      // Send the new joiner the current room state
      socket.emit('room-state', {
        participants: Array.from(room.participants.values()),
        chatMessages: room.chatMessages.slice(-50),
        whiteboardData: room.whiteboardData,
        sharedFiles: room.sharedFiles
      });

      // Broadcast updated participant list
      io.to(roomId).emit('participants-updated', Array.from(room.participants.values()));

      console.log(`${user.name} joined room ${roomId} (${room.participants.size} total)`);
    });

    // ─── WEBRTC SIGNALING ─────────────────────────────────────────
    socket.on('offer', ({ targetSocketId, offer }) => {
      io.to(targetSocketId).emit('offer', {
        fromSocketId: socket.id,
        offer
      });
    });

    socket.on('answer', ({ targetSocketId, answer }) => {
      io.to(targetSocketId).emit('answer', {
        fromSocketId: socket.id,
        answer
      });
    });

    socket.on('ice-candidate', ({ targetSocketId, candidate }) => {
      io.to(targetSocketId).emit('ice-candidate', {
        fromSocketId: socket.id,
        candidate
      });
    });

    // ─── CHAT ─────────────────────────────────────────────────────
    socket.on('send-message', ({ roomId, message }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      const msg = {
        id: Date.now() + Math.random(),
        text: message,
        sender: socket.user,
        socketId: socket.id,
        timestamp: new Date().toISOString()
      };

      room.chatMessages.push(msg);
      if (room.chatMessages.length > 200) room.chatMessages.shift();

      io.to(roomId).emit('new-message', msg);
    });

    // ─── FILE SHARING ─────────────────────────────────────────────
    socket.on('share-file', ({ roomId, fileInfo }) => {
      const room = rooms.get(roomId);
      if (!room) return;

      const sharedFile = {
        ...fileInfo,
        sharedBy: socket.user,
        sharedAt: new Date().toISOString()
      };

      room.sharedFiles.push(sharedFile);
      io.to(roomId).emit('file-shared', sharedFile);
    });

    // ─── WHITEBOARD ───────────────────────────────────────────────
    socket.on('whiteboard-draw', ({ roomId, drawData }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      room.whiteboardData.push(drawData);
      socket.to(roomId).emit('whiteboard-draw', { ...drawData, socketId: socket.id });
    });

    socket.on('whiteboard-clear', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room) room.whiteboardData = [];
      io.to(roomId).emit('whiteboard-clear');
    });

    // ─── MEDIA STATE ──────────────────────────────────────────────
    socket.on('toggle-mic', ({ roomId, micOn }) => {
      const room = rooms.get(roomId);
      if (room?.participants.has(socket.id)) {
        room.participants.get(socket.id).micOn = micOn;
      }
      socket.to(roomId).emit('user-toggle-mic', { socketId: socket.id, micOn });
      io.to(roomId).emit('participants-updated', Array.from(room?.participants.values() || []));
    });

    socket.on('toggle-cam', ({ roomId, camOn }) => {
      const room = rooms.get(roomId);
      if (room?.participants.has(socket.id)) {
        room.participants.get(socket.id).camOn = camOn;
      }
      socket.to(roomId).emit('user-toggle-cam', { socketId: socket.id, camOn });
      io.to(roomId).emit('participants-updated', Array.from(room?.participants.values() || []));
    });

    socket.on('screen-share-started', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room?.participants.has(socket.id)) {
        room.participants.get(socket.id).isScreenSharing = true;
      }
      socket.to(roomId).emit('user-screen-share', { socketId: socket.id, sharing: true });
    });

    socket.on('screen-share-stopped', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room?.participants.has(socket.id)) {
        room.participants.get(socket.id).isScreenSharing = false;
      }
      socket.to(roomId).emit('user-screen-share', { socketId: socket.id, sharing: false });
    });

    // ─── REACTIONS ────────────────────────────────────────────────
    socket.on('reaction', ({ roomId, emoji }) => {
      io.to(roomId).emit('reaction', {
        socketId: socket.id,
        name: socket.user?.name,
        emoji
      });
    });

    // ─── SPEAKING DETECTION ───────────────────────────────────────
    socket.on('speaking', ({ roomId, speaking }) => {
      socket.to(roomId).emit('user-speaking', { socketId: socket.id, speaking });
    });

    // ─── DISCONNECT ───────────────────────────────────────────────
    socket.on('disconnect', () => {
      const roomId = socket.roomId;
      if (!roomId) return;

      const room = rooms.get(roomId);
      if (room) {
        room.participants.delete(socket.id);
        socket.to(roomId).emit('user-left', { socketId: socket.id });
        io.to(roomId).emit('participants-updated', Array.from(room.participants.values()));

        // Clean up empty rooms
        if (room.participants.size === 0) {
          setTimeout(() => {
            if (rooms.get(roomId)?.participants.size === 0) {
              rooms.delete(roomId);
              console.log(`Room ${roomId} cleaned up`);
            }
          }, 5 * 60 * 1000); // 5 min grace period
        }
      }

      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

module.exports = { socketHandler };
