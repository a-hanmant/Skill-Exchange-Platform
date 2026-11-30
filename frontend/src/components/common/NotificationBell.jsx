import React, { useState, useEffect } from 'react';
import { Bell, Check, X } from 'lucide-react';
import api from '../../utils/api';
import { toast } from 'react-hot-toast';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/swaps/my-requests');
      if (response.data.success) {
        const pendingRequests = response.data.data.received.filter(
          req => req.status === 'pending'
        );
        setNotifications(pendingRequests);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Check for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAccept = async (requestId) => {
    try {
      setLoading(true);
      const response = await api.put(`/swaps/${requestId}/status`, { status: 'accepted' });
      
      if (response.data.success) {
        toast.success('Swap request accepted!');
        setNotifications(prev => prev.filter(n => n._id !== requestId));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept request');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (requestId) => {
    try {
      setLoading(true);
      const response = await api.put(`/swaps/${requestId}/status`, { status: 'rejected' });
      
      if (response.data.success) {
        toast.success('Swap request rejected');
        setNotifications(prev => prev.filter(n => n._id !== requestId));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject request');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setNotifications([]);
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 hover:bg-gray-100 rounded-full"
      >
        <Bell className="h-6 w-6 text-gray-700" />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No new notifications</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div key={notification._id} className="p-4 border-b border-gray-100 hover:bg-gray-50">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-primary-600">
                        {notification.requester?.name?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">
                        {notification.requester?.name || 'Someone'} wants to swap skills
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Offer:</span> {notification.skillOffered} 
                        <span className="mx-2">↔</span>
                        <span className="font-medium">Learn:</span> {notification.skillRequested}
                      </p>
                      {notification.message && (
                        <p className="text-sm text-gray-500 mt-1 truncate">
                          "{notification.message}"
                        </p>
                      )}
                      
                      <div className="flex space-x-2 mt-3">
                        <button
                          onClick={() => handleAccept(notification._id)}
                          disabled={loading}
                          className="flex-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 flex items-center justify-center"
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleReject(notification._id)}
                          disabled={loading}
                          className="flex-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 flex items-center justify-center"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Decline
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-200">
            <a
              href="/swaps"
              className="block text-center text-primary-600 hover:text-primary-800 font-medium text-sm"
            >
              View all in My Swaps
            </a>
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {showDropdown && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
};

export default NotificationBell;