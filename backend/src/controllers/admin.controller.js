const adminService = require('../services/admin.service');

exports.getDashboard = async (req, res, next) => {
  try {
    const dashboard = await adminService.getDashboard();
    res.success(dashboard, 'Dashboard retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await adminService.getUsers(page, limit, req.query);
    res.paginated(result.users, { page: result.page, limit: result.limit, total: result.total }, 'Users retrieved');
  } catch (err) {
    next(err);
  }
};

exports.approveRestaurant = async (req, res, next) => {
  try {
    const restaurant = await adminService.approveRestaurant(req.params.id);
    res.success(restaurant, 'Restaurant approved');
  } catch (err) {
    next(err);
  }
};

exports.getOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await adminService.getOrders(page, limit, req.query);
    res.paginated(result.orders, { page: result.page, limit: result.limit, total: result.total }, 'Orders retrieved');
  } catch (err) {
    next(err);
  }
};

exports.getRevenueReport = async (req, res, next) => {
  try {
    const report = await adminService.getRevenueReport(req.query.from, req.query.to);
    res.success(report, 'Revenue report');
  } catch (err) {
    next(err);
  }
};
