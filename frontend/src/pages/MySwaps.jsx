import React, { useState, useEffect } from 'react';
import { Calendar, Clock, CheckCircle, XCircle, Loader, User, MessageSquare, Bell } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const MySwaps = () => {
  const { user: currentUser } = useAuth();
  const [swapRequests, setSwapRequests] = useState({
    sent: [],
    received: [],
    all: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [notifications, setNotifications] = useState([]);

  const fetchSwapRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/swaps/my-requests');
      
      if (response.data.success) {
        setSwapRequests(response.data.data);
        
        // Check for new notifications
        const pendingReceived = response.data.data.received?.filter(
          req => req.status === 'pending'
        ) || [];
        
        if (pendingReceived.length > 0) {
          setNotifications(pendingReceived);
        }
      }
    } catch (error) {
      console.error('Failed to fetch swap requests:', error);
      toast.error('Failed to load swap requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSwapRequests();
    
    // Refresh every 30 seconds for new requests
    const interval = setInterval(fetchSwapRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = async (requestId, status) => {
    try {
      const response = await api.put(`/swaps/${requestId}/status`, { status });
      
      if (response.data.success) {
        toast.success(`Swap request ${status}`);
        
        // Update credits in local storage if accepted
        if (status === 'accepted' && currentUser) {
          const updatedUser = { ...currentUser, credits: (currentUser.credits || 0) - 1 };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
        
        fetchSwapRequests(); // Refresh data
        
        // Remove notification if accepted/rejected
        setNotifications(prev => prev.filter(notif => notif._id !== requestId));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'accepted': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'completed': return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'cancelled': return <XCircle className="h-5 w-5 text-gray-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDisplayData = () => {
    switch(activeTab) {
      case 'sent': return swapRequests.sent || [];
      case 'received': return swapRequests.received || [];
      default: return swapRequests.all || [];
    }
  };

  const displayData = getDisplayData();

  // Function to check if current user is the receiver - FIXED
  const isReceiver = (swap) => {
    // Check multiple possible ID formats
    const currentUserId = currentUser?.id || currentUser?._id || currentUser?.userId;
    const receiverId = swap.receiver?._id || swap.receiver?.id || swap.receiverId;
    
    return receiverId && currentUserId && receiverId.toString() === currentUserId.toString();
  };

  // Function to check if current user is the requester - FIXED
  const isRequester = (swap) => {
    // Check multiple possible ID formats
    const currentUserId = currentUser?.id || currentUser?._id || currentUser?.userId;
    const requesterId = swap.requester?._id || swap.requester?.id || swap.requesterId;
    
    return requesterId && currentUserId && requesterId.toString() === currentUserId.toString();
  };

  const getOtherUserName = (swap) => {
    if (isRequester(swap)) {
      return swap.receiver?.name || swap.receiver?.username || swap.receiverName || 'User';
    } else {
      return swap.requester?.name || swap.requester?.username || swap.requesterName || 'User';
    }
  };

  const getOtherUserImage = (swap) => {
    if (isRequester(swap)) {
      return swap.receiver?.profileImage || swap.receiver?.avatar || swap.receiverImage;
    } else {
      return swap.requester?.profileImage || swap.requester?.avatar || swap.requesterImage;
    }
  };

  const getOtherUserInitial = (swap) => {
    const name = getOtherUserName(swap);
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Add this function to get the correct swap ID
  const getSwapId = (swap) => {
    return swap._id || swap.id || swap.swapId;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Skill Swaps</h1>
            <p className="text-gray-600 mt-2">Manage your skill exchange sessions</p>
          </div>
          
          {/* Notifications Badge */}
          {notifications.length > 0 && (
            <button
              onClick={clearNotifications}
              className="relative p-2 hover:bg-gray-100 rounded-lg"
              title={`${notifications.length} new swap requests`}
            >
              <Bell className="h-6 w-6 text-primary-600" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {notifications.length}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {(swapRequests.all || []).filter(req => req.status === 'accepted').length}
              </p>
              <p className="text-gray-600">Active Swaps</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {(swapRequests.all || []).reduce((total, req) => total + (req.sessions?.length || 0), 0)}
              </p>
              <p className="text-gray-600">Total Sessions</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {(swapRequests.received || []).filter(req => req.status === 'pending').length}
              </p>
              <p className="text-gray-600">Pending Requests</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <User className="h-8 w-8 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {currentUser?.credits || 0}
              </p>
              <p className="text-gray-600">Your Credits</p>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Alert */}
      {notifications.length > 0 && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Bell className="h-5 w-5 text-blue-600 mr-2" />
              <p className="text-blue-800">
                You have {notifications.length} new swap request{notifications.length !== 1 ? 's' : ''}!
                Switch to <span className="font-semibold">"Received"</span> tab to view them.
              </p>
            </div>
            <button
              onClick={clearNotifications}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'all', label: 'All Swaps', count: (swapRequests.all || []).length },
            { key: 'sent', label: 'Sent', count: (swapRequests.sent || []).length },
            { key: 'received', label: 'Received', count: (swapRequests.received || []).length }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === tab.key
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                activeTab === tab.key 
                  ? 'bg-primary-100 text-primary-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {tab.count}
              </span>
              
              {/* Notification dot for Received tab */}
              {tab.key === 'received' && (swapRequests.received || []).filter(r => r.status === 'pending').length > 0 && (
                <span className="ml-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader className="h-12 w-12 text-primary-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {displayData.length === 0 ? (
            <div className="text-center py-12">
              <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {activeTab === 'all' ? 'No swap requests yet' :
                 activeTab === 'sent' ? 'No sent requests' :
                 'No received requests'}
              </h3>
              <p className="text-gray-600">
                {activeTab === 'sent' 
                  ? 'Start by sending a swap request to someone'
                  : activeTab === 'received'
                  ? 'You\'ll see requests here when others send you swap requests'
                  : 'Start swapping skills by sending or receiving requests'}
              </p>
            </div>
          ) : (
            displayData.map((swap) => {
              const swapId = getSwapId(swap);
              const isUserReceiver = isReceiver(swap);
              const isUserRequester = isRequester(swap);
              
              return (
                <div key={swapId} className="card hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4 mb-4">
                        {/* User Avatar */}
                        <div className="relative">
                          <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                            {getOtherUserImage(swap) ? (
                              <img 
                                src={getOtherUserImage(swap)} 
                                alt={getOtherUserName(swap)}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <span className="font-bold text-2xl text-primary-600">
                                {getOtherUserInitial(swap)}
                              </span>
                            )}
                          </div>
                          
                          {/* Role indicator */}
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center">
                            {isUserRequester ? (
                              <span className="text-xs font-bold text-gray-700" title="You sent this request">→</span>
                            ) : (
                              <span className="text-xs font-bold text-gray-700" title="You received this request">←</span>
                            )}
                          </div>
                        </div>
                        
                        {/* Swap Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-bold text-lg">
                              {getOtherUserName(swap)}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(swap.status)}`}>
                              {swap.status?.charAt(0).toUpperCase() + swap.status?.slice(1) || 'Unknown'}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                            <div className="bg-primary-50 rounded-lg p-3">
                              <p className="text-xs text-gray-600 mb-1">
                                {isUserRequester ? 'You Offer' : 'They Offer'}
                              </p>
                              <p className="font-semibold text-primary-700">{swap.skillOffered || 'N/A'}</p>
                            </div>
                            <div className="bg-secondary-50 rounded-lg p-3">
                              <p className="text-xs text-gray-600 mb-1">
                                {isUserRequester ? 'You Learn' : 'They Learn'}
                              </p>
                              <p className="font-semibold text-secondary-700">{swap.skillRequested || 'N/A'}</p>
                            </div>
                          </div>
                          
                          {swap.message && (
                            <div className="bg-gray-50 rounded-lg p-3">
                              <p className="text-sm text-gray-700">
                                <MessageSquare className="h-3 w-3 inline mr-1 mb-1" />
                                <span className="font-medium">Message: </span>
                                {swap.message}
                              </p>
                            </div>
                          )}
                          
                          {/* Sessions */}
                          {swap.sessions && swap.sessions.length > 0 && (
                            <div className="mt-4">
                              <h4 className="font-semibold text-sm text-gray-700 mb-2">Scheduled Sessions:</h4>
                              <div className="flex flex-wrap gap-2">
                                {swap.sessions.map((session, idx) => (
                                  <div
                                    key={idx}
                                    className={`px-3 py-1 rounded-full text-sm ${
                                      session.completed
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                    }`}
                                  >
                                    {session.date ? new Date(session.date).toLocaleDateString() : 'Date TBD'} 
                                    {session.completed ? ' ✓' : ' ⏰'}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status and Actions */}
                    <div className="mt-4 md:mt-0 md:ml-6 flex flex-col items-end space-y-3 min-w-[200px]">
                      {/* Status Badge */}
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(swap.status)}
                        <span className="text-sm font-medium text-gray-700">
                          {swap.status?.charAt(0).toUpperCase() + swap.status?.slice(1) || 'Unknown'}
                        </span>
                      </div>
                      
                      {/* Action Buttons - DEBUGGING: Add console logs */}
                      <div className="flex flex-wrap gap-2">
                        {/* RECEIVER can accept/decline pending requests */}
                        {isUserReceiver && swap.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleStatusUpdate(swapId, 'accepted')}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium flex items-center"
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Accept
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(swapId, 'rejected')}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium flex items-center"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Decline
                            </button>
                          </>
                        )}
                        
                        {/* REQUESTER can cancel pending requests */}
                        {isUserRequester && swap.status === 'pending' && (
                          <button 
                            onClick={() => handleStatusUpdate(swapId, 'cancelled')}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm font-medium flex items-center"
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Cancel Request
                          </button>
                        )}
                        
                        {/* Both parties can view chat if accepted */}
                        {swap.status === 'accepted' && (
                          <button className="px-4 py-2 btn-primary text-sm font-medium flex items-center">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Open Chat
                          </button>
                        )}
                        
                        {/* Completed swaps show rating */}
                        {swap.status === 'completed' && swap.rating && (
                          <div className="flex items-center space-x-1 px-3 py-2 bg-yellow-50 rounded-lg">
                            <span className="text-yellow-500">⭐</span>
                            <span className="font-medium">{swap.rating}/5</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Timestamp */}
                      <p className="text-xs text-gray-500 text-right">
                        {swap.createdAt 
                          ? `${new Date(swap.createdAt).toLocaleDateString()} at ${new Date(swap.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Date unknown'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default MySwaps;