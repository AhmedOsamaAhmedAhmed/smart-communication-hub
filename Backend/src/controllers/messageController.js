const prisma = require('../config/database');

/**
 *  @method  POST
 *  @route   /api/messages/send
 *  @desc    Send a new message to another user (creates conversation if needed)
 *  @access  Private
 */
const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body; 
    const senderId = req.user.id; // ✅ Authenticated user ID
    
    // Validation
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content is required' });
    }
    
    if (!receiverId) {
      return res.status(400).json({ error: 'Receiver ID is required' });
    }
    
    const receiverIdNum = parseInt(receiverId);
    
    // Check receiver existence
    const receiver = await prisma.user.findUnique({
      where: { id: receiverIdNum }
    });
    
    if (!receiver) {
      return res.status(404).json({ error: 'Receiver not found' });
    }
    
    // Create consistent conversation ID
    const conversationId = [senderId, receiverIdNum].sort().join('-');
    
  
    
    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        senderId,
        receiverId: receiverIdNum,
        conversationId
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      }
    });
    
   
    
    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${receiverIdNum}`).emit('newMessage', message);
      io.to(`user-${senderId}`).emit('newMessage', message);
    }
    
    res.status(201).json(message);
  } catch (error) {
   
    res.status(500).json({ 
      error: 'Failed to send message',
      details: error.message 
    });
  }
};


/**
 *  @method  GET
 *  @route   /api/messages/:otherUserId
 *  @desc    Fetch all messages between the authenticated user and another user
 *  @access  Private
 */
const getMessages = async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user.id;
    const otherUserIdNum = parseInt(otherUserId);
    
    const otherUser = await prisma.user.findUnique({
      where: { id: otherUserIdNum }
    });
    
    if (!otherUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const conversationId = [userId, otherUserIdNum].sort().join('-');
    
    
    
    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      },
      orderBy: { timestamp: 'asc' }
    });
    
 
    
    res.json(messages);
  } catch (error) {
    console.error('❌ Get messages error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch messages',
      details: error.message 
    });
  }
};


/**
 *  @method  GET
 *  @route   /api/messages/conversations
 *  @desc    Get all active conversations for the authenticated user (with last message)
 *  @access  Private
 */
const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    
    
    
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId }, 
          { receiverId: userId }
        ]
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        receiver: { select: { id: true, name: true, email: true } }
      },
      orderBy: { timestamp: 'desc' }
    });
    
    const conversationsMap = new Map();
    
    messages.forEach(msg => {
      if (!conversationsMap.has(msg.conversationId)) {
        const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
        
        conversationsMap.set(msg.conversationId, {
          conversationId: msg.conversationId,
          lastMessage: msg,
          otherUser,
          unreadCount: 0
        });
      }
    });
    
    const conversations = Array.from(conversationsMap.values());
    
    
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