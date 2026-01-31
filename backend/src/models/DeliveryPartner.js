const mongoose = require('mongoose');

const deliveryPartnerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  vehicleType: { type: String, enum: ['bike', 'car', 'scooter'] },
  vehicleNumber: { type: String },
  licenseNumber: { type: String },
  isVerified: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: false },
  currentLocation: {
    coordinates: { lat: { type: Number }, lng: { type: Number } },
    updatedAt: { type: Date }
  },
  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  totalDeliveries: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  activeDeliveries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
  shift: {
    startTime: Date,
    endTime: Date,
    isActive: { type: Boolean, default: false }
  },
  documents: {
    license: String,
    vehicleRegistration: String,
    insurance: String
  },
  batteryLevel: { type: Number, min: 0, max: 100 }
}, { timestamps: true });

// userId already indexed via unique constraint
deliveryPartnerSchema.index({ isVerified: 1, isAvailable: 1 });
deliveryPartnerSchema.index({ 'currentLocation.coordinates': '2dsphere' });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
