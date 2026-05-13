const express = require('express');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById
} = require('../controllers/orderController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// ── User (đã đăng nhập) ──────────────────────────────────────────────────────
router.post('/', verifyToken, createOrder);
router.get('/my-orders', verifyToken, getMyOrders);

// ── Admin ────────────────────────────────────────────────────────────────────
// Lưu ý: /my-orders phải khai báo TRƯỚC /:id để tránh bị bắt nhầm
router.get('/', verifyToken, verifyAdmin, getAllOrders);
router.get('/:id', verifyToken, verifyAdmin, getOrderById);
router.put('/:id/status', verifyToken, verifyAdmin, updateOrderStatus);

module.exports = router;

