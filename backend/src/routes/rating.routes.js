const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/rating.controller');
const { authenticate } = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.post('/', authenticate, authorize('customer'), ratingController.create);

module.exports = router;
