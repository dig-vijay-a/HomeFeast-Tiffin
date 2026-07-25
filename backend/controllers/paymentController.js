const Order = require('../models/Order');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId).populate('cook');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // This is a mock response that simulates what Stripe would return.
    // In a real scenario, you'd call stripe.checkout.sessions.create({...})
    
    // MOCK STRIPE CHECKOUT API
    const session = {
      id: `cs_test_${Math.random().toString(36).substring(2, 15)}`,
      url: `http://localhost:3000/dashboard/customer?payment_success=true&order_id=${orderId}`, // Redirect mock
      amount_total: order.total_price * 100, // in cents
      currency: 'usd',
    };

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createCheckoutSession
};
