const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

exports.register = async (req, res) => {
  try {
    console.log('Register request received:', req.body);

    const { name, email, password, bio, skillsOffered, skillsNeeded } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists:', email);
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Ensure skills arrays are properly formatted
    const skillsOfferedArray = Array.isArray(skillsOffered) 
      ? skillsOffered.map(skill => ({ name: skill, level: 'Intermediate' }))
      : [];
    
    const skillsNeededArray = Array.isArray(skillsNeeded)
      ? skillsNeeded.map(skill => ({ name: skill, priority: 'Medium' }))
      : [];

    console.log('Creating user with data:', {
      name, email, 
      bio: bio || '',
      skillsOfferedCount: skillsOfferedArray.length,
      skillsNeededCount: skillsNeededArray.length
    });

    // Create user
    const user = new User({
      name,
      email,
      password,
      bio: bio || '',
      skillsOffered: skillsOfferedArray,
      skillsNeeded: skillsNeededArray
    });

    await user.save();
    console.log('User saved successfully:', user._id);

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        skillsOffered: user.skillsOffered,
        skillsNeeded: user.skillsNeeded,
        credits: user.credits,
        rating: user.rating,
        totalSessions: user.totalSessions
      }
    });
  } catch (error) {
    console.error('Registration error details:', error);
    console.error('Error stack:', error.stack);
    
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message,
      errorCode: error.code
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(email, password);

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        skillsOffered: user.skillsOffered,
        skillsNeeded: user.skillsNeeded,
        credits: user.credits,
        rating: user.rating,
        totalSessions: user.totalSessions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
};