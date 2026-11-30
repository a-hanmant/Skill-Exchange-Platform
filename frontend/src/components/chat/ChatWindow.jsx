import React, { useEffect, useRef } from 'react';
import { Send, Video, Phone, MoreVertical, Image as ImageIcon, Paperclip, Smile, Loader } from 'lucide-react';

const ChatWindow = ({
  activeChat,
  messages,
  messageInput,
  setMessageInput,
  sendMessage,
  getOtherUser,
  checkOnlineStatus,
  currentUser,
  sending = false
}) => {
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatMessageTime = (timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return '';
    }
  };

  const formatDate = (timestamp) => {
    try {
      const date = new Date(timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      }
    } catch (error) {
      return '';
    }
  };

  const otherUser = getOtherUser(activeChat);
  const isOnline = checkOnlineStatus(otherUser?._id || otherUser?.id);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Handle file upload logic here
      console.log('File selected:', file);
      // You would need to upload to a file storage service
    }
  };

  // Group messages by date
  const groupMessagesByDate = () => {
    const grouped = {};
    
    messages.forEach(message => {
      const date = formatDate(message.createdAt);
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(message);
    });
    
    return grouped;
  };

  const groupedMessages = groupMessagesByDate();

  return (
    <>
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
              {otherUser?.profileImage ? (
                <img
                  src={otherUser.profileImage}
                  alt={otherUser.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="font-bold text-primary-600">
                  {otherUser?.name?.charAt(0) || 'U'}
                </span>
              )}
            </div>
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
              isOnline ? 'bg-green-500' : 'bg-gray-400'
            }`}></div>
          </div>
          <div>
            <h3 className="font-semibold">{otherUser?.name || 'User'}</h3>
            <p className={`text-sm ${isOnline ? 'text-green-600' : 'text-gray-500'}`}>
              {isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Video Call"
          >
            <Video className="h-5 w-5 text-gray-600" />
          </button>
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Voice Call"
          >
            <Phone className="h-5 w-5 text-gray-600" />
          </button>
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="More options"
          >
            <MoreVertical className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        id="messages-container"
        className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50"
      >
        {Object.keys(groupedMessages).length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-center p-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No messages yet
              </h3>
              <p className="text-gray-600">
                Start the conversation by sending a message!
              </p>
            </div>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, dateMessages]) => (
            <div key={date}>
              {/* Date separator */}
              <div className="flex items-center justify-center my-4">
                <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                  {date}
                </div>
              </div>
              
              {/* Messages for this date */}
              {dateMessages.map((msg, index) => {
                const isMe = (msg.sender?._id || msg.sender?.id || msg.sender) === 
                            (currentUser?.id || currentUser?._id);
                const showAvatar = index === 0 || 
                  (dateMessages[index - 1] && 
                   ((dateMessages[index - 1].sender?._id || dateMessages[index - 1].sender?.id) !== 
                    (msg.sender?._id || msg.sender?.id)));

                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end mb-2`}
                  >
                    {!isMe && showAvatar && (
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-2 mb-1 flex-shrink-0">
                        {otherUser?.profileImage ? (
                          <img
                            src={otherUser.profileImage}
                            alt={otherUser.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-xs text-primary-600">
                            {otherUser?.name?.charAt(0) || 'U'}
                          </span>
                        )}
                      </div>
                    )}
                    
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                        isMe
                          ? 'bg-primary-600 text-white rounded-br-none'
                          : 'bg-white text-gray-900 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      <div className="flex items-center justify-end mt-1">
                        <p
                          className={`text-xs ${
                            isMe ? 'text-primary-200' : 'text-gray-500'
                          }`}
                        >
                          {formatMessageTime(msg.createdAt)}
                          {isMe && (
                            <span className="ml-1">
                              {msg.read ? '✓✓' : '✓'}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    
                    {isMe && showAvatar && (
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center ml-2 mb-1 flex-shrink-0">
                        {currentUser?.profileImage ? (
                          <img
                            src={currentUser.profileImage}
                            alt="You"
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-xs text-primary-600">
                            {currentUser?.name?.charAt(0) || 'Y'}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <form onSubmit={sendMessage} className="flex items-end space-x-2">
          <div className="flex-1 flex items-end space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Attach file"
              disabled={sending}
            >
              <Paperclip className="h-5 w-5 text-gray-600" />
            </button>
            
            <button
              type="button"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Add image"
              disabled={sending}
            >
              <ImageIcon className="h-5 w-5 text-gray-600" />
            </button>
            
            <div className="flex-1">
              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder="Type your message..."
                rows={1}
                className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                style={{ minHeight: '44px', maxHeight: '120px' }}
                disabled={sending}
              />
            </div>
            
            <button
              type="button"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Emoji"
              disabled={sending}
            >
              <Smile className="h-5 w-5 text-gray-600" />
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!messageInput.trim() || sending}
            className="p-3 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[44px]"
          >
            {sending ? (
              <Loader className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </form>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx"
        />
      </div>
    </>
  );
};

export default ChatWindow;