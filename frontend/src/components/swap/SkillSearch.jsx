import React, { useState, useEffect } from 'react';
import { Search, Filter, User, Star, Clock, AlertCircle } from 'lucide-react';
import api from '../../utils/api';
import LoadingSpinner from '../common/LoadingSpinner';
import { toast } from 'react-hot-toast';
import SwapRequestModal from './SwapRequestModal';

const SkillSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [filters, setFilters] = useState({
    skillLevel: 'all',
    minRating: 0
  });

  const searchUsers = async () => {
    if (!searchTerm.trim()) {
      setUsers([]);
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      console.log('Searching for:', searchTerm);
      const response = await api.get('/users/search', {
        params: { 
          skill: searchTerm,
          name: filters.name || '',
          page: 1,
          limit: 20
        }
      });
      
      console.log('Search response:', response.data);
      
      if (response.data.success) {
        setUsers(response.data.users);
        
        if (response.data.users.length === 0) {
          setError('No users found with matching skills. Try a different search term.');
        }
      } else {
        setError(response.data.message || 'Search failed');
        toast.error(response.data.message || 'Search failed');
      }
    } catch (error) {
      console.error('Search API error:', error);
      console.error('Error response:', error.response?.data);
      
      if (error.response?.status === 401) {
        setError('Please login to search for users');
        toast.error('Session expired. Please login again.');
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
        toast.error(error.response.data.message);
      } else {
        setError('Failed to search. Please try again.');
        toast.error('Failed to search. Please try again.');
      }
      
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchTerm.trim().length >= 2) {
      const timer = setTimeout(() => {
        searchUsers();
      }, 800);
      
      return () => clearTimeout(timer);
    } else if (searchTerm.trim().length === 0) {
      setUsers([]);
      setError('');
    }
  }, [searchTerm, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleRequestSwap = (user) => {
    setSelectedUser(user);
    setShowSwapModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Swap Request Modal */}
      {selectedUser && (
        <SwapRequestModal
          isOpen={showSwapModal}
          onClose={() => {
            setShowSwapModal(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
        />
      )}

      {/* Search Bar */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
              placeholder="Search for skills (e.g., React, Spanish, Cooking)"
              onKeyPress={(e) => e.key === 'Enter' && searchUsers()}
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="h-5 w-5 mr-2" />
            Filters
          </button>
          <button 
            onClick={searchUsers}
            className="btn-primary flex items-center justify-center"
          >
            <Search className="h-5 w-5 mr-2" />
            Search
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h3 className="font-semibold mb-3">Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Rating
                </label>
                <select
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  className="input-field"
                >
                  <option value="0">Any Rating</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Skill Level
                </label>
                <select
                  value={filters.skillLevel}
                  onChange={(e) => handleFilterChange('skillLevel', e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
            <p className="text-yellow-800">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Searching users...</p>
        </div>
      ) : (
        <>
          {/* Results Count */}
          {searchTerm && users.length > 0 && (
            <div className="mb-4">
              <p className="text-gray-600">
                Found {users.length} user{users.length !== 1 ? 's' : ''} matching "{searchTerm}"
              </p>
            </div>
          )}

          {/* Users Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <div key={user._id} className="card hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    {user.profileImage ? (
                      <img 
                        src={user.profileImage} 
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-primary-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate">{user.name}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 mr-1" />
                        <span className="text-sm">
                          {user.rating > 0 ? user.rating.toFixed(1) : 'New'}
                        </span>
                      </div>
                      <span className="text-gray-400">•</span>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-sm">{user.totalSessions || 0} sessions</span>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                      {user.bio || 'No bio provided yet.'}
                    </p>
                    
                    {/* Skills Offered */}
                    <div className="mt-4">
                      <h4 className="font-semibold text-sm text-gray-700 mb-2">Skills Offered:</h4>
                      <div className="flex flex-wrap gap-2">
                        {user.skillsOffered?.slice(0, 3).map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded"
                          >
                            {skill.name}
                            {skill.level && (
                              <span className="ml-1 text-xs opacity-75">({skill.level})</span>
                            )}
                          </span>
                        ))}
                        {user.skillsOffered?.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            +{user.skillsOffered.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Skills Needed */}
                    {user.skillsNeeded?.length > 0 && (
                      <div className="mt-2">
                        <h4 className="font-semibold text-sm text-gray-700 mb-2">Wants to Learn:</h4>
                        <div className="flex flex-wrap gap-2">
                          {user.skillsNeeded.slice(0, 2).map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-secondary-100 text-secondary-700 text-xs rounded"
                            >
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Credits and Action Button */}
                    <div className="mt-4 flex justify-between items-center">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">{user.credits || 10} credits</span>
                      </div>
                      <button 
                        onClick={() => handleRequestSwap(user)}
                        className="btn-primary text-sm px-4 py-2 hover:bg-primary-700"
                      >
                        Request Swap
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* No Results */}
      {!loading && users.length === 0 && searchTerm && !error && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No users found</h3>
          <p className="text-gray-600 mb-4">
            No users found with skills matching "{searchTerm}"
          </p>
          <div className="space-y-2 text-sm text-gray-500">
            <p>Try searching for different skills like:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {['React', 'JavaScript', 'Python', 'Spanish', 'Cooking', 'Guitar', 'Design'].map((skill) => (
                <button
                  key={skill}
                  onClick={() => setSearchTerm(skill)}
                  className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !searchTerm && (
        <div className="text-center py-12">
          <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Search for Skills</h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Enter a skill you want to learn or teach. You'll find people who want to exchange knowledge.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[
              { skill: 'React', color: 'bg-blue-100 text-blue-800' },
              { skill: 'JavaScript', color: 'bg-yellow-100 text-yellow-800' },
              { skill: 'Python', color: 'bg-green-100 text-green-800' },
              { skill: 'Spanish', color: 'bg-red-100 text-red-800' },
              { skill: 'Cooking', color: 'bg-orange-100 text-orange-800' },
              { skill: 'Guitar', color: 'bg-purple-100 text-purple-800' },
              { skill: 'Design', color: 'bg-pink-100 text-pink-800' },
              { skill: 'Writing', color: 'bg-indigo-100 text-indigo-800' }
            ].map((item) => (
              <button
                key={item.skill}
                onClick={() => setSearchTerm(item.skill)}
                className={`px-4 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity ${item.color}`}
              >
                {item.skill}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillSearch;