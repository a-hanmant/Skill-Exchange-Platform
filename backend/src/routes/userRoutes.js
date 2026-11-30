const express = require('express');
const router = express.Router();
const User = require('../models/User');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// Get current user profile
router.get('/me', auth, async (req, res) => {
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
});

// Update profile
router.put('/profile', auth, userController.updateProfile);

// Search users
router.get('/search', auth, userController.searchUsers);

// Get all users (for testing)
router.get('/all', auth, userController.getAllUsers);

// Get user by ID
router.get('/:userId', auth, userController.getUserProfile);

module.exports = router;