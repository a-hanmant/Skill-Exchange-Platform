const express = require('express');
const router = express.Router();
const swapController = require('../controllers/swapController');
const auth = require('../middleware/auth');

// Create swap request
router.post('/', auth, swapController.createSwapRequest);

// Get user's swap requests
router.get('/my-requests', auth, swapController.getMySwapRequests);

// Get swap request by ID
router.get('/:requestId', auth, swapController.getSwapRequestById);

// Update swap request status
router.put('/:requestId/status', auth, swapController.updateSwapRequestStatus);

// Cancel swap request (only requester can cancel)
router.put('/:requestId/cancel', auth, async (req, res) => {
  try {
    const { requestId } = req.params;
    const swapRequest = await SwapRequest.findById(requestId);

    if (!swapRequest) {
      return res.status(404).json({
        success: false,
        message: 'Swap request not found'
      });
    }

    if (swapRequest.requester.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Only the requester can cancel this request'
      });
    }

    swapRequest.status = 'cancelled';
    await swapRequest.save();

    res.json({
      success: true,
      message: 'Swap request cancelled'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel swap request',
      error: error.message
    });
  }
});

module.exports = router;