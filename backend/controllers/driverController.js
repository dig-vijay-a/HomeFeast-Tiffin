const Order = require('../models/Order');
const DriverProfile = require('../models/DriverProfile');

// @desc    Get all orders ready for pickup
// @route   GET /api/driver/available
// @access  Private (Driver only)
const getAvailableOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'Ready for Pickup' })
      .populate('cook', 'business_name address')
      .populate('customer', 'name address phone');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders assigned to the logged in driver
// @route   GET /api/driver/my-deliveries
// @access  Private (Driver only)
const getMyDeliveries = async (req, res) => {
  try {
    const orders = await Order.find({ driver: req.user._id })
      .populate('cook', 'business_name address')
      .populate('customer', 'name address phone');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Claim an order for delivery
// @route   PUT /api/driver/orders/:id/claim
// @access  Private (Driver only)
const claimOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status !== 'Ready for Pickup') {
      return res.status(400).json({ message: 'Order is not available for pickup' });
    }

    order.driver = req.user._id;
    order.status = 'Out for Delivery';
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order to delivered
// @route   PUT /api/driver/orders/:id/deliver
// @access  Private (Driver only)
const updateDeliveryStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if the current user is the driver assigned to this order
    if (order.driver.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this order' });
    }

    order.status = 'Delivered';
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Driver Profile
// @route   GET /api/driver/profile
// @access  Private (Driver only)
const getDriverProfile = async (req, res) => {
  try {
    let profile = await DriverProfile.findOne({ user: req.user._id });
    if (!profile) {
      // Create empty profile if it doesn't exist
      profile = await DriverProfile.create({ user: req.user._id });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Driver Profile
// @route   PUT /api/driver/profile
// @access  Private (Driver only)
const updateDriverProfile = async (req, res) => {
  try {
    const { vehicle_type, service_areas, is_active } = req.body;
    let profile = await DriverProfile.findOne({ user: req.user._id });
    
    if (profile) {
      profile.vehicle_type = vehicle_type || profile.vehicle_type;
      profile.service_areas = service_areas || profile.service_areas;
      profile.is_active = is_active !== undefined ? is_active : profile.is_active;
      
      const updatedProfile = await profile.save();
      return res.json(updatedProfile);
    } else {
      profile = await DriverProfile.create({
        user: req.user._id,
        vehicle_type,
        service_areas,
        is_active
      });
      return res.status(201).json(profile);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get driver's delivery history (Completed)
// @route   GET /api/driver/history
// @access  Private (Driver only)
const getDriverHistory = async (req, res) => {
  try {
    const orders = await Order.find({ driver: req.user._id, status: 'Delivered' })
      .populate('cook', 'business_name address')
      .populate('customer', 'name address phone')
      .sort({ updatedAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAvailableOrders,
  getMyDeliveries,
  claimOrder,
  updateDeliveryStatus,
  getDriverProfile,
  updateDriverProfile,
  getDriverHistory
};
