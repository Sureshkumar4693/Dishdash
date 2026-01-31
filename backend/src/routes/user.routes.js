const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('customer', 'restaurant', 'delivery_partner', 'admin'));

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/addresses', userController.getAddresses);
router.post('/addresses', userController.addAddress);
router.put('/addresses/:id', userController.updateAddress);
router.delete('/addresses/:id', userController.removeAddress);
router.get('/orders', userController.getOrderHistory);
router.delete('/profile', userController.softDelete);
router.post('/gdpr-delete', userController.gdprDelete);

module.exports = router;
