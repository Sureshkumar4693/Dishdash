const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/authenticate');
const { requireAdmin } = require('../middleware/authorize');

router.use(authenticate);
router.use(requireAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.post('/restaurants/:id/approve', adminController.approveRestaurant);
router.get('/orders', adminController.getOrders);
router.get('/reports/revenue', adminController.getRevenueReport);

module.exports = router;
