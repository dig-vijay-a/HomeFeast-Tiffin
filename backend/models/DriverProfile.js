const mongoose = require('mongoose');

const driverProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  vehicle_type: {
    type: String,
    enum: ['Bicycle', 'Scooter', 'Car', 'Van'],
    default: 'Scooter'
  },
  service_areas: {
    type: [String],
    default: []
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('DriverProfile', driverProfileSchema);
