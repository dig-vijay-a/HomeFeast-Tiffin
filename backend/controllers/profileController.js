const CookProfile = require('../models/CookProfile');
const User = require('../models/User');

// @desc    Get all cook profiles (with search/filter)
// @route   GET /api/profiles/cooks
// @access  Public
const getCookProfiles = async (req, res) => {
  try {
    const { search, cuisine, meal_type, max_price } = req.query;
    
    let cookQuery = { is_approved: true };
    if (search) {
      cookQuery.business_name = { $regex: search, $options: 'i' };
    }

    // Filter by MenuItem attributes if requested
    if (cuisine || meal_type || max_price) {
      const MenuItem = require('../models/MenuItem');
      let menuQuery = {};
      if (cuisine) menuQuery.cuisine = { $regex: cuisine, $options: 'i' };
      if (meal_type) menuQuery.meal_type = meal_type;
      if (max_price) menuQuery.price = { $lte: Number(max_price) };

      const matchingMenus = await MenuItem.find(menuQuery).select('cook');
      const cookIds = matchingMenus.map(menu => menu.cook);
      cookQuery._id = { $in: cookIds };
    }

    const cooks = await CookProfile.find(cookQuery).populate('user', 'name email phone');
    res.json(cooks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update cook profile
// @route   POST /api/profiles/cook
// @access  Private (Cook only)
const upsertCookProfile = async (req, res) => {
  try {
    const { business_name, description, service_areas, delivery_timings, image_url, subscription_plans } = req.body;

    let profile = await CookProfile.findOne({ user: req.user._id });

    if (profile) {
      // Update
      profile.business_name = business_name || profile.business_name;
      profile.description = description || profile.description;
      profile.service_areas = service_areas || profile.service_areas;
      profile.delivery_timings = delivery_timings || profile.delivery_timings;
      if (image_url !== undefined) profile.image_url = image_url;
      if (subscription_plans) {
        profile.subscription_plans = {
          daily_price: subscription_plans.daily_price || profile.subscription_plans.daily_price,
          weekly_price: subscription_plans.weekly_price || profile.subscription_plans.weekly_price,
          monthly_price: subscription_plans.monthly_price || profile.subscription_plans.monthly_price
        };
      }
      
      const updatedProfile = await profile.save();
      res.json(updatedProfile);
    } else {
      // Create
      profile = await CookProfile.create({
        user: req.user._id,
        business_name,
        description,
        service_areas,
        delivery_timings,
        image_url,
        subscription_plans: subscription_plans || { daily_price: 15, weekly_price: 90, monthly_price: 350 }
      });
      res.status(201).json(profile);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get cook profile by ID
// @route   GET /api/profiles/cooks/:id
// @access  Public
const getCookProfileById = async (req, res) => {
  try {
    const profile = await CookProfile.findById(req.params.id).populate('user', 'name email phone');
    if (!profile) {
      return res.status(404).json({ message: 'Cook profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my cook profile
// @route   GET /api/profiles/cook/me
// @access  Private (Cook only)
const getMyCookProfile = async (req, res) => {
  try {
    const profile = await CookProfile.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!profile) {
      return res.status(404).json({ message: 'Cook profile not found' });
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCookProfiles,
  getCookProfileById,
  getMyCookProfile,
  upsertCookProfile
};
