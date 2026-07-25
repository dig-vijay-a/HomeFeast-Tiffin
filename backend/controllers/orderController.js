const Order = require('../models/Order');
const CookProfile = require('../models/CookProfile');

// @desc    Create new order / subscription
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { cookId, plan_type, total_price, start_date, end_date, items, instructions } = req.body;

    const order = await Order.create({
      customer: req.user._id,
      cook: cookId,
      plan_type,
      total_price,
      start_date,
      end_date,
      items: items || [],
      instructions: instructions || ''
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).populate('cook');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get cook orders
// @route   GET /api/orders/cookorders
// @access  Private (Cook only)
const getCookOrders = async (req, res) => {
  try {
    const cookProfile = await CookProfile.findOne({ user: req.user._id });
    if (!cookProfile) return res.status(404).json({ message: 'Cook profile not found' });

    const orders = await Order.find({ cook: cookProfile._id }).populate('customer', 'name email phone');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Cook only)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getCookOrders,
  updateOrderStatus
};
