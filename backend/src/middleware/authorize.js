const { AuthorizationError } = require('./errorHandler');

const ROLES = ['customer', 'restaurant', 'delivery_partner', 'admin'];

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AuthorizationError('Authentication required'));
    }
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return next(new AuthorizationError('Insufficient permissions'));
    }
    next();
  };
};

const isAdmin = authorize('admin');
const isRestaurant = authorize('restaurant');
const isDeliveryPartner = authorize('delivery_partner');
const isCustomer = authorize('customer');

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AuthorizationError('Admin access required'));
  }
  next();
};

const sameUserOrAdmin = (paramId = 'id') => {
  return (req, res, next) => {
    const resourceUserId = req.params[paramId] || req.params.userId;
    if (req.user.role === 'admin') return next();
    if (resourceUserId && resourceUserId === req.user._id.toString()) return next();
    next(new AuthorizationError('Access denied'));
  };
};

module.exports = {
  authorize,
  isAdmin,
  isRestaurant,
  isDeliveryPartner,
  isCustomer,
  requireAdmin,
  sameUserOrAdmin,
  ROLES
};
