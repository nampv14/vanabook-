const Review = require('../models/Review');
const Order = require('../models/Order');

// POST /api/reviews — Tạo đánh giá (phải mua sách trước)
exports.createReview = async (req, res) => {
  try {
    const { bookId, rating, content } = req.body;
    const userId = req.user._id;

    if (!bookId || !rating || !content) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin đánh giá' });
    }

    // Kiểm tra user đã mua sách này chưa (đơn hàng completed hoặc delivered)
    const hasPurchased = await Order.findOne({
      user: userId,
      status: { $in: ['completed', 'delivered'] },
      'items.book': bookId
    });

    if (!hasPurchased) {
      return res.status(403).json({
        success: false,
        message: 'Bạn cần mua và nhận sách này trước khi đánh giá'
      });
    }

    // Tạo review (nếu đã review rồi sẽ lỗi unique index)
    const review = await Review.create({ user: userId, book: bookId, rating, content });
    await review.populate('user', 'name avatar');

    return res.status(201).json({ success: true, data: review });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Bạn đã đánh giá cuốn sách này rồi' });
    }
    console.error('createReview error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// GET /api/reviews/book/:bookId — Lấy tất cả review của 1 cuốn sách (public)
exports.getBookReviews = async (req, res) => {
  try {
    const { bookId } = req.params;
    const reviews = await Review.find({ book: bookId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    console.error('getBookReviews error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// GET /api/reviews/me — Lấy tất cả review của user đang đăng nhập
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('book', 'title coverImage author')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    console.error('getMyReviews error:', err);
    return res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};
