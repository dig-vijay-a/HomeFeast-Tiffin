const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  cook: { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  dish_name: { type: String, required: true },
  meal_type: { type: String, enum: ['Veg', 'Non-Veg', 'Vegan'], required: true },
  cuisine: { type: String },
  price: { type: Number, required: true },
  availability: { type: Boolean, default: true },
  image_url: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
