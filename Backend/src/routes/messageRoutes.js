const express = require('express');
const { sendMessage, getMessages, getConversations } = require('../controllers/messageController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

router.use(authenticate); // Protect all message routes

router.post('/send', sendMessage);
router.get('/conversations', getConversations);
router.get('/:otherUserId', getMessages);

module.exports = router;