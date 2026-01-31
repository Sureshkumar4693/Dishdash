const mongoose = require('mongoose');

const openingHoursSchema = new mongoose.Schema({
  open: String,
  close: String,
  isClosed: { type: Boolean, default: false }
}, { _id: false });

const restaurantSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String },
  cuisine: [{ type: String }],
  phone: { type: String, required: true },
  email: { type: String },
  address: {
    addressLine1: { type: String },
    addressLine2: { type: String },
    city: { type: String },
    state: { type: String },
    zipCode: { type: String },
    country: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  images: [{ type: String }],
  logo: { type: String },
  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isOpen: { type: Boolean, default: false },
  openingHours: {
    monday: openingHoursSchema,
    tuesday: openingHoursSchema,
    wednesday: openingHoursSchema,
    thursday: openingHoursSchema,
    friday: openingHoursSchema,
    saturday: openingHoursSchema,
    sunday: openingHoursSchema
  },
  deliveryRadius: { type: Number, default: 5 },
  estimatedPrepTime: { type: Number, default: 30 },
  minOrderAmount: { type: Number, default: 0 },
  deliveryFee: { type: Number, default: 0 },
  commissionRate: { type: Number, default: 15 },
  paymentMethods: [{ type: String }],
  holidayDates: [{ type: Date }],
  deletedAt: { type: Date }
}, { timestamps: true });

restaurantSchema.index({ ownerId: 1 });
// slug already indexed via unique constraint
restaurantSchema.index({ cuisine: 1 });
restaurantSchema.index({ 'address.coordinates': '2dsphere' });
restaurantSchema.index({ rating: -1 });
restaurantSchema.index({ isVerified: 1, isActive: 1, isOpen: 1 });

restaurantSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
