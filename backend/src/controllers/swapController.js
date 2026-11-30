const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

exports.createSwapRequest = async (req, res) => {
  try {
    const { receiverId, skillOffered, skillRequested, message } = req.body;

    const requester = await User.findById(req.userId);
    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    // Check if receiver has the requested skill
    const hasRequestedSkill = receiver.skillsOffered.some(
      skill => skill.name.toLowerCase() === skillRequested.toLowerCase()
    );

    if (!hasRequestedSkill) {
      return res.status(400).json({
        success: false,
        message: 'Receiver does not have the requested skill'
      });
    }

    // Check if requester has the offered skill
    const hasOfferedSkill = requester.skillsOffered.some(
      skill => skill.name.toLowerCase() === skillOffered.toLowerCase()
    );

    if (!hasOfferedSkill) {
      return res.status(400).json({
        success: false,
        message: 'You do not have the offered skill in your profile'
      });
    }

    // Check for existing pending request
    const existingRequest = await SwapRequest.findOne({
      requester: req.userId,
      receiver: receiverId,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request with this user'
      });
    }

    // Create swap request
    const swapRequest = new SwapRequest({
      requester: req.userId,
      receiver: receiverId,
      skillOffered,
      skillRequested,
      message: message || '',
      chatRoomId: uuidv4()
    });

    await swapRequest.save();

    // Populate user details for response
    const populatedRequest = await SwapRequest.findById(swapRequest._id)
      .populate('requester', 'name email')
      .populate('receiver', 'name email');

    res.status(201).json({
      success: true,
      message: 'Swap request sent successfully',
      swapRequest: populatedRequest
    });
  } catch (error) {
    console.error('Create swap request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send swap request',
      error: error.message
    });
  }
};

exports.getMySwapRequests = async (req, res) => {
  try {
    const swapRequests = await SwapRequest.find({
      $or: [
        { requester: req.userId },
        { receiver: req.userId }
      ]
    })
      .populate('requester', 'name email profileImage rating')
      .populate('receiver', 'name email profileImage rating')
      .sort({ createdAt: -1 });

    // Separate into sent and received requests
    const sentRequests = swapRequests.filter(req => req.requester._id.toString() === req.userId);
    const receivedRequests = swapRequests.filter(req => req.receiver._id.toString() === req.userId);

    res.json({
      success: true,
      data: {
        sent: sentRequests,
        received: receivedRequests,
        all: swapRequests
      }
    });
  } catch (error) {
    console.error('Get swap requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch swap requests',
      error: error.message
    });
  }
};

exports.updateSwapRequestStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    const swapRequest = await SwapRequest.findById(requestId);

    if (!swapRequest) {
      return res.status(404).json({
        success: false,
        message: 'Swap request not found'
      });
    }

    // Check authorization
    if (swapRequest.receiver.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this request'
      });
    }

    // Update status
    swapRequest.status = status;
    
    // If accepted, update user credits
    if (status === 'accepted') {
      // Deduct 1 credit from both users
      await User.findByIdAndUpdate(swapRequest.requester, { $inc: { credits: -1 } });
      await User.findByIdAndUpdate(swapRequest.receiver, { $inc: { credits: -1 } });
    }

    await swapRequest.save();

    const populatedRequest = await SwapRequest.findById(swapRequest._id)
      .populate('requester', 'name email')
      .populate('receiver', 'name email');

    res.json({
      success: true,
      message: `Swap request ${status}`,
      swapRequest: populatedRequest
    });
  } catch (error) {
    console.error('Update swap request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update swap request',
      error: error.message
    });
  }
};

exports.getSwapRequestById = async (req, res) => {
  try {
    const { requestId } = req.params;

    const swapRequest = await SwapRequest.findById(requestId)
      .populate('requester', 'name email profileImage rating bio skillsOffered')
      .populate('receiver', 'name email profileImage rating bio skillsOffered');

    if (!swapRequest) {
      return res.status(404).json({
        success: false,
        message: 'Swap request not found'
      });
    }

    // Check authorization
    if (
      swapRequest.requester._id.toString() !== req.userId &&
      swapRequest.receiver._id.toString() !== req.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this request'
      });
    }

    res.json({
      success: true,
      swapRequest
    });
  } catch (error) {
    console.error('Get swap request by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch swap request',
      error: error.message
    });
  }
};