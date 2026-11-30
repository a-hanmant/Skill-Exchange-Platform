const { getIo, getUserSocketId } = require('./socketServer');

class SocketService {
  // Send notification to a specific user
  static sendNotification(userId, notification) {
    const io = getIo();
    if (io) {
      io.to(`user_${userId}`).emit('notification', notification);
    }
  }

  // Send swap request notification
  static sendSwapRequest(receiverId, swapRequest) {
    const io = getIo();
    if (io) {
      io.to(`user_${receiverId}`).emit('newSwapRequest', swapRequest);
    }
  }

  // Notify about swap status update
  static notifySwapStatusUpdate(swapRequest, status) {
    const io = getIo();
    if (io) {
      // Notify both requester and receiver
      const participants = [swapRequest.requester._id || swapRequest.requester, swapRequest.receiver._id || swapRequest.receiver];
      
      participants.forEach(userId => {
        io.to(`user_${userId}`).emit('swapStatusUpdated', {
          swapId: swapRequest._id,
          status,
          swapRequest
        });
      });
    }
  }

  // Check if user is online
  static isUserOnline(userId) {
    return getUserSocketId(userId) !== null;
  }

  // Send message to chat room (alternative to socket.emit)
  static sendMessageToRoom(chatRoomId, event, data) {
    const io = getIo();
    if (io) {
      io.to(`chat_${chatRoomId}`).emit(event, data);
    }
  }
}

module.exports = SocketService;