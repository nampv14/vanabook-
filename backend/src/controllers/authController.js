const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendWelcomeEmail, sendResetPasswordEmail } = require('../utils/emailService');

// Helper: Validate password strength (min 8 chars)
const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return 'Mật khẩu phải có ít nhất 8 ký tự';
  }
  return null;
};

// Helper: Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate request
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ thông tin' });
    }

    // Validate password (min 8 characters)
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, message: 'Email không đúng định dạng' });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'Email đã tồn tại' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    // Remove password from response
    user.password = undefined;

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (emailError) {
      console.error('[AUTH] Lỗi khi gửi email chào mừng:', emailError);
    }

    res.status(201).json({
      success: true,
      data: {
        token,
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

// login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp email và mật khẩu' });
    }

    // Find user and select password (since we might want to ensure we get it if not selected by default)
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Thông tin đăng nhập không hợp lệ' });
    }

    if (user.isLocked) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khóa' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Thông tin đăng nhập không hợp lệ' });
    }

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    user.password = undefined;

    res.status(200).json({
      success: true,
      data: {
        token,
        user
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/verify - Verify JWT token validity
exports.verifyToken = async (req, res, next) => {
  try {
    // Token is validated by verifyToken middleware in auth.js
    // This endpoint returns user data if token is still valid
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('cart.book')
      .populate('wishlist');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
    }
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password - Request password reset
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Generic response to prevent email enumeration attacks
      return res.json({ success: true, message: 'Nếu email tồn tại, link reset đã được gửi' });
    }

    // Generate reset token (random 32 bytes)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Store hashed token and expiry (2 hours)
    user.passwordResetToken = resetTokenHash;
    user.passwordResetExpires = new Date(Date.now() + 2 * 60 * 60 * 1000);
    await user.save();

    // Build reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
    
    try {
      await sendResetPasswordEmail(user.email, resetUrl);
    } catch (emailError) {
      console.error('[AUTH] Lỗi khi gửi email reset password:', emailError);
    }

    res.json({ success: true, message: 'Nếu email tồn tại, link reset đã được gửi' });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password - Reset password with token
exports.resetPassword = async (req, res, next) => {
  try {
    const { resetToken, password } = req.body;

    if (!resetToken || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp token và mật khẩu mới' });
    }

    // Validate new password
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    // Hash the reset token to match stored version
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Find user with valid reset token (not expired)
    const user = await User.findOne({
      passwordResetToken: resetTokenHash,
      passwordResetExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Mật khẩu đã được cập nhật thành công' });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/google/callback & /api/auth/facebook/callback
exports.oauthCallback = async (req, res, next) => {
  try {
    const user = req.user;
    
    if (!user) {
      return res.redirect('http://localhost:5173/auth?error=oauth_failed');
    }

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    // Redirect back to frontend with token
    res.redirect(`http://localhost:5173/oauth-callback?token=${token}`);
  } catch (error) {
    console.error('[AUTH] Lỗi trong OAuth Callback:', error);
    res.redirect('http://localhost:5173/auth?error=oauth_error');
  }
};
