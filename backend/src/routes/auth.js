const express = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, verifyToken, forgotPassword, resetPassword } = require('../controllers/authController');
const { verifyToken: verifyTokenMiddleware } = require('../middleware/auth');

const router = express.Router();

// Rate limiter for register (5 attempts per 15 minutes per IP)
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: { success: false, message: 'Đã quá số lần thử đăng ký. Vui lòng thử lại sau 15 phút' },
  skip: (req) => process.env.NODE_ENV !== 'production' // Skip in non-production environment
});

// Public routes
router.post('/register', registerLimiter, register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

const passport = require('passport');

// Protected routes
router.get('/verify', verifyTokenMiddleware, verifyToken);

// OAuth Routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', 
  passport.authenticate('google', { session: false, failureRedirect: 'http://localhost:5173/auth?error=oauth_failed' }), 
  require('../controllers/authController').oauthCallback
);



module.exports = router;
