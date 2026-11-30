import React, { useState, useEffect } from 'react';
import { X, Send, AlertCircle, Check, X as XIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';

const SwapRequestModal = ({ isOpen, onClose, user }) => {
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    skillOffered: '',
    skillRequested: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  // Get current user's skills
  const currentUserSkills = currentUser?.skillsOffered?.map(skill => skill.name) || [];

  // Get target user's skills
  const targetUserSkills = user?.skillsOffered?.map(skill => skill.name) || [];

  useEffect(() => {
    if (isOpen && targetUserSkills.length > 0) {
      setFormData(prev => ({
        ...prev,
        skillRequested: targetUserSkills[0]
      }));
    }
    if (isOpen && currentUserSkills.length > 0) {
      setFormData(prev => ({
        ...prev,
        skillOffered: currentUserSkills[0]
      }));
    }
  }, [isOpen, currentUserSkills, targetUserSkills]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.skillOffered || !formData.skillRequested) {
      toast.error('Please select both skills');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/swaps', {
        receiverId: user._id,
        skillOffered: formData.skillOffered,
        skillRequested: formData.skillRequested,
        message: formData.message
      });

      toast.success('Swap request sent successfully!');
      onClose();
      
      // Reset form
      setFormData({
        skillOffered: currentUserSkills[0] || '',
        skillRequested: targetUserSkills[0] || '',
        message: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send swap request');
      console.error('Swap request error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Send Swap Request</h2>
              <p className="text-gray-600 text-sm">Propose a skill exchange with {user?.name}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg mb-6">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="font-bold text-primary-600">
                {user?.name?.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold">{user?.name}</h3>
              <p className="text-sm text-gray-600">{user?.bio?.slice(0, 50)}...</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Skill You're Offering */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skill You're Offering
              </label>
              <select
                value={formData.skillOffered}
                onChange={(e) => setFormData({ ...formData, skillOffered: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select a skill</option>
                {currentUserSkills.map((skill, index) => (
                  <option key={index} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                This should be a skill you have listed in your profile
              </p>
            </div>

            {/* Skill You Want to Learn */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skill You Want to Learn
              </label>
              <select
                value={formData.skillRequested}
                onChange={(e) => setFormData({ ...formData, skillRequested: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Select a skill</option>
                {targetUserSkills.map((skill, index) => (
                  <option key={index} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Skills that {user?.name} can teach
              </p>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="input-field h-32 resize-none"
                placeholder="Introduce yourself and propose how the swap could work..."
                maxLength={500}
              />
              <p className="text-xs text-gray-500 text-right mt-1">
                {formData.message.length}/500
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">How it works:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Both users need 1 credit to accept a swap</li>
                    <li>The receiver can accept or reject your request</li>
                    <li>If accepted, a private chat room will be created</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 btn-primary flex items-center justify-center"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SwapRequestModal;