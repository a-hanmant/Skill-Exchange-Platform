import React, { useState } from 'react';
import { User, Mail, Briefcase, Star, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    skillsOffered: user?.skillsOffered || [],
    skillsNeeded: user?.skillsNeeded || []
  });
  const [newSkill, setNewSkill] = useState('');
  const [newNeed, setNewNeed] = useState('');

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skillsOffered.some(s => s.name === newSkill.trim())) {
      setFormData({
        ...formData,
        skillsOffered: [...formData.skillsOffered, { name: newSkill.trim(), level: 'Intermediate' }]
      });
      setNewSkill('');
    }
  };

  const removeSkill = (skillName) => {
    setFormData({
      ...formData,
      skillsOffered: formData.skillsOffered.filter(s => s.name !== skillName)
    });
  };

  const addNeed = () => {
    if (newNeed.trim() && !formData.skillsNeeded.some(s => s.name === newNeed.trim())) {
      setFormData({
        ...formData,
        skillsNeeded: [...formData.skillsNeeded, { name: newNeed.trim(), priority: 'Medium' }]
      });
      setNewNeed('');
    }
  };

  const removeNeed = (needName) => {
    setFormData({
      ...formData,
      skillsNeeded: formData.skillsNeeded.filter(s => s.name !== needName)
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your profile and skills</p>
        </div>
        {isEditing ? (
          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="btn-primary flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="btn-primary flex items-center"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Profile
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="md:col-span-1">
          <div className="card">
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <User className="h-16 w-16 text-primary-600" />
              </div>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-2xl font-bold text-center bg-transparent border-b border-gray-300 focus:border-primary-500 outline-none mb-4"
                />
              ) : (
                <h2 className="text-2xl font-bold mb-4">{user?.name}</h2>
              )}
              
              <div className="flex items-center space-x-2 text-gray-600 mb-6">
                <Mail className="h-5 w-5" />
                <span>{user?.email}</span>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold">{user?.totalSessions || 0}</p>
                  <p className="text-sm text-gray-600">Sessions</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{user?.rating?.toFixed(1) || 'New'}</p>
                  <p className="text-sm text-gray-600">Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{user?.credits || 10}</p>
                  <p className="text-sm text-gray-600">Credits</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Skills & Bio */}
        <div className="md:col-span-2 space-y-6">
          {/* Bio */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <User className="h-5 w-5 mr-2" />
              About Me
            </h3>
            {isEditing ? (
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="input-field h-32"
                placeholder="Tell others about yourself..."
              />
            ) : (
              <p className="text-gray-700">
                {user?.bio || 'No bio provided yet.'}
              </p>
            )}
          </div>

          {/* Skills Offered */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Briefcase className="h-5 w-5 mr-2" />
              Skills I Can Teach
            </h3>
            {isEditing ? (
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    className="input-field flex-1"
                    placeholder="Add a skill (e.g., React.js)"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="btn-primary"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.skillsOffered.map((skill, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full bg-primary-100 text-primary-800"
                    >
                      {skill.name}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill.name)}
                        className="ml-2 text-primary-600 hover:text-primary-800"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user?.skillsOffered?.length > 0 ? (
                  user.skillsOffered.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full"
                    >
                      {skill.name}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500">No skills added yet.</p>
                )}
              </div>
            )}
          </div>

          {/* Skills Needed */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Star className="h-5 w-5 mr-2" />
              Skills I Want to Learn
            </h3>
            {isEditing ? (
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newNeed}
                    onChange={(e) => setNewNeed(e.target.value)}
                    className="input-field flex-1"
                    placeholder="Add a skill to learn (e.g., Spanish)"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addNeed())}
                  />
                  <button
                    type="button"
                    onClick={addNeed}
                    className="btn-primary"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.skillsNeeded.map((need, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-100 text-secondary-800"
                    >
                      {need.name}
                      <button
                        type="button"
                        onClick={() => removeNeed(need.name)}
                        className="ml-2 text-secondary-600 hover:text-secondary-800"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {user?.skillsNeeded?.length > 0 ? (
                  user.skillsNeeded.map((need, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-secondary-100 text-secondary-800 rounded-full"
                    >
                      {need.name}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500">No learning goals added yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;