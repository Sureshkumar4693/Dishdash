const restaurantService = require('../services/restaurant.service');
const { requireAdmin, authorize } = require('../middleware/authorize');

exports.create = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.create(req.body, req.user._id);
    res.created(restaurant, 'Restaurant created');
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getById(req.params.id);
    res.success(restaurant, 'Restaurant retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getMyRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getByOwner(req.user._id);
    res.success(restaurant, 'Restaurant retrieved');
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id || (await restaurantService.getByOwner(req.user._id))._id;
    const restaurant = await restaurantService.update(id, req.user._id, req.body);
    res.success(restaurant, 'Restaurant updated');
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await restaurantService.list(req.query, page, limit);
    res.paginated(result.items, { page: result.page, limit: result.limit, total: result.total }, 'Restaurants retrieved');
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { q, lat, lng, radius } = req.query;
    const location = (lat && lng) ? { lat: parseFloat(lat), lng: parseFloat(lng), radius: parseFloat(radius) || 10 } : null;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await restaurantService.search(q, location, page, limit);
    res.paginated(result.items, { page: result.page, limit: result.limit, total: result.total }, 'Search results');
  } catch (err) {
    next(err);
  }
};

exports.getMenu = async (req, res, next) => {
  try {
    const items = await restaurantService.getMenu(req.params.id);
    res.success(items, 'Menu retrieved');
  } catch (err) {
    next(err);
  }
};

exports.addMenuItem = async (req, res, next) => {
  try {
    const item = await restaurantService.addMenuItem(req.params.id, req.user._id, req.body);
    res.created(item, 'Menu item added');
  } catch (err) {
    next(err);
  }
};

exports.updateMenuItem = async (req, res, next) => {
  try {
    const item = await restaurantService.updateMenuItem(req.params.id, req.user._id, req.params.itemId, req.body);
    res.success(item, 'Menu item updated');
  } catch (err) {
    next(err);
  }
};

exports.deleteMenuItem = async (req, res, next) => {
  try {
    const result = await restaurantService.deleteMenuItem(req.params.id, req.user._id, req.params.itemId);
    res.success(result, 'Menu item removed');
  } catch (err) {
    next(err);
  }
};

exports.setAvailability = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.setAvailability(req.params.id, req.user._id, req.body.isOpen === true);
    res.success(restaurant, 'Availability updated');
  } catch (err) {
    next(err);
  }
};

exports.getDashboard = async (req, res, next) => {
  try {
    const id = req.params.id || (await restaurantService.getByOwner(req.user._id))._id;
    const dashboard = await restaurantService.getDashboard(id, req.user._id);
    res.success(dashboard, 'Dashboard retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getRatings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await restaurantService.getRatings(req.params.id, page, limit);
    res.paginated(result.ratings, { page: result.page, limit: result.limit, total: result.total }, 'Ratings retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const id = req.params.id || (await restaurantService.getByOwner(req.user._id))._id;
    const analytics = await restaurantService.getAnalytics(id, req.user._id, req.query.from, req.query.to);
    res.success(analytics, 'Analytics retrieved');
  } catch (err) {
    next(err);
  }
};
