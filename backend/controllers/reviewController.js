const Review = require('../models/Review');
const Order = require('../models/Order');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private (Customer)
const createReview = async (req, res) => {
  try {
    const { orderId, cookId, rating, comment } = req.body;

    // Verify order belongs to this customer
    const order = await Order.findOne({ _id: orderId, customer: req.user._id, cook: cookId });
    if (!order) {
      return res.status(404).json({ message: 'Valid order not found for this review' });
    }

    // Check if review already exists for this order
    const existingReview = await Review.findOne({ order: orderId });
    if (existingReview) {
      return res.status(400).json({ message: 'Review already submitted for this order' });
    }

    const review = await Review.create({
      order: orderId,
      customer: req.user._id,
      cook: cookId,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a cook
// @route   GET /api/reviews/cook/:cookId
// @access  Public
const getCookReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ cook: req.params.cookId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createReview,
  getCookReviews
};
