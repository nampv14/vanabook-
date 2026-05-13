const Order = require('../models/Order');
const Book = require('../models/Book');
const Voucher = require('../models/Voucher');
const { recordVoucherUsage, calcDiscount } = require('./voucherController');

const SHIPPING_FEE = 25000;
const FREE_SHIPPING_THRESHOLD = 200000;

// POST /api/orders — Tạo đơn hàng mới
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingInfo, paymentMethod, voucherCode } = req.body;

    // --- Validate ---
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Đơn hàng phải có ít nhất 1 sản phẩm' });
    }
    if (!shippingInfo) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin giao hàng' });
    }
    const requiredShipping = ['fullname', 'phone', 'email', 'address', 'city', 'district'];
    for (const field of requiredShipping) {
      if (!shippingInfo[field] || String(shippingInfo[field]).trim() === '') {
        return res.status(400).json({ success: false, message: `Thiếu thông tin giao hàng: ${field}` });
      }
    }
    const validPayments = ['cod', 'momo', 'vnpay'];
    if (!paymentMethod || !validPayments.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Phương thức thanh toán không hợp lệ' });
    }

    // --- Tính tổng tiền ---
    let totalPrice = items.reduce((sum, item) => {
      if (!item.price || !item.qty || item.price <= 0 || item.qty < 1) {
        throw { status: 400, message: 'Thông tin sản phẩm không hợp lệ (price, qty)' };
      }
      return sum + item.price * item.qty;
    }, 0);

    // --- Tính phí ship (trước khi trừ voucher) ---
    let shippingFee = totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    // --- Xử lý Voucher ---
    let discountAmount = 0;
    if (voucherCode) {
      const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
      if (!voucher) {
        throw { status: 400, message: 'Mã voucher không hợp lệ' };
      }
      if (new Date() > voucher.expiresAt) {
        throw { status: 400, message: 'Mã voucher đã hết hạn' };
      }
      if (voucher.usedCount >= voucher.usageLimit) {
        throw { status: 400, message: 'Mã voucher đã hết lượt sử dụng' };
      }
      if (totalPrice < voucher.minOrderValue) {
        throw { status: 400, message: `Đơn hàng tối thiểu để áp dụng mã này là ${voucher.minOrderValue.toLocaleString('vi-VN')}đ` };
      }
      
      // Kiểm tra giới hạn mỗi user
      const userId = req.user.id;
      const userEntry = voucher.userUsage.find(u => String(u.userId) === String(userId));
      const userCount = userEntry ? userEntry.count : 0;
      if (userCount >= voucher.perUserLimit) {
        throw { status: 400, message: `Bạn đã dùng voucher này ${voucher.perUserLimit} lần (tối đa cho phép)` };
      }

      // Tính số tiền giảm giá
      const { discountOnPrice, discountOnShip } = calcDiscount(voucher, totalPrice, shippingFee);
      
      totalPrice -= discountOnPrice;
      if (totalPrice < 0) totalPrice = 0;
      
      shippingFee -= discountOnShip;
      if (shippingFee < 0) shippingFee = 0;
      
      discountAmount = discountOnPrice + discountOnShip;
    }

    // --- Kiểm tra và trừ stock ---
    for (const item of items) {
      // Đầu tiên kiểm tra xem id sách có tồn tại thật trên DB không
      const checkBook = await Book.findById(item.book);
      if (!checkBook) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm "${item.title}" không còn tồn tại trên hệ thống (có thể do database vừa được seed lại). Vui lòng xóa khỏi giỏ và thêm lại.`
        });
      }

      const updated = await Book.findOneAndUpdate(
        { _id: item.book, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } },
        { new: true }
      );
      if (!updated) {
        return res.status(400).json({
          success: false,
          message: `Sách "${item.title}" không đủ hàng trong kho (Còn lại: ${checkBook.stock})`
        });
      }
    }

    // --- Lưu đơn hàng ---
    const order = await Order.create({
      user: req.user.id,
      items,
      shippingInfo,
      paymentMethod,
      totalPrice,
      shippingFee,
      couponCode: voucherCode ? voucherCode.toUpperCase() : null, // Vẫn lưu vào column couponCode ở DB tạm thời hoặc dùng làm column ghi nhận mã giảm giá
      discountAmount
    });

    // --- Cập nhật lượt dùng voucher (Nếu có) ---
    if (voucherCode) {
      // Dùng lại hàm được export từ voucherController
      await recordVoucherUsage(voucherCode, req.user.id);
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// GET /api/orders/my-orders — Lịch sử đơn hàng của user đang đăng nhập
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('items.book', 'title coverImage price author');

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// ── ADMIN ────────────────────────────────────────────────────────────────────

const VALID_STATUSES = ['pending', 'processing', 'packing', 'shipping', 'completed', 'cancelled'];

// GET /api/orders — Tất cả đơn hàng (admin), có filter + phân trang
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' });
      }
      filter.status = status;
    }

    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
    const skip     = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('user', 'name email'),
      Order.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/orders/:id/status — Cập nhật trạng thái đơn hàng (admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Trạng thái không hợp lệ. Chấp nhận: ${VALID_STATUSES.join(', ')}`
      });
    }

    // Lấy order hiện tại
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    const previousStatus = order.status;

    // Nếu chuyển sang 'cancelled' (và chưa cancelled trước đó) → hoàn trả stock
    if (status === 'cancelled' && previousStatus !== 'cancelled') {
      for (const item of order.items) {
        await Book.findOneAndUpdate(
          { _id: item.book },
          { $inc: { stock: item.qty } },
          { new: true }
        );
      }
    }

    // Cập nhật status
    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    ).populate('user', 'name email');

    res.json({ success: true, data: updated });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }
    next(error);
  }
};

// GET /api/orders/:id — Chi tiết một đơn hàng (admin xem được của mọi user)
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.book', 'title coverImage price author');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy đơn hàng' });
    }
    next(error);
  }
};
