const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  restaurantRating: { type: Number, min: 1, max: 5 },
  restaurantComment: { type: String },
  deliveryRating: { type: Number, min: 1, max: 5 },
  deliveryComment: { type: String }
}, { timestamps: true });

// orderId already indexed via unique constraint
ratingSchema.index({ restaurantId: 1 });
ratingSchema.index({ deliveryPartnerId: 1 });

module.exports = mongoose.model('Rating', ratingSchema);
