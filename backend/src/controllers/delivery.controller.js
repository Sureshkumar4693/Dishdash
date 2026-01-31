const deliveryService = require('../services/delivery.service');

exports.create = async (req, res, next) => {
  try {
    const dp = await deliveryService.create(req.user._id, req.body);
    res.created(dp, 'Delivery partner registered');
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const dp = await deliveryService.getProfile(req.user._id);
    res.success(dp, 'Profile retrieved');
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const dp = await deliveryService.updateProfile(req.user._id, req.body);
    res.success(dp, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

exports.setAvailability = async (req, res, next) => {
  try {
    const dp = await deliveryService.setAvailability(req.user._id, req.body.isAvailable === true);
    res.success(dp, 'Availability updated');
  } catch (err) {
    next(err);
  }
};

exports.updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    const dp = await deliveryService.updateLocation(req.user._id, lat, lng);
    res.success(dp, 'Location updated');
  } catch (err) {
    next(err);
  }
};

exports.getAssignedOrders = async (req, res, next) => {
  try {
    const orders = await deliveryService.getAssignedOrders(req.user._id);
    res.success(orders, 'Orders retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getEarnings = async (req, res, next) => {
  try {
    const result = await deliveryService.getEarnings(req.user._id, req.query.from, req.query.to);
    res.success(result, 'Earnings retrieved');
  } catch (err) {
    next(err);
  }
};

exports.acceptOrder = async (req, res, next) => {
  try {
    const Order = require('../models/Order');
    const { NotFoundError, AuthorizationError } = require('../middleware/errorHandler');
    const order = await Order.findById(req.params.orderId);
    if (!order) return next(new NotFoundError('Order'));
    if (order.deliveryPartnerId && order.deliveryPartnerId.toString() !== req.user._id.toString()) {
      return next(new AuthorizationError('Not assigned to you'));
    }
    order.deliveryPartnerId = req.user._id;
    order.status = 'assigned';
    order.timeline.push({ status: 'assigned', timestamp: new Date(), note: 'Accepted by delivery partner' });
    await order.save();
    res.success(order, 'Order accepted');
  } catch (err) {
    next(err);
  }
};
