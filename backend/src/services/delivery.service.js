const DeliveryPartner = require('../models/DeliveryPartner');
const Order = require('../models/Order');
const User = require('../models/User');
const { NotFoundError } = require('../middleware/errorHandler');

const create = async (userId, data) => {
  const existing = await DeliveryPartner.findOne({ userId });
  if (existing) throw new Error('Already registered as delivery partner');
  const dp = await DeliveryPartner.create({ userId, ...data });
  return dp;
};

const getProfile = async (userId) => {
  const dp = await DeliveryPartner.findOne({ userId }).populate('userId', 'firstName lastName email phone');
  if (!dp) throw new NotFoundError('Delivery partner profile');
  return dp;
};

const updateProfile = async (userId, data) => {
  const dp = await DeliveryPartner.findOneAndUpdate({ userId }, data, { new: true });
  if (!dp) throw new NotFoundError('Delivery partner');
  return dp;
};

const setAvailability = async (userId, isAvailable) => {
  const dp = await DeliveryPartner.findOne({ userId });
  if (!dp) throw new NotFoundError('Delivery partner');
  dp.isAvailable = isAvailable;
  await dp.save();
  return dp;
};

const updateLocation = async (userId, lat, lng) => {
  const dp = await DeliveryPartner.findOne({ userId });
  if (!dp) throw new NotFoundError('Delivery partner');
  dp.currentLocation = { coordinates: { lat, lng }, updatedAt: new Date() };
  await dp.save();
  return dp;
};

const getAssignedOrders = async (userId) => {
  const orders = await Order.find({
    deliveryPartnerId: userId,
    status: { $in: ['assigned', 'picked_up', 'on_the_way'] }
  }).populate('restaurantId', 'name address').populate('customerId', 'firstName lastName');
  return orders;
};

const getEarnings = async (userId, fromDate, toDate) => {
  const match = { deliveryPartnerId: userId, status: 'delivered' };
  if (fromDate) match.createdAt = match.createdAt || {};
  if (fromDate) match.createdAt.$gte = new Date(fromDate);
  if (toDate) match.createdAt = match.createdAt || {};
  if (toDate) match.createdAt.$lte = new Date(toDate);
  const result = await Order.aggregate([
    { $match: match },
    { $group: { _id: null, count: { $sum: 1 }, totalEarnings: { $sum: '$deliveryFee' } } }
  ]);
  return result[0] || { count: 0, totalEarnings: 0 };
};

const assignOrder = async (orderId, deliveryPartnerId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');
  if (order.status !== 'ready') throw new Error('Order not ready for assignment');
  const dp = await DeliveryPartner.findOne({ userId: deliveryPartnerId, isAvailable: true });
  if (!dp) throw new NotFoundError('Available delivery partner');
  order.deliveryPartnerId = deliveryPartnerId;
  order.status = 'assigned';
  order.timeline.push({ status: 'assigned', timestamp: new Date(), note: 'Assigned to delivery partner' });
  await order.save();
  return order;
};

module.exports = {
  create,
  getProfile,
  updateProfile,
  setAvailability,
  updateLocation,
  getAssignedOrders,
  getEarnings,
  assignOrder
};
