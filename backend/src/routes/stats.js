const express = require('express');
const { getOverview, getRevenue, getTopBooks } = require('../controllers/statsController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Tất cả stats endpoints chỉ dành cho admin
router.use(verifyToken, verifyAdmin);

router.get('/overview',  getOverview);
router.get('/revenue',   getRevenue);
router.get('/top-books', getTopBooks);

module.exports = router;
