const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurant.controller');
const { authenticate, optionalAuth } = require('../middleware/authenticate');
const { authorize, requireAdmin } = require('../middleware/authorize');

// Public
router.get('/', restaurantController.list);
router.get('/search', restaurantController.search);
router.get('/:id', restaurantController.getById);
router.get('/:id/menu', restaurantController.getMenu);
router.get('/:id/ratings', restaurantController.getRatings);

// Restaurant owner only
router.post('/', authenticate, authorize('restaurant', 'admin'), restaurantController.create);
router.get('/my/restaurant', authenticate, authorize('restaurant'), restaurantController.getMyRestaurant);
router.put('/:id', authenticate, authorize('restaurant', 'admin'), restaurantController.update);
router.patch('/:id/availability', authenticate, authorize('restaurant'), restaurantController.setAvailability);
router.get('/:id/dashboard', authenticate, authorize('restaurant'), restaurantController.getDashboard);
router.get('/:id/analytics', authenticate, authorize('restaurant'), restaurantController.getAnalytics);

router.post('/:id/menu', authenticate, authorize('restaurant'), restaurantController.addMenuItem);
router.put('/:id/menu/:itemId', authenticate, authorize('restaurant'), restaurantController.updateMenuItem);
router.delete('/:id/menu/:itemId', authenticate, authorize('restaurant'), restaurantController.deleteMenuItem);

module.exports = router;
