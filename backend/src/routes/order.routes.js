const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

router.post('/', authorize('customer'), orderController.placeOrder);
router.get('/', orderController.getMyOrders);
router.get('/:id', orderController.getOrder);
router.put('/:id/status', authorize('restaurant', 'delivery_partner', 'admin'), orderController.updateStatus);
router.post('/:id/cancel', authorize('customer', 'admin'), orderController.cancelOrder);

module.exports = router;
