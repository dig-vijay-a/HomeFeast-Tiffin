const mongoose = require('mongoose');

const cookProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  business_name: { type: String, required: true },
  description: { type: String },
  service_areas: [{ type: String }],
  delivery_timings: { type: String },
  is_approved: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  image_url: { type: String, default: '' },
  subscription_plans: {
    daily_price: { type: Number, default: 15 },
    weekly_price: { type: Number, default: 90 },
    monthly_price: { type: Number, default: 350 }
  }
}, { timestamps: true });

module.exports = mongoose.model('CookProfile', cookProfileSchema);
