const prisma = require('../config/database');

const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body; 
    const senderId = req.user.id; // ✅ ADD THIS LINE - Get senderId from authenticated user
    
    // Validation
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }
    
    if (!receiverId) {
      return res.status(400).json({ error: 'Receiver ID is required' });
    }
    
    // Convert receiverId to number if it's a string
    const receiverIdNum = parseInt(receiverId);
    
    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverIdNum }
    });
    
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' });
    }
    
    // Create conversation ID (sorted to ensure consistency)
    const conversationId = [senderId, receiverIdNum].sort().join('-');
    
    console.log('📤 Sending message:', {
      senderId,
      receiverId: receiverIdNum,
      conversationId,
      contentLength: content.length
    });
    
    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        senderId, // Now this will work
        receiverId: receiverIdNum,
        conversationId
      },
      include: {
        sender: { 
          select: { 
            id: true, 
            name: true, 
            email: true 
          } 
        },
        receiver: { 
          select: { 
            id: true, 
            name: true, 
            email: true 
          } 
        }
      }
    });
    
    console.log('✅ Message sent:', message.id);
    
    // Emit socket event for real-time messaging
    const io = req.app.get('io');
    if (io) {
      // Send to receiver
      io.to(`user-${receiverIdNum}`).emit('newMessage', message);
      // Send to sender (for other tabs/devices)
      io.to(`user-${senderId}`).emit('newMessage', message);
    }
    
    res.status(201).json(message);
  } catch (error) {
    console.error('❌ Send message error:', error);
    res.status(500).json({ 
      error: 'Failed to send message',
      details: error.message 
    });
  }
};

const getMessages = async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.id;
    
    // Convert to number
    const otherUserIdNum = parseInt(otherUserId);
    
    // Validate other user exists
    const otherUser = await prisma.user.findUnique({
      where: { id: otherUserIdNum }
    });
    
    if (!otherUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const conversationId = [userId, otherUserIdNum].sort().join('-');
    
    console.log('📥 Fetching messages for conversation:', conversationId);
    
    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { 
          select: { 
            id: true, 
            name: true,
            email: true 
          } 
        },
        receiver: { 
          select: { 
            id: true, 
            name: true,
            email: true 
          } 
        }
      },
      orderBy: { timestamp: 'asc' }
    });
    
    console.log(`✅ Found ${messages.length} messages`);
    
    res.json(messages);
  } catch (error) {
    console.error('❌ Get messages error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch messages',
      details: error.message 
    });
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    
    console.log('📋 Fetching conversations for user:', userId);
    
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId }, 
          { receiverId: userId }
        ]
      },
      include: {
        sender: { 
          select: { 
            id: true, 
            name: true,
            email: true 
          } 
        },
        receiver: { 
          select: { 
            id: true, 
            name: true,
            email: true 
          } 
        }
      },
      orderBy: { timestamp: 'desc' }
    });
    
    // Group by conversation and get latest message
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      if (!conversationsMap.has(msg.conversationId)) {
        // Determine the other user
        const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
        
        conversationsMap.set(msg.conversationId, {
          conversationId: msg.conversationId,
          lastMessage: msg,
          otherUser,
          unreadCount: 0 // You can implement unread count logic here
        });
      }
    });
    
    const conversations = Array.from(conversationsMap.values());
    console.log(`✅ Found ${conversations.length} conversations`);
    
    res.json(conversations);
  } catch (error) {
    console.error('❌ Get conversations error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch conversations',
      details: error.message 
    });
  }
};

module.exports = { 
  sendMessage, 
  getMessages, 
  getConversations 
};