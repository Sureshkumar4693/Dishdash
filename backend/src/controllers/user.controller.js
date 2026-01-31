const userService = require('../services/user.service');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user._id);
    res.success(user, 'Profile retrieved');
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user._id, req.body, { ip: req.ip, userAgent: req.headers['user-agent'] });
    res.success(user.toAuthJSON ? user.toAuthJSON() : user, 'Profile updated');
  } catch (err) {
    next(err);
  }
};

exports.getAddresses = async (req, res, next) => {
  try {
    const profile = await userService.getProfile(req.user._id);
    res.success(profile.addresses || [], 'Addresses retrieved');
  } catch (err) {
    next(err);
  }
};

exports.addAddress = async (req, res, next) => {
  try {
    const address = await userService.addAddress(req.user._id, req.body);
    res.created(address, 'Address added');
  } catch (err) {
    next(err);
  }
};

exports.updateAddress = async (req, res, next) => {
  try {
    const address = await userService.updateAddress(req.user._id, req.params.id, req.body);
    res.success(address, 'Address updated');
  } catch (err) {
    next(err);
  }
};

exports.removeAddress = async (req, res, next) => {
  try {
    const result = await userService.removeAddress(req.user._id, req.params.id);
    res.success(result, 'Address removed');
  } catch (err) {
    next(err);
  }
};

exports.getOrderHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = await userService.getOrderHistory(req.user._id, page, limit);
    res.paginated(result.orders, { page: result.page, limit: result.limit, total: result.total }, 'Orders retrieved');
  } catch (err) {
    next(err);
  }
};

exports.softDelete = async (req, res, next) => {
  try {
    const result = await userService.softDeleteUser(req.user._id, { ip: req.ip, userAgent: req.headers['user-agent'] });
    res.success(result, 'Account deactivated');
  } catch (err) {
    next(err);
  }
};

exports.gdprDelete = async (req, res, next) => {
  try {
    const result = await userService.gdprDelete(req.user._id);
    res.success(result, 'Data deleted');
  } catch (err) {
    next(err);
  }
};
