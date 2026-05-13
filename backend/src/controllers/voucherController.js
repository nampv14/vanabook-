const Voucher = require('../models/Voucher');

// ─── HELPER ──────────────────────────────────────────────────────────────────

/**
 * Tính số tiền được giảm thực tế dựa theo type voucher
 * @returns { discountOnPrice, discountOnShip }
 */
function calcDiscount(voucher, cartTotal, shippingFee = 25000) {
  let discountOnPrice = 0;
  let discountOnShip = 0;

  if (voucher.type === 'percent') {
    discountOnPrice = Math.round((cartTotal * voucher.discountPercent) / 100);
    if (voucher.maxDiscount && discountOnPrice > voucher.maxDiscount) {
      discountOnPrice = voucher.maxDiscount;
    }
  } else if (voucher.type === 'fixed') {
    discountOnPrice = Math.min(voucher.discountAmount, cartTotal);
  } else if (voucher.type === 'freeship') {
    discountOnShip = shippingFee;
  }

  return { discountOnPrice, discountOnShip };
}

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

// POST /api/vouchers — tạo voucher mới
exports.createVoucher = async (req, res, next) => {
  try {
    const {
      code, type, discountPercent, maxDiscount,
      discountAmount, minOrderValue, usageLimit,
      perUserLimit, expiresAt, isActive
    } = req.body;

    if (!code || !type || !usageLimit || !expiresAt) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc: code, type, usageLimit, expiresAt' });
    }
    if (!['percent', 'fixed', 'freeship'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Loại voucher không hợp lệ' });
    }
    if (type === 'percent' && (!discountPercent || discountPercent < 1 || discountPercent > 100)) {
      return res.status(400).json({ success: false, message: 'Phần trăm giảm phải từ 1 đến 100' });
    }
    if (type === 'fixed' && (!discountAmount || discountAmount <= 0)) {
      return res.status(400).json({ success: false, message: 'Số tiền giảm phải lớn hơn 0' });
    }

    const voucher = await Voucher.create({
      code: code.toUpperCase().trim(),
      type,
      discountPercent: type === 'percent' ? discountPercent : undefined,
      maxDiscount: type === 'percent' ? maxDiscount : undefined,
      discountAmount: type === 'fixed' ? discountAmount : undefined,
      minOrderValue: minOrderValue || 0,
      usageLimit,
      perUserLimit: perUserLimit || 1,
      expiresAt: new Date(expiresAt),
      isActive: isActive !== false
    });

    res.status(201).json({ success: true, data: voucher });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Mã voucher đã tồn tại' });
    }
    next(err);
  }
};

// GET /api/vouchers — lấy tất cả voucher (admin)
exports.getAllVouchers = async (req, res, next) => {
  try {
    const vouchers = await Voucher.find({}).sort({ createdAt: -1 }).select('-userUsage');
    res.json({ success: true, data: vouchers });
  } catch (err) { next(err); }
};

// PUT /api/vouchers/:id — cập nhật / bật tắt
exports.updateVoucher = async (req, res, next) => {
  try {
    const updated = await Voucher.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-userUsage');
    if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy voucher' });
    res.json({ success: true, data: updated });
  } catch (err) { next(err); }
};

// DELETE /api/vouchers/:id — xóa voucher
exports.deleteVoucher = async (req, res, next) => {
  try {
    const deleted = await Voucher.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Không tìm thấy voucher' });
    res.json({ success: true, message: 'Đã xóa voucher' });
  } catch (err) { next(err); }
};

// ─── USER ROUTES ──────────────────────────────────────────────────────────────

// GET /api/vouchers/available?cartTotal=xxx&shippingFee=xxx
// Lấy danh sách voucher user đang đủ điều kiện
exports.getAvailableVouchers = async (req, res, next) => {
  try {
    const cartTotal = Number(req.query.cartTotal) || 0;
    const shippingFee = Number(req.query.shippingFee) || 25000;
    const userId = req.user?.id;
    const now = new Date();

    const vouchers = await Voucher.find({
      isActive: true,
      expiresAt: { $gt: now },
      $expr: { $lt: ['$usedCount', '$usageLimit'] },
      minOrderValue: { $lte: cartTotal }
    }).sort({ createdAt: -1 });

    // Lọc voucher đã hết lượt của user
    const available = vouchers.filter(v => {
      if (!userId) return true; // Guest xem được danh sách
      const userEntry = v.userUsage.find(u => String(u.userId) === String(userId));
      const userCount = userEntry ? userEntry.count : 0;
      return userCount < v.perUserLimit;
    });

    // Map gọn để trả về client
    const result = available.map(v => {
      const { discountOnPrice, discountOnShip } = calcDiscount(v, cartTotal, shippingFee);
      return {
        _id: v._id,
        code: v.code,
        type: v.type,
        discountPercent: v.discountPercent,
        maxDiscount: v.maxDiscount,
        discountAmount: v.discountAmount,
        minOrderValue: v.minOrderValue,
        perUserLimit: v.perUserLimit,
        usageLimit: v.usageLimit,
        usedCount: v.usedCount,
        expiresAt: v.expiresAt,
        discountOnPrice,
        discountOnShip,
        totalSaving: discountOnPrice + discountOnShip
      };
    });

    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

// POST /api/vouchers/apply — xác thực + tính giảm giá
exports.applyVoucher = async (req, res, next) => {
  try {
    const { code, cartTotal, shippingFee } = req.body;
    const userId = req.user?.id;
    const now = new Date();

    if (!code) return res.status(400).json({ success: false, message: 'Vui lòng nhập mã voucher' });

    const voucher = await Voucher.findOne({ code: code.toUpperCase().trim() });

    // Validate
    if (!voucher) return res.status(404).json({ success: false, message: 'Mã voucher không tồn tại' });
    if (!voucher.isActive) return res.status(400).json({ success: false, message: 'Voucher đã bị vô hiệu hóa' });
    if (voucher.expiresAt < now) return res.status(400).json({ success: false, message: 'Voucher đã hết hạn' });
    if (voucher.usedCount >= voucher.usageLimit) return res.status(400).json({ success: false, message: 'Voucher đã hết lượt sử dụng' });
    if ((cartTotal || 0) < voucher.minOrderValue) {
      return res.status(400).json({
        success: false,
        message: `Đơn hàng tối thiểu ${voucher.minOrderValue.toLocaleString('vi-VN')}đ để dùng voucher này`
      });
    }

    // Kiểm tra per-user limit
    if (userId) {
      const userEntry = voucher.userUsage.find(u => String(u.userId) === String(userId));
      const userCount = userEntry ? userEntry.count : 0;
      if (userCount >= voucher.perUserLimit) {
        return res.status(400).json({ success: false, message: `Bạn đã dùng voucher này ${voucher.perUserLimit} lần (tối đa cho phép)` });
      }
    }

    const fee = shippingFee !== undefined ? Number(shippingFee) : 25000;
    const { discountOnPrice, discountOnShip } = calcDiscount(voucher, cartTotal || 0, fee);

    res.json({
      success: true,
      data: {
        _id: voucher._id,
        code: voucher.code,
        type: voucher.type,
        discountOnPrice,
        discountOnShip,
        totalSaving: discountOnPrice + discountOnShip
      }
    });
  } catch (err) { next(err); }
};

// Được gọi từ orderController khi tạo đơn thành công
exports.recordVoucherUsage = async (code, userId) => {
  try {
    const voucher = await Voucher.findOne({ code });
    if (!voucher) return;
    voucher.usedCount += 1;
    if (userId) {
      const entry = voucher.userUsage.find(u => String(u.userId) === String(userId));
      if (entry) entry.count += 1;
      else voucher.userUsage.push({ userId, count: 1 });
    }
    await voucher.save();
  } catch (e) {
    console.error('recordVoucherUsage error:', e);
  }
};
