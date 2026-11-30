import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { UserPlus, Mail, Lock, User, Briefcase, Sparkles, X, Plus, Check, Zap } from 'lucide-react';
import api from '../../utils/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    bio: '',
    skills: []
  });
  const [skillInput, setSkillInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === 'password') {
      calculatePasswordStrength(value);
    }
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    setPasswordStrength(strength);
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()]
      });
      setSkillInput('');
      
      // Animate skill addition
      toast.success(`Added: ${skillInput.trim()}`, {
        icon: '🎯',
        duration: 1500,
      });
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove)
    });
    
    toast(`Removed: ${skillToRemove}`, {
      icon: '🗑️',
      duration: 1500,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match!', {
        icon: '❌',
        style: {
          animation: 'shake 0.5s ease-in-out',
        }
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        bio: formData.bio,
        skillsOffered: formData.skills,
        skillsNeeded: []
      });

      // Success animation
      toast.success(
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
            <Check className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-bold">Registration Successful! 🎉</div>
            <div className="text-sm">Welcome to SkillSwap! Please login.</div>
          </div>
        </div>,
        {
          duration: 4000,
        }
      );
      
      // Add a delay before navigation for visual feedback
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.', {
        icon: '⚠️',
        style: {
          background: 'linear-gradient(to right, #ef4444, #dc2626)',
          color: 'white',
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating Orbs */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${20 + Math.random() * 80}px`,
              height: `${20 + Math.random() * 80}px`,
              background: `radial-gradient(circle at 30% 30%, rgba(${
                Math.random() > 0.5 ? '59, 130, 246' : '34, 197, 94'
              }, 0.15) 0%, transparent 70%)`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${15 + Math.random() * 15}s`,
            }}
          />
        ))}

        {/* Animated Grid */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, #3b82f6 1px, transparent 1px),
                             linear-gradient(to bottom, #3b82f6 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
            animation: 'gridMove 20s linear infinite',
          }} />
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 animate-spin-slow">
          <div className="w-32 h-32 border-4 border-blue-300/20 rounded-full border-dashed" />
        </div>
        <div className="absolute bottom-10 right-10 animate-spin-slow-reverse">
          <div className="w-40 h-40 border-4 border-emerald-300/20 rounded-full border-dashed" />
        </div>
      </div>

      <div className="max-w-2xl w-full relative z-10">
        {/* Progress Steps */}
        <div className="flex justify-center mb-10">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`
                relative flex items-center justify-center w-12 h-12 rounded-full text-lg font-bold transition-all duration-500
                ${step >= s 
                  ? 'bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-lg shadow-blue-500/30' 
                  : 'bg-white/50 text-gray-400 border-2 border-gray-200'
                }
                ${step === s ? 'scale-110 ring-4 ring-blue-500/20' : ''}
              `}>
                {step > s ? <Check className="h-5 w-5" /> : s}
              </div>
              {s < 3 && (
                <div className={`
                  w-24 h-1 mx-4 transition-all duration-500
                  ${step > s ? 'bg-gradient-to-r from-blue-500 to-emerald-500' : 'bg-gray-200'}
                `} />
              )}
            </div>
          ))}
        </div>

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/40 transform transition-all duration-700 hover:shadow-3xl">
          {/* Header */}
          <div className="text-center mb-10 relative">
            <div className="absolute -top-6 -right-6 animate-pulse">
              <Sparkles className="h-8 w-8 text-yellow-500" />
            </div>
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 blur-2xl rounded-full opacity-30" />
              <div className="relative bg-gradient-to-br from-blue-500 to-emerald-600 p-5 rounded-2xl inline-block transform hover:scale-110 hover:rotate-3 transition-all duration-500">
                <UserPlus className="h-14 w-14 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-black bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent mt-6">
              Join SkillSwap
            </h1>
            <p className="text-gray-600 text-lg mt-3">
              {step === 1 && "Let's start with the basics"}
              {step === 2 && "Tell us about yourself"}
              {step === 3 && "Share your skills"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                      Full Name
                    </label>
                    <div className="relative transform transition-all duration-300 group-hover:scale-[1.02]">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-300 z-10" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="relative w-full px-12 py-4 bg-white/70 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                      Email Address
                    </label>
                    <div className="relative transform transition-all duration-300 group-hover:scale-[1.02]">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-300 z-10" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="relative w-full px-12 py-4 bg-white/70 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium"
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                      Password
                    </label>
                    <div className="relative transform transition-all duration-300 group-hover:scale-[1.02]">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-300 z-10" />
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="relative w-full px-12 py-4 bg-white/70 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    {/* Password Strength Meter */}
                    {formData.password && (
                      <div className="mt-3">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>Password Strength</span>
                          <span className="font-semibold">
                            {passwordStrength < 50 ? 'Weak' : passwordStrength < 75 ? 'Good' : 'Strong'}
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              passwordStrength < 50 ? 'bg-red-500' : 
                              passwordStrength < 75 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${passwordStrength}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                      Confirm Password
                    </label>
                    <div className="relative transform transition-all duration-300 group-hover:scale-[1.02]">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-blue-500 transition-colors duration-300 z-10" />
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="relative w-full px-12 py-4 bg-white/70 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <p className="text-red-500 text-sm mt-2 animate-shake">Passwords don't match</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Bio */}
            {step === 2 && (
              <div className="animate-fade-in">
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                    Bio
                    <span className="text-gray-400 text-sm font-normal ml-2">(Optional but recommended)</span>
                  </label>
                  <div className="relative transform transition-all duration-300 group-hover:scale-[1.02]">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      className="relative w-full px-6 py-4 bg-white/70 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium min-h-[180px] resize-y"
                      placeholder="Tell us about yourself, your passions, what you're excited to learn, and what you can teach others..."
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                      {formData.bio.length}/500
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Skills */}
            {step === 3 && (
              <div className="animate-fade-in">
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-700 mb-3 ml-1">
                    Skills You Can Teach
                    <span className="text-gray-400 text-sm font-normal ml-2">(Add at least 3 for best results)</span>
                  </label>
                  
                  <div className="relative mb-4 transform transition-all duration-300 group-hover:scale-[1.02]">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
                    <div className="relative flex space-x-3">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        className="relative w-full px-6 py-4 bg-white/70 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 placeholder-gray-400 text-gray-800 font-medium"
                        placeholder="e.g., React.js, Graphic Design, Spanish, Guitar..."
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        className="relative px-6 py-4 bg-gradient-to-r from-blue-500 to-emerald-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-emerald-600 active:scale-95 transition-all duration-300 flex items-center space-x-2 shadow-lg shadow-blue-500/30"
                      >
                        <Plus className="h-5 w-5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {/* Skills Tags */}
                  <div className="min-h-[100px] p-4 bg-gradient-to-br from-blue-50/50 to-emerald-50/50 rounded-2xl border-2 border-dashed border-blue-100/50">
                    {formData.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-3">
                        {formData.skills.map((skill, index) => (
                          <div
                            key={index}
                            className="group relative animate-fade-in-up"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
                            <span className="relative inline-flex items-center px-4 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-blue-100 to-emerald-100 text-blue-800 border border-blue-200/50 shadow-sm group-hover:shadow-md transition-all duration-300">
                              <Zap className="h-3 w-3 mr-2 text-emerald-500" />
                              {skill}
                              <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                                className="ml-3 text-blue-600 hover:text-red-500 transition-colors duration-200 p-0.5 rounded-full hover:bg-red-100"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <Briefcase className="h-12 w-12 mb-3 opacity-30" />
                        <p className="text-center">No skills added yet. Add your first skill above!</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-emerald-500" />
                      <span>Add skills you're confident teaching others</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Check className="h-4 w-4 text-emerald-500" />
                      <span>Be specific for better matches (e.g., "React Hooks" vs "JavaScript")</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-gray-200/50">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-8 py-3 text-gray-600 font-semibold rounded-xl hover:bg-gray-100 active:scale-95 transition-all duration-300 flex items-center space-x-2"
                >
                  ← Back
                </button>
              ) : (
                <div></div>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-emerald-600 active:scale-95 transition-all duration-300 flex items-center space-x-2 shadow-lg shadow-blue-500/30"
                >
                  Continue
                  <span className="ml-2">→</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading || formData.skills.length < 1}
                  className="relative overflow-hidden group px-8 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 active:scale-95 shadow-xl shadow-blue-500/30"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative flex items-center justify-center space-x-3">
                    {isLoading ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        <span>Complete Registration</span>
                      </>
                    )}
                  </div>
                </button>
              )}
            </div>

            {/* Login Link */}
            <div className="text-center pt-6">
              <p className="text-gray-600">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="relative text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 transition-all duration-300 group"
                >
                  <span className="relative">
                    Sign in here
                    <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-emerald-600 group-hover:w-full transition-all duration-300"></span>
                  </span>
                  <span className="inline-block ml-2 transform transition-transform duration-300 group-hover:translate-x-1">↗</span>
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p className="flex items-center justify-center space-x-2">
            <span>🔒 Secure registration</span>
            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span>🚀 Start learning & teaching</span>
            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span>🌟 Join our community</span>
          </p>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(180deg);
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
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes spin-slow-reverse {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(-360deg);
          }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out;
        }
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 40s linear infinite;
        }
        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 50s linear infinite;
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Register;