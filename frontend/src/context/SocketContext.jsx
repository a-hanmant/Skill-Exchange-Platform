import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import io from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);

  useEffect(() => {
    if (user && !socket) {
      // Use import.meta.env for Vite, not process.env
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const userId = user.id || user._id;
      
      console.log('Connecting to socket server:', API_URL);
      console.log('User ID:', userId);

      const newSocket = io(API_URL, {
        query: {
          userId: userId,
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
      });

      setSocket(newSocket);

      // Connection events
      newSocket.on('connect', () => {
        console.log('Socket connected successfully!');
        setIsConnected(true);
        setConnectionError(null);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnectionError(error.message);
        setIsConnected(false);
      });

      newSocket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        setIsConnected(false);
      });

      // Listen for online users
      newSocket.on('onlineUsers', (users) => {
        console.log('Online users updated:', users);
        setOnlineUsers(users);
      });

      // Listen for new messages
      newSocket.on('newMessage', (data) => {
        console.log('New message received:', data);
        const { chatRoomId, message, senderId } = data;
        
        // Update unread count
        setUnreadCounts(prev => ({
          ...prev,
          [chatRoomId]: (prev[chatRoomId] || 0) + 1
        }));

        // Play notification sound if not in this chat
        const currentPath = window.location.pathname;
        if (!currentPath.includes(`/messages/${chatRoomId}`)) {
          playNotificationSound();
          showNotification(data);
        }
      });

      // Listen for new message notifications
      newSocket.on('newMessageNotification', (data) => {
        console.log('New message notification:', data);
        // Handle notification bell updates
      });

      // Listen for swap request updates
      newSocket.on('newSwapRequest', (swapRequest) => {
        console.log('New swap request received:', swapRequest);
        // Handle swap request notifications
      });

      // Listen for swap status updates
      newSocket.on('swapStatusUpdated', (data) => {
        console.log('Swap status updated:', data);
        // Handle swap status updates
      });

      // Cleanup on unmount
      return () => {
        console.log('Cleaning up socket connection');
        newSocket.disconnect();
        setSocket(null);
        setIsConnected(false);
      };
    }

    // If user logs out, disconnect socket
    if (!user && socket) {
      console.log('User logged out, disconnecting socket');
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
    }
  }, [user]); // Only depend on user, not socket

  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification.mp3');
      audio.play().catch(e => console.log('Audio play failed:', e));
    } catch (error) {
      console.log('Notification sound error:', error);
    }
  };

  const showNotification = (data) => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('New Message', {
          body: `${data.senderName}: ${data.message.content.substring(0, 50)}...`,
          icon: '/favicon.ico',
          badge: '/favicon.ico'
        });
      } else if (Notification.permission === 'default') {
        // Request permission if not asked yet
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('New Message', {
              body: `${data.senderName}: ${data.message.content.substring(0, 50)}...`,
              icon: '/favicon.ico'
            });
          }
        });
      }
    }
  };

  const markAsRead = useCallback((chatRoomId) => {
    setUnreadCounts(prev => ({
      ...prev,
      [chatRoomId]: 0
    }));
    
    // Emit to server that messages are read
    if (socket && socket.connected) {
      socket.emit('markAsRead', { chatRoomId, userId: user?.id || user?._id });
    }
  }, [socket, user]);

  const getUnreadCount = useCallback((chatRoomId) => {
    return unreadCounts[chatRoomId] || 0;
  }, [unreadCounts]);

  const checkOnlineStatus = useCallback((userId) => {
    if (!userId) return false;
    return onlineUsers.some(user => user.userId === userId.toString());
  }, [onlineUsers]);

  const sendMessage = useCallback((data) => {
    if (socket && socket.connected) {
      socket.emit('sendMessage', data);
      return true;
    }
    console.error('Socket not connected, cannot send message');
    return false;
  }, [socket]);

  const joinChat = useCallback((chatRoomId) => {
    if (socket && socket.connected) {
      socket.emit('joinChat', chatRoomId);
      return true;
    }
    console.error('Socket not connected, cannot join chat');
    return false;
  }, [socket]);

  const value = {
    socket,
    isConnected,
    connectionError,
    onlineUsers,
    getUnreadCount,
    markAsRead,
    checkOnlineStatus,
    sendMessage,
    joinChat,
    // Add a function to manually reconnect if needed
    reconnect: () => {
      if (socket && !socket.connected) {
        socket.connect();
      }
    }
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};