const User = require('../models/User');
const CookProfile = require('../models/CookProfile');
const Review = require('../models/Review');

// @desc    Get platform statistics
// @route   GET /api/stats
// @access  Public
const getPlatformStats = async (req, res) => {
  try {
    const customerCount = await User.countDocuments({ role: 'Customer' });
    const verifiedCooksCount = await CookProfile.countDocuments({ is_approved: true });
    
    const reviews = await Review.find();
    const averageRating = reviews.length > 0 
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

    res.json({
      customers: customerCount,
      cooks: verifiedCooksCount,
      averageRating: averageRating
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPlatformStats
};
