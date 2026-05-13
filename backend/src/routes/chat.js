const express = require('express');
const { chat, feedback } = require('../controllers/chatController');

const router = express.Router();

// Chat endpoint
router.post('/message', chat);

// Feedback endpoint
router.post('/feedback', feedback);

module.exports = router;
