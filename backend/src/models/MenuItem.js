const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String,
  price: { type: Number, required: true }
}, { _id: true });

const addonSchema = new mongoose.Schema({
  name: String,
  price: { type: Number, required: true }
}, { _id: true });

const menuItemSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String },
  isVegetarian: { type: Boolean, default: false },
  isVegan: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  ingredients: [{ type: String }],
  allergens: [{ type: String }],
  nutritionInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  variants: [variantSchema],
  addons: [addonSchema],
  rating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  orderCount: { type: Number, default: 0 },
  deletedAt: { type: Date }
}, { timestamps: true });

menuItemSchema.index({ restaurantId: 1 });
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ isAvailable: 1 });
menuItemSchema.index({ isVegetarian: 1, isVegan: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
