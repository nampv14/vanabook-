const User = require('../models/User');
const bcrypt = require('bcryptjs');

// GET /api/users — Danh sách user (admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { q, role } = req.query;

    const filter = {};

    if (q) {
      filter.$or = [
        { name:  { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }

    if (role) {
      if (!['user', 'admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Role không hợp lệ. Chấp nhận: user, admin' });
      }
      filter.role = role;
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: users, total: users.length });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id/lock — Khoá / mở khoá tài khoản
exports.toggleLock = async (req, res, next) => {
  try {
    // Không cho tự khoá chính mình
    if (req.params.id === String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Bạn không thể khoá tài khoản của chính mình' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    user.isLocked = !user.isLocked;
    await user.save();

    res.json({
      success: true,
      data: user,
      message: user.isLocked ? `Đã khoá tài khoản "${user.name}"` : `Đã mở khoá tài khoản "${user.name}"`
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    next(error);
  }
};

// PUT /api/users/:id/role — Đổi role
exports.changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    // Validate role
    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role không hợp lệ. Chấp nhận: admin, user' });
    }

    // Không cho tự đổi role chính mình
    if (req.params.id === String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Bạn không thể đổi role của chính mình' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    res.json({
      success: true,
      data: user,
      message: `Đã đổi role của "${user.name}" thành "${role}"`
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    next(error);
  }
};

// PUT /api/users/me/password — Đổi mật khẩu
exports.changePassword = async (req, res, next) => {
  try {
    const { oldPass, newPass, confirmPass } = req.body;

    if (!oldPass || !newPass || !confirmPass) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin' });
    }

    if (newPass.length < 8) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 8 ký tự' });
    }

    if (newPass !== confirmPass) {
      return res.status(400).json({ success: false, message: 'Xác nhận mật khẩu không khớp' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    const isMatch = await bcrypt.compare(oldPass, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Mật khẩu hiện tại không đúng' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPass, salt);
    await user.save();

    res.json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    next(error);
  }
};

// POST /api/users/me/avatar — Upload avatar
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ảnh' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    // Convert buffer to base64 data URL
    const base64 = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${base64}`;

    user.avatar = dataUrl;
    await user.save();

    res.json({ 
      success: true, 
      message: 'Cập nhật ảnh đại diện thành công',
      data: { avatar: user.avatar }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id — Admin xóa user
exports.deleteUser = async (req, res, next) => {
  try {
    // Không cho admin tự xóa chính mình
    if (req.params.id === String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Bạn không thể xóa tài khoản của chính mình' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    res.json({ success: true, message: `Đã xóa tài khoản "${user.name}" thành công` });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }
    next(error);
  }
};

// DELETE /api/users/me — User tự xóa tài khoản
exports.deleteMyAccount = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    res.json({ success: true, message: 'Tài khoản của bạn đã được xóa thành công' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/me/cart — Cập nhật giỏ hàng
exports.syncCart = async (req, res, next) => {
  try {
    const { cart } = req.body;
    if (!Array.isArray(cart)) {
      return res.status(400).json({ success: false, message: 'Dữ liệu giỏ hàng không hợp lệ' });
    }

    const mappedCart = cart.map(item => ({
      book: item.book || item._id || item.id,
      qty: item.qty
    }));

    await User.findByIdAndUpdate(req.user.id, { cart: mappedCart });

    res.json({ success: true, message: 'Đã đồng bộ giỏ hàng' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/me/wishlist — Cập nhật wishlist
exports.syncWishlist = async (req, res, next) => {
  try {
    const { wishlist } = req.body;
    if (!Array.isArray(wishlist)) {
      return res.status(400).json({ success: false, message: 'Dữ liệu wishlist không hợp lệ' });
    }

    await User.findByIdAndUpdate(req.user.id, { wishlist });

    res.json({ success: true, message: 'Đã đồng bộ wishlist' });
  } catch (error) {
    next(error);
  }
};
