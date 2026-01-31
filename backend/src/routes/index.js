const express = require('express');
const router = express.Router();

// Health check route
router.get('/health', (req, res) => {
  res.success({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  }, 'Health check successful');
});

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/restaurants', require('./restaurant.routes'));
router.use('/cart', require('./cart.routes'));
router.use('/orders', require('./order.routes'));
router.use('/delivery-partners', require('./delivery.routes'));
router.use('/payments', require('./payment.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/ratings', require('./rating.routes'));

module.exports = router;
