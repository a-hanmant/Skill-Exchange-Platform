const SwapRequest = require('../models/SwapRequest');
const Message = require('../models/Message');
const SocketService = require('../socket/socketService');

// Get user's active chats
exports.getUserChats = async (req, res) => {
  try {
    const userId = req.userId;

    // Find all accepted swap requests where user is a participant
    const swapRequests = await SwapRequest.find({
      status: 'accepted',
      $or: [
        { requester: userId },
        { receiver: userId }
      ]
    })
      .populate('requester', 'name email profileImage rating')
      .populate('receiver', 'name email profileImage rating')
      .sort({ updatedAt: -1 });

    // Format chats
    const chats = await Promise.all(swapRequests.map(async (swap) => {
      // Get last message
      const lastMessage = await Message.findOne({
        roomId: swap.chatRoomId
      }).sort({ createdAt: -1 });

      // Get unread count
      const unreadCount = await Message.countDocuments({
        roomId: swap.chatRoomId,
        receiver: userId,
        read: false
      });

      // Check if other user is online
      const otherUser = swap.requester._id.toString() === userId ? swap.receiver : swap.requester;
      const isOnline = SocketService.isUserOnline(otherUser._id);

      return {
        chatRoomId: swap.chatRoomId,
        participants: [swap.requester, swap.receiver],
        lastMessage: lastMessage?.content || '',
        lastMessageTime: lastMessage?.createdAt || swap.updatedAt,
        unreadCount,
        isOnline,
        swapDetails: {
          skillOffered: swap.skillOffered,
          skillRequested: swap.skillRequested,
          status: swap.status
        }
      };
    }));

    res.json({
      success: true,
      data: chats
    });
  } catch (error) {
    console.error('Get user chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chats',
      error: error.message
    });
  }
};

// Get messages for a chat room
exports.getChatMessages = async (req, res) => {
  try {
    const { chatRoomId } = req.params;
    const userId = req.userId;

    // Verify user has access to this chat room
    const swapRequest = await SwapRequest.findOne({
      chatRoomId,
      status: 'accepted',
      $or: [
        { requester: userId },
        { receiver: userId }
      ]
    });

    if (!swapRequest) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat'
      });
    }

    const messages = await Message.find({ roomId: chatRoomId })
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      {
        roomId: chatRoomId,
        receiver: userId,
        read: false
      },
      {
        $set: { read: true }
      }
    );

    res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Get chat messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
      error: error.message
    });
  }
};

// Send message (REST API endpoint - alternative to socket)
exports.sendMessage = async (req, res) => {
  try {
    const { chatRoomId, content, receiverId } = req.body;
    const senderId = req.userId;

    // Verify chat room access
    const swapRequest = await SwapRequest.findOne({
      chatRoomId,
      status: 'accepted',
      $or: [
        { requester: senderId, receiver: receiverId },
        { requester: receiverId, receiver: senderId }
      ]
    });

    if (!swapRequest) {
      return res.status(403).json({
        success: false,
        message: 'Cannot send message in this chat'
      });
    }

    // Create message
    const message = new Message({
      roomId: chatRoomId,
      sender: senderId,
      receiver: receiverId,
      content
    });

    await message.save();

    // Populate sender details
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name profileImage')
      .populate('receiver', 'name profileImage');

    // Emit via socket if user is online
    SocketService.sendMessageToRoom(chatRoomId, 'newMessage', {
      chatRoomId,
      message: populatedMessage,
      senderId,
      senderName: populatedMessage.sender.name
    });

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: populatedMessage
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message
    });
  }
};

// Mark messages as read
exports.markAsRead = async (req, res) => {
  try {
    const { chatRoomId } = req.params;
    const userId = req.userId;

    await Message.updateMany(
      {
        roomId: chatRoomId,
        receiver: userId,
        read: false
      },
      {
        $set: { read: true }
      }
    );

    // Notify other user via socket
    SocketService.sendMessageToRoom(chatRoomId, 'messagesRead', {
      chatRoomId,
      userId
    });

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read',
      error: error.message
    });
  }
};