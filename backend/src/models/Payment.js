const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentMethod: { type: String, required: true },
  paymentGateway: { type: String, enum: ['razorpay', 'stripe', 'cod'] },
  gatewayTransactionId: { type: String },
  gatewayResponse: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, enum: ['pending', 'processing', 'success', 'failed', 'refunded'], default: 'pending' },
  refundAmount: { type: Number },
  refundReason: { type: String },
  refundedAt: { type: Date }
}, { timestamps: true });

// orderId index removed to avoid duplication
paymentSchema.index({ customerId: 1 });
paymentSchema.index({ gatewayTransactionId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
