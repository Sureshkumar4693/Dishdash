const Rating = require('../models/Rating');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const { NotFoundError } = require('../middleware/errorHandler');

exports.create = async (req, res, next) => {
  try {
    const { orderId, restaurantRating, restaurantComment, deliveryRating, deliveryComment } = req.body;
    const order = await Order.findById(orderId).populate('restaurantId deliveryPartnerId');
    if (!order) return next(new NotFoundError('Order'));
    if (order.customerId.toString() !== req.user._id.toString()) return next(new NotFoundError('Order'));
    if (order.status !== 'delivered') return next(new Error('Order not delivered yet'));

    let rating = await Rating.findOne({ orderId });
    if (rating) return next(new Error('Already rated'));

    rating = await Rating.create({
      orderId,
      customerId: req.user._id,
      restaurantId: order.restaurantId?._id,
      deliveryPartnerId: order.deliveryPartnerId?._id || order.deliveryPartnerId,
      restaurantRating,
      restaurantComment,
      deliveryRating,
      deliveryComment
    });

    if (restaurantRating && order.restaurantId) {
      const stats = await Rating.aggregate([
        { $match: { restaurantId: order.restaurantId._id } },
        { $group: { _id: null, avg: { $avg: '$restaurantRating' }, count: { $sum: 1 } } }
      ]);
      if (stats[0]) {
        await Restaurant.findByIdAndUpdate(order.restaurantId._id, {
          rating: Math.round(stats[0].avg * 10) / 10,
          totalRatings: stats[0].count
        });
      }
    }

    res.created(rating, 'Rating submitted');
  } catch (err) {
    next(err);
  }
};
