const express = require('express');
const router = express.Router();
const { subscribe } = require('../controllers/subscriberController');

// POST /api/subscribers — Đăng ký nhận ưu đãi
router.post('/', subscribe);

module.exports = router;
