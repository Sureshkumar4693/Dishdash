const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/delivery.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('delivery_partner', 'admin'));

router.post('/', deliveryController.create);
router.get('/profile', deliveryController.getProfile);
router.put('/profile', deliveryController.updateProfile);
router.patch('/availability', deliveryController.setAvailability);
router.put('/location', deliveryController.updateLocation);
router.get('/orders', deliveryController.getAssignedOrders);
router.get('/earnings', deliveryController.getEarnings);
router.post('/orders/:orderId/accept', deliveryController.acceptOrder);

module.exports = router;
