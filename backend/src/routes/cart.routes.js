const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('customer'));

router.get('/', cartController.getCart);
router.post('/items', cartController.addItem);
router.put('/items/:index', cartController.updateItem);
router.delete('/items/:index', cartController.removeItem);
router.delete('/', cartController.clearCart);
router.get('/summary', cartController.getSummary);

module.exports = router;
