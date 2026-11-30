const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const auth = require('../middleware/auth');

// Get user's chats
router.get('/', auth, chatController.getUserChats);

// Get chat messages
router.get('/:chatRoomId', auth, chatController.getChatMessages);

// Send message
router.post('/send', auth, chatController.sendMessage);

// Mark messages as read
router.put('/:chatRoomId/read', auth, chatController.markAsRead);

module.exports = router;