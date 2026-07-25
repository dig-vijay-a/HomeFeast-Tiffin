const express = require('express');
const router = express.Router();
const { 
  getAvailableOrders, 
  getMyDeliveries,
  claimOrder,
  updateDeliveryStatus,
  getDriverProfile,
  updateDriverProfile,
  getDriverHistory
} = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Add driver check middleware locally for these routes
const driverOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Driver') {
    next();
  } else {
    res.status(401);
    throw new Error('Not authorized as a driver');
  }
};

router.get('/available', protect, authorize('Driver'), getAvailableOrders);
router.get('/my-deliveries', protect, authorize('Driver'), getMyDeliveries);
router.get('/history', protect, authorize('Driver'), getDriverHistory);
router.put('/orders/:id/claim', protect, authorize('Driver'), claimOrder);
router.put('/orders/:id/deliver', protect, authorize('Driver'), updateDeliveryStatus);

router.route('/profile')
  .get(protect, authorize('Driver'), getDriverProfile)
  .put(protect, authorize('Driver'), updateDriverProfile);

module.exports = router;
