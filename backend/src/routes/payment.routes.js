const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/authenticate');
const { requireAdmin } = require('../middleware/authorize');

router.post('/create', authenticate, paymentController.create);
router.post('/verify', authenticate, paymentController.verify);
router.post('/refund', authenticate, requireAdmin, paymentController.refund);
router.get('/transactions', authenticate, paymentController.getTransactions);

module.exports = router;
