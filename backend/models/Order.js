const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cook: { type: mongoose.Schema.Types.ObjectId, ref: 'CookProfile', required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  plan_type: { type: String, enum: ['Daily', 'Weekly', 'Monthly', 'One-time'], required: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled', 'Ready for Pickup', 'Out for Delivery', 'Delivered'], default: 'Pending' },
  total_price: { type: Number, required: true },
  start_date: { type: Date },
  end_date: { type: Date },
  items: [{
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    quantity: { type: Number, default: 1 },
    dish_name: String,
    price: Number
  }],
  instructions: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
