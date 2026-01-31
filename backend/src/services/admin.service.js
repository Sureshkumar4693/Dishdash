const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

const getDashboard = async () => {
  const [userCount, restaurantCount, orderCount, revenue] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    Restaurant.countDocuments({ deletedAt: null }),
    Order.countDocuments({}),
    Order.aggregate([{ $match: { status: 'delivered', paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  return {
    users: userCount,
    restaurants: restaurantCount,
    orders: orderCount,
    revenue: revenue[0]?.total || 0
  };
};

const getUsers = async (page = 1, limit = 20, filters = {}) => {
  const query = { deletedAt: null };
  if (filters.role) query.role = filters.role;
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query)
  ]);
  return { users, total, page, limit, pages: Math.ceil(total / limit) };
};

const approveRestaurant = async (restaurantId) => {
  const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, { isVerified: true }, { new: true });
  if (!restaurant) throw new Error('Restaurant not found');
  return restaurant;
};

const getOrders = async (page = 1, limit = 20, filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(query).populate('customerId', 'firstName lastName email').populate('restaurantId', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(query)
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
};

const getRevenueReport = async (fromDate, toDate) => {
  const match = { status: 'delivered', paymentStatus: 'paid' };
  if (fromDate) match.createdAt = match.createdAt || {};
  if (fromDate) match.createdAt.$gte = new Date(fromDate);
  if (toDate) match.createdAt = match.createdAt || {};
  if (toDate) match.createdAt.$lte = new Date(toDate);
  const result = await Order.aggregate([
    { $match: match },
    { $group: { _id: null, totalRevenue: { $sum: '$total' }, orderCount: { $sum: 1 } } }
  ]);
  return result[0] || { totalRevenue: 0, orderCount: 0 };
};

module.exports = { getDashboard, getUsers, approveRestaurant, getOrders, getRevenueReport };
