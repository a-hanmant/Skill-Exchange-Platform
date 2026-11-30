import React from 'react';
import { Users, Calendar, MessageSquare, Star, Clock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const UserDashboard = () => {
  const { user } = useAuth();

  const stats = [
    {
      icon: <Users className="h-6 w-6" />,
      label: 'Active Swaps',
      value: '3',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: <Calendar className="h-6 w-6" />,
      label: 'Sessions This Month',
      value: '8',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      label: 'Unread Messages',
      value: '5',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: <Star className="h-6 w-6" />,
      label: 'Your Rating',
      value: user?.rating?.toFixed(1) || '4.5',
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      icon: <Clock className="h-6 w-6" />,
      label: 'Total Sessions',
      value: user?.totalSessions || '0',
      color: 'bg-red-100 text-red-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h2>
        <p className="text-gray-600">Here's what's happening with your skill swaps.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {[
              { action: 'Swap request accepted', time: '2 hours ago', user: 'Alex Johnson' },
              { action: 'New message received', time: '5 hours ago', user: 'Sarah Miller' },
              { action: 'Session scheduled', time: '1 day ago', user: 'Mike Chen' },
              { action: 'Skill swap completed', time: '2 days ago', user: 'Emma Davis' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-gray-600">with {activity.user}</p>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Upcoming Sessions</h3>
          <div className="space-y-4">
            {[
              { skill: 'React.js', time: 'Today, 3:00 PM', partner: 'Alex Johnson' },
              { skill: 'Spanish', time: 'Tomorrow, 10:00 AM', partner: 'Maria Garcia' },
              { skill: 'Guitar', time: 'Friday, 6:00 PM', partner: 'David Wilson' }
            ].map((session, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{session.skill}</p>
                    <p className="text-sm text-gray-600">with {session.partner}</p>
                  </div>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded">
                    {session.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;