const mongoose = require('mongoose');

const ORDER_STATUS = [
  'pending', 'confirmed', 'preparing', 'ready',
  'assigned', 'picked_up', 'on_the_way', 'delivered', 'cancelled'
];
const PAYMENT_STATUS = ['pending', 'paid', 'failed', 'refunded'];
const PAYMENT_METHODS = ['card', 'cod', 'wallet', 'upi'];

const orderItemSchema = new mongoose.Schema({
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  variant: { type: String },
  addons: [{ name: String, price: Number }],
  subtotal: { type: Number, required: true }
}, { _id: true });

const addressEmbedSchema = new mongoose.Schema({
  addressLine1: String,
  addressLine2: String,
  city: String,
  state: String,
  zipCode: String,
  coordinates: { lat: Number, lng: Number }
}, { _id: false });

const timelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: String
}, { _id: true });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true, default: 0 },
  deliveryFee: { type: Number, required: true, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: PAYMENT_METHODS },
  paymentStatus: { type: String, enum: PAYMENT_STATUS, default: 'pending' },
  status: { type: String, enum: ORDER_STATUS, default: 'pending' },
  deliveryAddress: { type: addressEmbedSchema, required: true },
  restaurantAddress: { addressLine1: String, coordinates: { lat: Number, lng: Number } },
  estimatedPrepTime: { type: Number },
  estimatedDeliveryTime: { type: Date },
  actualDeliveryTime: { type: Date },
  timeline: [timelineSchema],
  cancellationReason: { type: String },
  refundAmount: { type: Number },
  promoCodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'PromoCode' },
  scheduledFor: { type: Date },
  priority: { type: Number, default: 0 },
  isLocked: { type: Boolean, default: false },
  lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  slaMinutes: { type: Number },
  deletedAt: { type: Date }
}, { timestamps: true });

// orderNumber already indexed via unique constraint
orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ restaurantId: 1, createdAt: -1 });
orderSchema.index({ deliveryPartnerId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });

orderSchema.statics.generateOrderNumber = function () {
  return 'DD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 6).toUpperCase();
};

const Order = mongoose.model('Order', orderSchema);
Order.STATUS = ORDER_STATUS;
Order.PAYMENT_STATUS = PAYMENT_STATUS;
module.exports = Order;
