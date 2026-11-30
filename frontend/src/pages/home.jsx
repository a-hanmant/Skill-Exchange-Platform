import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, ArrowRight, Calendar, MessageSquare, 
  Video, Search, Star, Globe 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import UserDashboard from '../components/dashboard/UserDashboard';

const Home = () => {
  const { user } = useAuth();

  if (user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UserDashboard />
      </div>
    );
  }

  const features = [
    {
      icon: <Search className="h-8 w-8" />,
      title: 'Find Skill Partners',
      description: 'Search for people who have the skills you want to learn'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'One-to-One Exchange',
      description: 'Direct peer-to-peer learning without intermediaries'
    },
    {
      icon: <Calendar className="h-8 w-8" />,
      title: 'Schedule Sessions',
      description: 'Plan and track your learning sessions easily'
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      title: 'Real-time Chat',
      description: 'Communicate instantly with your learning partner'
    },
    {
      icon: <Video className="h-8 w-8" />,
      title: 'Video Calls',
      description: 'Learn seamlessly with integrated video calls'
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: 'Global Community',
      description: 'Connect with learners and teachers worldwide'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6">
              Swap Skills, Grow Together
            </h1>
            <p className="text-xl mb-10 max-w-2xl mx-auto">
              A free platform for mutual skill exchange. Teach what you know, 
              learn what you don't. No money involved, just knowledge sharing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center justify-center">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/explore" className="bg-transparent border-2 border-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors inline-flex items-center justify-center">
                Explore Skills
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose SkillSwap?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We're different from traditional learning platforms. Here's how:
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card hover:shadow-lg transition-shadow">
                <div className="text-primary-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How SkillSwap Works
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Create Profile', desc: 'List skills you can teach and want to learn' },
              { step: '2', title: 'Find Partners', desc: 'Search for people with complementary skills' },
              { step: '3', title: 'Send Request', desc: 'Propose a skill swap to potential partners' },
              { step: '4', title: 'Learn Together', desc: 'Schedule sessions and start exchanging knowledge' }
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-700 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Start Swapping Skills?
          </h2>
          <p className="text-xl mb-10">
            Join thousands of learners exchanging knowledge for free.
          </p>
          <Link to="/register" className="bg-white text-primary-700 px-10 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center">
            Create Free Account
            <ArrowRight className="ml-2 h-6 w-6" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;