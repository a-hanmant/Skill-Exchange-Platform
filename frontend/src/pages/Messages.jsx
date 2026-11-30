import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Video, Phone, MoreVertical, Search, Users, Filter } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ChatWindow from '../components/chat/ChatWindow';
import ChatList from '../components/chat/ChatList';

const Messages = () => {
  const { chatId } = useParams();
  const { user: currentUser } = useAuth();
  const { socket, checkOnlineStatus, getUnreadCount, markAsRead, joinChat } = useSocket();
  const navigate = useNavigate();
  
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);

  // Fetch user's active chats (accepted swap requests)
  const fetchChats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/chats');
      
      if (response.data.success) {
        setChats(response.data.data);
        
        // If a chatId is in URL, set it as active
        if (chatId && !activeChat) {
          const chat = response.data.data.find(c => c.chatRoomId === chatId);
          if (chat) {
            setActiveChat(chat);
            markAsRead(chat.chatRoomId);
            joinChat(chat.chatRoomId);
            fetchMessages(chat.chatRoomId);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch chats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages for a specific chat
  const fetchMessages = async (chatRoomId) => {
    try {
      const response = await api.get(`/chats/${chatRoomId}`);
      if (response.data.success) {
        setMessages(response.data.data);
        
        // Mark messages as read via API
        try {
          await api.put(`/chats/${chatRoomId}/read`);
        } catch (error) {
          console.log('Error marking as read:', error);
        }
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChat || sending) return;

    const messageData = {
      content: messageInput.trim(),
      chatRoomId: activeChat.chatRoomId,
      receiverId: getOtherUserId(activeChat)
    };

    setSending(true);

    try {
      // Option 1: Send via REST API (fallback if socket not working)
      const response = await api.post('/chats/send', messageData);
      
      if (response.data.success) {
        const newMessage = response.data.data;
        
        // Add message to local state
        setMessages(prev => [...prev, newMessage]);
        setMessageInput('');
        
        // Update chat list with last message
        setChats(prev => prev.map(chat => {
          if (chat.chatRoomId === activeChat.chatRoomId) {
            return {
              ...chat,
              lastMessage: newMessage.content,
              lastMessageTime: newMessage.createdAt
            };
          }
          return chat;
        }));
      }
    } catch (error) {
      console.error('Failed to send message via API:', error);
      
      // Fallback: Emit via socket if API fails
      if (socket) {
        socket.emit('sendMessage', messageData);
        
        // Add message to local state immediately (optimistic update)
        const newMessage = {
          _id: Date.now().toString(),
          content: messageData.content,
          sender: currentUser,
          receiver: getOtherUser(activeChat),
          read: false,
          createdAt: new Date().toISOString()
        };

        setMessages(prev => [...prev, newMessage]);
        setMessageInput('');
      }
    } finally {
      setSending(false);
      
      // Scroll to bottom
      setTimeout(() => {
        const messagesContainer = document.getElementById('messages-container');
        if (messagesContainer) {
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
      }, 100);
    }
  };

  // Get other user from chat
  const getOtherUser = (chat) => {
    if (!chat || !chat.participants) return null;
    return chat.participants.find(p => {
      const userId = p._id || p.id;
      const currentUserId = currentUser?.id || currentUser?._id;
      return userId !== currentUserId;
    });
  };

  const getOtherUserId = (chat) => {
    const otherUser = getOtherUser(chat);
    return otherUser?._id || otherUser?.id;
  };

  const getOtherUserName = (chat) => {
    const otherUser = getOtherUser(chat);
    return otherUser?.name || otherUser?.username || 'User';
  };

  const getOtherUserImage = (chat) => {
    const otherUser = getOtherUser(chat);
    return otherUser?.profileImage || otherUser?.avatar;
  };

  // Handle incoming messages via socket
  useEffect(() => {
    if (socket) {
      const handleNewMessage = (data) => {
        const { chatRoomId, message } = data;
        
        console.log('New message via socket:', data);
        
        // If this message is for the active chat, add it
        if (activeChat && activeChat.chatRoomId === chatRoomId) {
          setMessages(prev => [...prev, message]);
          
          // Mark as read
          socket.emit('markAsRead', {
            chatRoomId,
            userId: currentUser.id || currentUser._id
          });
        }
        
        // Update chat list to show latest message
        setChats(prev => prev.map(chat => {
          if (chat.chatRoomId === chatRoomId) {
            return {
              ...chat,
              lastMessage: message.content,
              lastMessageTime: message.createdAt,
              unreadCount: chat.chatRoomId === activeChat?.chatRoomId ? 0 : (chat.unreadCount || 0) + 1
            };
          }
          return chat;
        }));
      };

      socket.on('newMessage', handleNewMessage);

      return () => {
        socket.off('newMessage', handleNewMessage);
      };
    }
  }, [socket, activeChat, currentUser]);

  // Fetch chats on mount
  useEffect(() => {
    fetchChats();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // When activeChat changes, join the chat room via socket
  useEffect(() => {
    if (activeChat && socket) {
      joinChat(activeChat.chatRoomId);
    }
  }, [activeChat, socket, joinChat]);

  // Handle chat selection
  const handleSelectChat = (chat) => {
    setActiveChat(chat);
    markAsRead(chat.chatRoomId);
    joinChat(chat.chatRoomId);
    fetchMessages(chat.chatRoomId);
    navigate(`/messages/${chat.chatRoomId}`);
  };

  // Filter chats based on search
  const filteredChats = chats.filter(chat => {
    const otherUser = getOtherUser(chat);
    const userName = getOtherUserName(chat);
    return userName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
            <p className="text-gray-600 mt-2">
              Chat with your skill swap partners
              {chats.length > 0 && ` • ${chats.length} active chats`}
            </p>
          </div>
          
          <button
            onClick={() => navigate('/swaps')}
            className="btn-secondary flex items-center"
          >
            <Users className="h-4 w-4 mr-2" />
            View Swaps
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row h-[calc(100vh-200px)] border border-gray-200 rounded-xl overflow-hidden">
        {/* Chat List Sidebar */}
        <div className="md:w-1/3 border-r border-gray-200 flex flex-col">
          {/* Search Bar */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No active chats
                </h3>
                <p className="text-gray-600 mb-6">
                  Start chatting by accepting a swap request
                </p>
                <Link to="/swaps" className="btn-primary">
                  Go to My Swaps
                </Link>
              </div>
            ) : (
              <ChatList
                chats={filteredChats}
                activeChat={activeChat}
                onSelectChat={handleSelectChat}
                getOtherUser={getOtherUser}
                checkOnlineStatus={checkOnlineStatus}
                getUnreadCount={getUnreadCount}
              />
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className="md:w-2/3 flex flex-col">
          {activeChat ? (
            <ChatWindow
              activeChat={activeChat}
              messages={messages}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              sendMessage={sendMessage}
              getOtherUser={getOtherUser}
              checkOnlineStatus={checkOnlineStatus}
              currentUser={currentUser}
              sending={sending}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8">
              <MessageSquare className="h-24 w-24 text-gray-300 mb-6" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Select a chat to start messaging
              </h3>
              <p className="text-gray-600 text-center max-w-md">
                Choose a conversation from the list to view messages and chat with your skill swap partner.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;