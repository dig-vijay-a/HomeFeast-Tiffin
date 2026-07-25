const express = require('express');
const { createReview, getCookReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createReview);
router.get('/cook/:cookId', getCookReviews);

module.exports = router;
