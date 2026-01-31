const orderService = require('../services/order.service');
const userService = require('../services/user.service');

exports.placeOrder = async (req, res, next) => {
  try {
    const { deliveryAddressId, paymentMethod, promoCode, scheduledFor } = req.body;
    const profile = await userService.getProfile(req.user._id);
    const address = profile.addresses?.id(deliveryAddressId) || profile.addresses?.[0];
    if (!address) return next(require('../middleware/errorHandler').ValidationError('Address required'));
    const addressSnapshot = {
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      coordinates: address.coordinates
    };
    const order = await orderService.placeOrder(req.user._id, { deliveryAddressId, paymentMethod, promoCode, scheduledFor }, addressSnapshot);
    res.created(order, 'Order placed');
  } catch (err) {
    next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user._id, req.user.role);
    res.success(order, 'Order retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    let restaurantId = null;
    if (req.user.role === 'restaurant') {
      const Restaurant = require('../models/Restaurant');
      const r = await Restaurant.findOne({ ownerId: req.user._id });
      restaurantId = r ? r._id : null;
    }
    const result = await orderService.getOrderHistory(req.user._id, req.user.role, req.query, page, limit, restaurantId);
    res.paginated(result.orders, { page: result.page, limit: result.limit, total: result.total }, 'Orders retrieved');
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const order = await orderService.updateStatus(req.params.id, status, req.user._id, req.user.role, note);
    res.success(order, 'Status updated');
  } catch (err) {
    next(err);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.user._id, req.body.reason);
    res.success(order, 'Order cancelled');
  } catch (err) {
    next(err);
  }
};
