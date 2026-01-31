const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Rating = require('../models/Rating');
const { NotFoundError, AuthorizationError } = require('../middleware/errorHandler');

const create = async (data, ownerId) => {
  const restaurant = await Restaurant.create({ ...data, ownerId });
  return restaurant;
};

const getById = async (id, populate = []) => {
  const restaurant = await Restaurant.findOne({ _id: id, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  return restaurant;
};

const getByOwner = async (ownerId) => {
  const restaurant = await Restaurant.findOne({ ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  return restaurant;
};

const update = async (id, ownerId, data) => {
  const restaurant = await Restaurant.findOne({ _id: id, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  Object.assign(restaurant, data);
  await restaurant.save();
  return restaurant;
};

const list = async (filters = {}, page = 1, limit = 20) => {
  const query = { deletedAt: null, isActive: true };
  if (filters.cuisine) query.cuisine = { $in: [filters.cuisine] };
  if (filters.isOpen !== undefined) query.isOpen = filters.isOpen;
  if (filters.search) query.$or = [{ name: new RegExp(filters.search, 'i') }, { cuisine: new RegExp(filters.search, 'i') }];
  if (filters.minRating) query.rating = { $gte: parseFloat(filters.minRating) };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Restaurant.find(query).sort({ rating: -1, name: 1 }).skip(skip).limit(limit),
    Restaurant.countDocuments(query)
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
};

const search = async (query, location, page = 1, limit = 20) => {
  const filter = { deletedAt: null, isActive: true };
  if (query) filter.$or = [{ name: new RegExp(query, 'i') }, { cuisine: new RegExp(query, 'i') }];
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Restaurant.find(filter).sort({ rating: -1 }).skip(skip).limit(limit),
    Restaurant.countDocuments(filter)
  ]);
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
};

const getMenu = async (restaurantId) => {
  const items = await MenuItem.find({ restaurantId, deletedAt: null }).sort({ category: 1, name: 1 });
  return items;
};

const addMenuItem = async (restaurantId, ownerId, data) => {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  const item = await MenuItem.create({ ...data, restaurantId });
  return item;
};

const updateMenuItem = async (restaurantId, ownerId, itemId, data) => {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  const item = await MenuItem.findOneAndUpdate(
    { _id: itemId, restaurantId },
    data,
    { new: true, runValidators: true }
  );
  if (!item) throw new NotFoundError('Menu item');
  return item;
};

const deleteMenuItem = async (restaurantId, ownerId, itemId) => {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');
  const item = await MenuItem.findOneAndUpdate(
    { _id: itemId, restaurantId },
    { deletedAt: new Date() },
    { new: true }
  );
  if (!item) throw new NotFoundError('Menu item');
  return { message: 'Item removed' };
};

const setAvailability = async (restaurantId, ownerId, isOpen) => {
  const restaurant = await getById(restaurantId);
  if (restaurant.ownerId.toString() !== ownerId.toString()) throw new AuthorizationError('Not owner');
  restaurant.isOpen = isOpen;
  await restaurant.save();
  return restaurant;
};

const getDashboard = async (restaurantId, ownerId) => {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');

  const [todayOrders, pendingOrders, totalRevenue] = await Promise.all([
    Order.countDocuments({ restaurantId, createdAt: { $gte: new Date().setHours(0, 0, 0, 0) } }),
    Order.countDocuments({ restaurantId, status: { $in: ['pending', 'confirmed', 'preparing'] } }),
    Order.aggregate([{ $match: { restaurantId: restaurant._id, status: 'delivered', paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);

  return {
    restaurant: { name: restaurant.name, isOpen: restaurant.isOpen },
    todayOrders,
    pendingOrders,
    totalRevenue: totalRevenue[0]?.total || 0
  };
};

const getRatings = async (restaurantId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [ratings, total] = await Promise.all([
    Rating.find({ restaurantId }).populate('customerId', 'firstName lastName').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Rating.countDocuments({ restaurantId })
  ]);
  return { ratings, total, page, limit, pages: Math.ceil(total / limit) };
};

const getAnalytics = async (restaurantId, ownerId, fromDate, toDate) => {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId, deletedAt: null });
  if (!restaurant) throw new NotFoundError('Restaurant');

  const match = { restaurantId: restaurant._id, status: 'delivered' };
  if (fromDate) match.createdAt = match.createdAt || {};
  if (fromDate) match.createdAt.$gte = new Date(fromDate);
  if (toDate) match.createdAt = match.createdAt || {};
  if (toDate) match.createdAt.$lte = new Date(toDate);

  const analytics = await Order.aggregate([
    { $match: match },
    { $group: { _id: null, totalOrders: { $sum: 1 }, totalRevenue: { $sum: '$total' }, avgOrderValue: { $avg: '$total' } } }
  ]);

  return analytics[0] || { totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 };
};

module.exports = {
  create,
  getById,
  getByOwner,
  update,
  list,
  search,
  getMenu,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  setAvailability,
  getDashboard,
  getRatings,
  getAnalytics
};
