const Payment = require('../models/Payment');
const Order = require('../models/Order');
const { NotFoundError } = require('../middleware/errorHandler');

const createPayment = async (orderId, userId, paymentMethod = 'cod') => {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');
  if (order.customerId.toString() !== userId.toString()) throw new NotFoundError('Order');

  let payment = await Payment.findOne({ orderId });
  if (payment) return payment;

  payment = await Payment.create({
    orderId,
    customerId: userId,
    amount: order.total,
    paymentMethod,
    paymentGateway: paymentMethod === 'cod' ? 'cod' : 'razorpay',
    status: paymentMethod === 'cod' ? 'pending' : 'pending'
  });
  return payment;
};

const verifyPayment = async (orderId, userId, gatewayTransactionId) => {
  const payment = await Payment.findOne({ orderId });
  if (!payment) throw new NotFoundError('Payment');
  if (payment.customerId.toString() !== userId.toString()) throw new NotFoundError('Payment');

  payment.status = 'success';
  payment.gatewayTransactionId = gatewayTransactionId;
  await payment.save();

  await Order.findByIdAndUpdate(orderId, { paymentStatus: 'paid' });
  return payment;
};

const processRefund = async (orderId, amount, reason) => {
  const payment = await Payment.findOne({ orderId });
  if (!payment) throw new NotFoundError('Payment');
  payment.status = 'refunded';
  payment.refundAmount = amount || payment.amount;
  payment.refundReason = reason;
  payment.refundedAt = new Date();
  await payment.save();
  await Order.findByIdAndUpdate(orderId, { paymentStatus: 'refunded', refundAmount: payment.refundAmount });
  return payment;
};

const getTransactions = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [payments, total] = await Promise.all([
    Payment.find({ customerId: userId }).populate('orderId', 'orderNumber total status').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Payment.countDocuments({ customerId: userId })
  ]);
  return { payments, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { createPayment, verifyPayment, processRefund, getTransactions };
