const { verifyToken } = require('../config/jwt');
const prisma = require('../config/database');

const setupSocketIO = (io) => {
  // Authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const decoded = verifyToken(token);
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });
  
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.id}`);
    
    // Join user to their personal room
    socket.join(`user:${socket.user.id}`);
    
    // Handle joining conversation rooms
    socket.on('join-conversation', (otherUserId) => {
      const conversationId = [socket.user.id, otherUserId].sort().join('-');
      socket.join(conversationId);
      console.log(`User ${socket.user.id} joined conversation ${conversationId}`);
    });
    
    // Handle sending messages
    socket.on('send-message', async (data) => {
      try {
        const { receiverId, text } = data;
        const senderId = socket.user.id;
        
        const conversationId = [senderId, receiverId].sort().join('-');
        
        // Save message to database
        const message = await prisma.message.create({
          data: {
            text,
            senderId,
            receiverId,
            conversationId
          },
          include: {
            sender: { select: { id: true, name: true } },
            receiver: { select: { id: true, name: true } }
          }
        });
        
        // Emit to conversation room
        io.to(conversationId).emit('new-message', message);
        
        // Also notify receiver specifically
        io.to(`user:${receiverId}`).emit('notification', {
          type: 'new-message',
          from: message.sender.name,
          conversationId
        });
        
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });
    
    // Handle typing indicator
    socket.on('typing', (data) => {
      const { receiverId } = data;
      io.to(`user:${receiverId}`).emit('user-typing', {
        userId: socket.user.id
      });
    });
    
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });
};

module.exports = { setupSocketIO };