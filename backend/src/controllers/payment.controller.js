const paymentService = require('../services/payment.service');

exports.create = async (req, res, next) => {
  try {
    const { orderId, paymentMethod } = req.body;
    const payment = await paymentService.createPayment(orderId, req.user._id, paymentMethod || 'cod');
    res.success({ payment, clientSecret: null }, 'Payment initiated'); // Integrate Razorpay/Stripe client secret here
  } catch (err) {
    next(err);
  }
};

exports.verify = async (req, res, next) => {
  try {
    const { orderId, gatewayTransactionId } = req.body;
    const payment = await paymentService.verifyPayment(orderId, req.user._id, gatewayTransactionId);
    res.success(payment, 'Payment verified');
  } catch (err) {
    next(err);
  }
};

exports.refund = async (req, res, next) => {
  try {
    const { orderId, amount, reason } = req.body;
    const payment = await paymentService.processRefund(orderId, amount, reason);
    res.success(payment, 'Refund processed');
  } catch (err) {
    next(err);
  }
};

exports.getTransactions = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await paymentService.getTransactions(req.user._id, page, limit);
    res.paginated(result.payments, { page: result.page, limit: result.limit, total: result.total }, 'Transactions retrieved');
  } catch (err) {
    next(err);
  }
};
