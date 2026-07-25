const MenuItem = require('../models/MenuItem');
const CookProfile = require('../models/CookProfile');

// @desc    Get menu items for a cook
// @route   GET /api/menu/:cookId
// @access  Public
const getMenuByCook = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ cook: req.params.cookId });
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a menu item
// @route   POST /api/menu
// @access  Private (Cook only)
const addMenuItem = async (req, res) => {
  try {
    const cookProfile = await CookProfile.findOne({ user: req.user._id });
    if (!cookProfile) {
      return res.status(404).json({ message: 'Cook profile not found' });
    }

    const { dish_name, meal_type, cuisine, price, availability, image_url } = req.body;

    const menuItem = await MenuItem.create({
      cook: cookProfile._id,
      dish_name,
      meal_type,
      cuisine,
      price,
      availability,
      image_url
    });

    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMenuByCook,
  addMenuItem
};
