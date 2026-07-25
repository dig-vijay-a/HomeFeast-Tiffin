const User = require('../models/User');
const CookProfile = require('../models/CookProfile');
const Order = require('../models/Order');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all pending cooks
// @route   GET /api/admin/cooks/pending
// @access  Private/Admin
const getPendingCooks = async (req, res) => {
  try {
    const cooks = await CookProfile.find({ is_approved: false }).populate('user', 'name email phone');
    res.json(cooks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve a cook profile
// @route   PUT /api/admin/cooks/:id/approve
// @access  Private/Admin
const approveCook = async (req, res) => {
  try {
    const cook = await CookProfile.findById(req.params.id);
    if (!cook) {
      return res.status(404).json({ message: 'Cook not found' });
    }
    cook.is_approved = true;
    await cook.save();
    res.json({ message: 'Cook approved successfully', cook });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get platform stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingCooks = await CookProfile.countDocuments({ is_approved: false });
    const activeOrders = await Order.countDocuments({ status: { $in: ['Pending', 'Accepted'] } });
    
    res.json({ totalUsers, pendingCooks, activeOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders platform-wide
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('customer', 'name email')
      .populate('cook', 'business_name')
      .populate('driver', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prevent deleting the main admin account
    if (user.email === 'admin@admin.com') {
      return res.status(400).json({ message: 'Cannot delete the main admin account' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  getPendingCooks,
  approveCook,
  getStats,
  getAllOrders,
  deleteUser
};
