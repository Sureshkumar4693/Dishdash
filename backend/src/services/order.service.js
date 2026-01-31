const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const Restaurant = require('../models/Restaurant');
const { NotFoundError } = require('../middleware/errorHandler');

const TAX_RATE = 0.05;
const DELIVERY_FEE_PER_KM = 5;

const calculateOrder = (items, deliveryAddress, restaurant, promoDiscount = 0) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const deliveryFee = Math.min(50, Math.round((restaurant.deliveryFee || 0) + 20));
  const total = Math.max(0, subtotal + tax + deliveryFee - promoDiscount);
  return { subtotal, tax, deliveryFee, discount: promoDiscount, total };
};

const placeOrder = async (userId, { deliveryAddressId, paymentMethod, promoCode, scheduledFor }, addressSnapshot) => {
  const cart = await Cart.findOne({ userId }).populate('items.menuItemId');
  if (!cart || !cart.items.length) throw new NotFoundError('Cart is empty');

  const restaurantId = cart.items[0].restaurantId?._id || cart.items[0].restaurantId;
  if (!restaurantId) throw new NotFoundError('Restaurant');
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw new NotFoundError('Restaurant');

  const orderItems = cart.items.map(i => ({
    menuItemId: i.menuItemId?._id || i.menuItemId,
    name: i.menuItemId?.name || i.name,
    quantity: i.quantity,
    price: i.price,
    variant: i.variant,
    addons: i.addons || [],
    subtotal: i.price * i.quantity
  }));

  const { subtotal, tax, deliveryFee, discount, total } = calculateOrder(
    orderItems,
    addressSnapshot,
    restaurant,
    promoCode ? (subtotal * 0.1) : 0
  );

  const orderNumber = Order.generateOrderNumber();
  const order = await Order.create({
    orderNumber,
    customerId: userId,
    restaurantId,
    items: orderItems,
    subtotal,
    tax,
    deliveryFee,
    discount,
    total,
    paymentMethod: paymentMethod || 'cod',
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
    status: 'pending',
    deliveryAddress: addressSnapshot,
    restaurantAddress: restaurant.address,
    estimatedPrepTime: restaurant.estimatedPrepTime || 30,
    timeline: [{ status: 'pending', timestamp: new Date(), note: 'Order placed' }],
    scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined
  });

  await Payment.create({
    orderId: order._id,
    customerId: userId,
    amount: total,
    paymentMethod: paymentMethod || 'cod',
    paymentGateway: paymentMethod === 'cod' ? 'cod' : 'razorpay',
    status: 'pending'
  });

  cart.items = [];
  await cart.save();

  return order;
};

const getOrderById = async (orderId, userId, role) => {
  const order = await Order.findById(orderId).populate('restaurantId', 'name logo address').populate('deliveryPartnerId', 'firstName lastName');
  if (!order) throw new NotFoundError('Order');
  const canAccess =
    role === 'admin' ||
    order.customerId.toString() === userId.toString() ||
    order.restaurantId?.ownerId?.toString() === userId ||
    order.deliveryPartnerId?._id?.toString() === userId;
  if (!canAccess) throw new NotFoundError('Order');
  return order;
};

const updateStatus = async (orderId, status, userId, role, note) => {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');
  order.status = status;
  order.timeline.push({ status, timestamp: new Date(), note: note || '' });
  if (status === 'delivered') order.actualDeliveryTime = new Date();
  await order.save();
  return order;
};

const cancelOrder = async (orderId, userId, reason) => {
  const order = await Order.findById(orderId);
  if (!order) throw new NotFoundError('Order');
  if (order.customerId.toString() !== userId.toString()) throw new NotFoundError('Order');
  if (!['pending', 'confirmed'].includes(order.status)) throw new Error('Order cannot be cancelled');
  order.status = 'cancelled';
  order.cancellationReason = reason;
  order.timeline.push({ status: 'cancelled', timestamp: new Date(), note: reason });
  await order.save();
  return order;
};

const getOrderHistory = async (userId, role, filters, page = 1, limit = 20, restaurantId = null) => {
  const query = {};
  if (role === 'customer') query.customerId = userId;
  if (role === 'restaurant') query.restaurantId = restaurantId || userId;
  if (role === 'delivery_partner') query.deliveryPartnerId = userId;
  if (filters.status) query.status = filters.status;
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('restaurantId', 'name logo'),
    Order.countDocuments(query)
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = {
  placeOrder,
  getOrderById,
  updateStatus,
  cancelOrder,
  getOrderHistory,
  calculateOrder
};
