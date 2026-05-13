const express = require('express');
const router = express.Router();
const { createReview, getBookReviews, getMyReviews } = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, createReview);
router.get('/me', verifyToken, getMyReviews);
router.get('/book/:bookId', getBookReviews);

module.exports = router;
