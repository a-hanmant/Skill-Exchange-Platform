import React from 'react';
import { Clock } from 'lucide-react';

const ChatList = ({ 
  chats, 
  activeChat, 
  onSelectChat, 
  getOtherUser, 
  checkOnlineStatus,
  getUnreadCount 
}) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now - date;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } else if (diffDays === 1) {
        return 'Yesterday';
      } else if (diffDays < 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
      } else {
        return date.toLocaleDateString();
      }
    } catch (error) {
      return '';
    }
  };

  return (
    <>
      {chats.map((chat) => {
        const otherUser = getOtherUser(chat);
        const isOnline = checkOnlineStatus(otherUser?._id || otherUser?.id);
        const unreadCount = getUnreadCount(chat.chatRoomId);
        const isActive = activeChat?.chatRoomId === chat.chatRoomId;

        return (
          <div
            key={chat.chatRoomId}
            className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
              isActive ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''
            }`}
            onClick={() => onSelectChat(chat)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    {otherUser?.profileImage ? (
                      <img
                        src={otherUser.profileImage}
                        alt={otherUser.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="font-bold text-lg text-primary-600">
                        {otherUser?.name?.charAt(0) || 'U'}
                      </span>
                    )}
                  </div>
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {otherUser?.name || 'User'}
                    </h3>
                    <span className="text-xs text-gray-500 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatTime(chat.lastMessageTime || chat.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {chat.lastMessage || 'Start a conversation...'}
                  </p>
                </div>
              </div>
              
              {unreadCount > 0 && (
                <span className="ml-3 px-2 py-1 bg-primary-600 text-white text-xs rounded-full min-w-[24px] text-center">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default ChatList;