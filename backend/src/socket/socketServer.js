const socketIo = require('socket.io');
const SwapRequest = require('../models/SwapRequest');
const Message = require('../models/Message');

let io;
const onlineUsers = new Map();

const initSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Join user to their personal room
    const userId = socket.handshake.query.userId;
    if (userId) {
      socket.join(`user_${userId}`);
      socket.userId = userId;
      
      // Add user to online users
      onlineUsers.set(userId, {
        socketId: socket.id,
        userId,
        connectedAt: new Date()
      });
      
      // Broadcast updated online users list
      io.emit('onlineUsers', Array.from(onlineUsers.values()));
    }

    // Handle joining a chat room
    socket.on('joinChat', (chatRoomId) => {
      socket.join(`chat_${chatRoomId}`);
      console.log(`User ${userId} joined chat: ${chatRoomId}`);
    });

    // Handle sending a message
    socket.on('sendMessage', async (data) => {
      const { chatRoomId, content, receiverId } = data;
      const senderId = socket.userId;
      
      try {
        // Check if user can send message in this chat
        const swapRequest = await SwapRequest.findOne({
          chatRoomId,
          status: 'accepted',
          $or: [
            { requester: senderId, receiver: receiverId },
            { requester: receiverId, receiver: senderId }
          ]
        });

        if (!swapRequest) {
          socket.emit('messageError', { error: 'Cannot send message in this chat' });
          return;
        }

        // Save message to database
        const message = new Message({
          roomId: chatRoomId,
          sender: senderId,
          receiver: receiverId,
          content
        });
        await message.save();

        // Populate message with sender info
        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name profileImage')
          .populate('receiver', 'name profileImage');

        // Emit to chat room
        io.to(`chat_${chatRoomId}`).emit('newMessage', {
          chatRoomId,
          message: populatedMessage,
          senderId,
          senderName: populatedMessage.sender.name
        });

        // Emit to receiver's personal room for notifications
        io.to(`user_${receiverId}`).emit('newMessageNotification', {
          chatRoomId,
          message: populatedMessage,
          senderId,
          senderName: populatedMessage.sender.name
        });

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('messageError', { error: 'Failed to send message' });
      }
    });

    // Handle marking messages as read
    socket.on('markAsRead', async (data) => {
      const { chatRoomId, userId } = data;
      
      try {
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

        // Notify other user in the chat
        io.to(`chat_${chatRoomId}`).emit('messagesRead', {
          chatRoomId,
          userId
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { chatRoomId, isTyping } = data;
      socket.to(`chat_${chatRoomId}`).emit('userTyping', {
        chatRoomId,
        userId: socket.userId,
        isTyping
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      
      // Remove user from online users
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('onlineUsers', Array.from(onlineUsers.values()));
      }
    });
  });

  return io;
};

const getOnlineUsers = () => {
  return Array.from(onlineUsers.values());
};

const getUserSocketId = (userId) => {
  const user = onlineUsers.get(userId);
  return user ? user.socketId : null;
};

module.exports = {
  initSocket,
  getOnlineUsers,
  getUserSocketId,
  getIo: () => io
};