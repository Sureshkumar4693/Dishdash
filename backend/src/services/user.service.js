const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const Order = require('../models/Order');
const { NotFoundError } = require('../middleware/errorHandler');

const getProfile = async (userId) => {
  const user = await User.findById(userId).select('-password -emailVerificationToken -passwordResetToken -otp');
  if (!user || user.deletedAt) throw new NotFoundError('User');
  return user;
};

const updateProfile = async (userId, data, auditMeta = {}) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');

  const allowed = ['firstName', 'lastName', 'phone', 'profileImage', 'preferences'];
  const changes = {};
  allowed.forEach(f => {
    if (data[f] !== undefined) {
      changes[f] = data[f];
      user[f] = data[f];
    }
  });
  await user.save();

  if (Object.keys(changes).length && auditMeta.ip) {
    await AuditLog.create({
      userId: user._id,
      action: 'update',
      resource: 'User',
      resourceId: user._id,
      changes,
      ipAddress: auditMeta.ip,
      userAgent: auditMeta.userAgent
    });
  }
  return user;
};

const addAddress = async (userId, address) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');
  if (address.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }
  user.addresses.push(address);
  await user.save();
  return user.addresses[user.addresses.length - 1];
};

const updateAddress = async (userId, addressId, data) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');
  const addr = user.addresses.id(addressId);
  if (!addr) throw new NotFoundError('Address');
  if (data.isDefault) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }
  Object.assign(addr, data);
  await user.save();
  return addr;
};

const removeAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');
  user.addresses.pull(addressId);
  await user.save();
  return { message: 'Address removed' };
};

const getOrderHistory = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find({ customerId: userId, deletedAt: null }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('restaurantId', 'name logo rating'),
    Order.countDocuments({ customerId: userId, deletedAt: null })
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
};

const softDeleteUser = async (userId, auditMeta = {}) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');
  user.deletedAt = new Date();
  user.isActive = false;
  await user.save();
  await AuditLog.create({
    userId: user._id,
    action: 'soft_delete',
    resource: 'User',
    resourceId: user._id,
    ipAddress: auditMeta.ip,
    userAgent: auditMeta.userAgent
  });
  return { message: 'Account deactivated' };
};

const gdprDelete = async (userId) => {
  const user = await User.findById(userId);
  if (!user || user.deletedAt) throw new NotFoundError('User');
  user.deletedAt = new Date();
  user.isActive = false;
  user.email = `deleted_${user._id}@deleted.local`;
  user.phone = null;
  user.firstName = 'Deleted';
  user.lastName = 'User';
  user.profileImage = null;
  user.addresses = [];
  user.devices = [];
  user.password = undefined;
  await user.save();
  return { message: 'Data deleted per GDPR request' };
};

module.exports = {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  removeAddress,
  getOrderHistory,
  softDeleteUser,
  gdprDelete
};
