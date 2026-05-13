const express = require('express');
const router = express.Router();
const {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
  replyContact,
  getMyContacts
} = require('../controllers/contactController');

const { verifyToken, verifyAdmin, optionalAuth } = require('../middleware/auth');

// GET /api/contacts/my - User xem tin nhắn của mình (đặt TRƯỚC /:id để tránh conflict)
router.get('/my', verifyToken, getMyContacts);

// POST /api/contacts - Public, gắn userId nếu đã đăng nhập
router.post('/', optionalAuth, createContact);

// GET /api/contacts - Admin only
router.get('/', verifyToken, verifyAdmin, getContacts);

// PUT /api/contacts/:id/reply - Admin trả lời
router.put('/:id/reply', verifyToken, verifyAdmin, replyContact);

// PUT /api/contacts/:id/status - Admin only
router.put('/:id/status', verifyToken, verifyAdmin, updateContactStatus);

// DELETE /api/contacts/:id - Admin only
router.delete('/:id', verifyToken, verifyAdmin, deleteContact);

module.exports = router;
