import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, MessageSquare, Calendar, Search, User, LogOut, Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import NotificationBell from './NotificationBell'; // Add this import

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">SkillSwap</span>
            </Link>
          </div>

          {user ? (
            <div className="flex items-center space-x-4">
              <Link to="/explore" className="flex items-center space-x-1 text-gray-700 hover:text-primary-600">
                <Search className="h-5 w-5" />
                <span>Explore</span>
              </Link>
              <Link to="/swaps" className="flex items-center space-x-1 text-gray-700 hover:text-primary-600">
                <Calendar className="h-5 w-5" />
                <span>My Swaps</span>
              </Link>
              <Link to="/messages" className="flex items-center space-x-1 text-gray-700 hover:text-primary-600">
                <MessageSquare className="h-5 w-5" />
                <span>Messages</span>
              </Link>
              
              {/* Add Notification Bell */}
              <NotificationBell />
              
              <Link to="/profile" className="flex items-center space-x-1 text-gray-700 hover:text-primary-600">
                <User className="h-5 w-5" />
                <span>Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 text-red-600 hover:text-red-800"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-700 hover:text-primary-600">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;