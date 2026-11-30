import React, { useEffect, useState } from 'react';
import { Users, Github, Twitter, Mail, Heart, ArrowUp, Sparkles, Globe, Code, BookOpen, MessageSquare } from 'lucide-react';

const Footer = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [hoveredIcon, setHoveredIcon] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const socialIcons = [
    { icon: Github, label: 'GitHub', color: 'hover:text-purple-400', hoverColor: 'group-hover:text-purple-400', link: 'https://github.com' },
    { icon: Twitter, label: 'Twitter', color: 'hover:text-sky-400', hoverColor: 'group-hover:text-sky-400', link: 'https://twitter.com' },
    { icon: Mail, label: 'Email', color: 'hover:text-pink-400', hoverColor: 'group-hover:text-pink-400', link: 'mailto:contact@skillswap.com' },
  ];

  const quickLinks = [
    { name: 'Home', path: '/', icon: '🏠' },
    { name: 'Explore Skills', path: '/explore', icon: '🔍' },
    { name: 'My Swaps', path: '/swaps', icon: '🔄' },
    { name: 'Profile', path: '/profile', icon: '👤' },
    { name: 'Community', path: '/community', icon: '👥' },
    { name: 'Tutorials', path: '/tutorials', icon: '🎓' },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', path: '#' },
    { name: 'Terms of Service', path: '#' },
    { name: 'Cookie Policy', path: '#' },
    { name: 'Code of Conduct', path: '#' },
    { name: 'Safety Guidelines', path: '#' },
  ];

  return (
    <>
      {/* Animated Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 group animate-fade-in-up"
          aria-label="Scroll to top"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-70 group-hover:opacity-100 transition-opacity duration-300 animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 p-3 rounded-full border-2 border-purple-500/30 group-hover:border-purple-400 transition-all duration-300 group-hover:scale-110">
              <ArrowUp className="h-6 w-6 text-white group-hover:-translate-y-1 transition-transform duration-300" />
            </div>
          </div>
        </button>
      )}

      {/* Decorative wave before footer */}
      

      {/* Main Footer */}
      <footer className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-950 text-white relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {/* Floating dots */}
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-purple-500 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${2 + Math.random() * 4}px`,
                height: `${2 + Math.random() * 4}px`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${10 + Math.random() * 10}s`,
              }}
            />
          ))}
          {/* Grid pattern */}
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, rgba(168, 85, 247, 0.1) 1px, transparent 1px),
                             linear-gradient(to bottom, rgba(168, 85, 247, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
            animation: 'gridMove 40s linear infinite',
          }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-10 mb-12">
            {/* Brand Section */}
            <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center space-x-3 mb-6 group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-70 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 p-3 rounded-xl border border-purple-500/30">
                    <Users className="h-8 w-8 text-purple-400" />
                  </div>
                </div>
                <div>
                  <span className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    SkillSwap
                  </span>
                  <div className="flex items-center mt-1">
                    <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
                    <span className="text-xs text-gray-400 ml-1">Connect • Learn • Grow</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6">
                A revolutionary platform for mutual skill exchange. Teach what you know, learn what you don't, and grow together with our global community.
              </p>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Globe className="h-4 w-4" />
                <span>🌍 5,000+ active learners worldwide</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-purple-400" />
                Quick Navigation
              </h3>
              <ul className="space-y-3">
                {quickLinks.map((link, index) => (
                  <li key={link.name}>
                    <a
                      href={link.path}
                      className="group flex items-center space-x-3 text-gray-400 hover:text-white transition-all duration-300 hover:translate-x-2"
                      onMouseEnter={() => setHoveredIcon(`quick-${index}`)}
                      onMouseLeave={() => setHoveredIcon(null)}
                    >
                      <span className={`text-lg transition-transform duration-300 ${hoveredIcon === `quick-${index}` ? 'scale-125' : ''}`}>
                        {link.icon}
                      </span>
                      <span className="relative">
                        {link.name}
                        <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-300"></span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal Links */}
            <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <Code className="h-5 w-5 mr-2 text-purple-400" />
                Legal & Policies
              </h3>
              <ul className="space-y-3">
                {legalLinks.map((link, index) => (
                  <li key={link.name}>
                    <a
                      href={link.path}
                      className="group flex items-center text-gray-400 hover:text-white transition-all duration-300"
                    >
                      <span className="relative">
                        {link.name}
                        <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-300"></span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Connect Section */}
            <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <h3 className="text-xl font-bold mb-6 flex items-center">
                <MessageSquare className="h-5 w-5 mr-2 text-purple-400" />
                Connect With Us
              </h3>
              <p className="text-gray-400 mb-6">
                Join our community and stay updated with the latest features and skill exchange opportunities.
              </p>
              
              <div className="flex space-x-4 mb-8">
                {socialIcons.map((social, index) => (
                  <a
                    key={social.label}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    onMouseEnter={() => setHoveredIcon(`social-${index}`)}
                    onMouseLeave={() => setHoveredIcon(null)}
                    aria-label={social.label}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-0 group-hover:opacity-70 transition-opacity duration-500 ${social.color}`}></div>
                    <div className={`
                      relative bg-gradient-to-br from-gray-800 to-gray-900 p-3 rounded-full border border-gray-700
                      group-hover:border-purple-500 transition-all duration-300
                      transform group-hover:scale-110 group-hover:-translate-y-1
                      ${hoveredIcon === `social-${index}` ? 'ring-2 ring-purple-500/50' : ''}
                    `}>
                      <social.icon className={`h-5 w-5 text-gray-400 transition-colors duration-300 ${social.hoverColor}`} />
                    </div>
                  </a>
                ))}
              </div>

              {/* Newsletter Signup */}
              <div className="group">
                <label className="block text-sm font-medium text-gray-400 mb-3">
                  Subscribe to our newsletter
                </label>
                <div className="flex">
                  <input
                    type="email"
                    placeholder="Your email"
                    className="flex-grow px-4 py-3 bg-gray-800 border border-gray-700 rounded-l-lg focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all duration-300"
                  />
                  <button className="px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-r-lg hover:from-purple-700 hover:to-pink-700 active:scale-95 transition-all duration-300">
                    Join
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Divider with animation */}
          <div className="relative h-px mb-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-800"></div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="px-4 bg-gray-900">
                <Sparkles className="h-6 w-6 text-purple-500 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <div className="mb-6 md:mb-0">
              <p className="text-gray-400">
                &copy; {currentYear} SkillSwap. All rights reserved.
              </p>
              <p className="text-gray-500 text-sm mt-2 flex items-center justify-center md:justify-start">
                <Heart className="h-3 w-3 mr-1 text-pink-500 animate-pulse" fill="currentColor" />
                Made with passion by students of
              </p>
            </div>
            
            <div className="text-gray-400">
              <p className="text-lg font-semibold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Babasaheb Naik College of Engineering, Pusad
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Computer Science and Engineering Department
              </p>
            </div>
          </div>

          {/* Visitor Counter (Demo) */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center space-x-2 text-gray-500 text-sm">
              <div className="flex items-center space-x-1">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                <span>3,842 active members online</span>
              </div>
              <span className="text-gray-700">•</span>
              <span>Total exchanges: 15,728</span>
              <span className="text-gray-700">•</span>
              <span>Skills shared: 89,401</span>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-10px) rotate(180deg);
          }
        }
        @keyframes gridMove {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(50px, 50px);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        .animate-fade-in {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

export default Footer;