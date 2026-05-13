const Order = require('../models/Order');
const Book  = require('../models/Book');
const User  = require('../models/User');

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Đầu ngày (00:00:00.000) theo giờ server */
function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Cuối ngày (23:59:59.999) */
function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

// ── Controllers ───────────────────────────────────────────────────────────────

// GET /api/stats/overview
exports.getOverview = async (req, res, next) => {
  try {
    const now   = new Date();
    const today = { $gte: startOfDay(now), $lte: endOfDay(now) };

    // Đầu và cuối tháng hiện tại
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [todayOrders, monthRevenueAgg, totalBooks, totalUsers] = await Promise.all([
      // Số đơn hàng tạo hôm nay
      Order.countDocuments({ createdAt: today }),

      // Doanh thu tháng này (chỉ đơn completed)
      Order.aggregate([
        {
          $match: {
            status: 'completed',
            createdAt: { $gte: monthStart, $lte: monthEnd }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: { $add: ['$totalPrice', '$shippingFee'] } }
          }
        }
      ]),

      // Tổng số sách
      Book.countDocuments(),

      // Tổng số user (không tính admin)
      User.countDocuments({ role: 'user' })
    ]);

    const monthRevenue = monthRevenueAgg.length > 0 ? monthRevenueAgg[0].total : 0;

    res.json({
      success: true,
      data: {
        todayOrders,
        monthRevenue,
        totalBooks,
        totalUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/revenue — Doanh thu 7 ngày gần nhất
exports.getRevenue = async (req, res, next) => {
  try {
    const DAYS = 7;
    const now  = new Date();

    // Tạo mảng 7 ngày: [6 ngày trước → hôm nay]
    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (DAYS - 1 - i));
      return d;
    });

    const start = startOfDay(days[0]);
    const end   = endOfDay(days[DAYS - 1]);

    const result = await Order.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: { $add: ['$totalPrice', '$shippingFee'] } }
        }
      }
    ]);

    // Map về object { 'YYYY-MM-DD': revenue } để tra nhanh
    const revenueMap = Object.fromEntries(result.map(r => [r._id, r.revenue]));

    // Build array đủ 7 ngày, ngày nào không có đơn thì revenue = 0
    const data = days.map(d => {
      const key  = d.toISOString().slice(0, 10); // 'YYYY-MM-DD'
      const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      return {
        date:    label,
        revenue: revenueMap[key] || 0
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// GET /api/stats/top-books — Top 5 sách bán chạy nhất
exports.getTopBooks = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      // Chỉ tính đơn đã hoàn thành
      { $match: { status: 'completed' } },

      // Unwind để tách từng item ra riêng
      { $unwind: '$items' },

      // Gộp theo book, tính tổng qty và revenue
      {
        $group: {
          _id:     '$items.book',
          title:   { $first: '$items.title' },
          sold:    { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } }
        }
      },

      // Sắp xếp theo số lượng bán giảm dần
      { $sort: { sold: -1 } },

      // Lấy top 5
      { $limit: 5 },

      // Lấy thêm thông tin author từ Book collection
      {
        $lookup: {
          from:         'books',
          localField:   '_id',
          foreignField: '_id',
          as:           'bookInfo'
        }
      },

      // Project kết quả gọn gàng
      {
        $project: {
          _id:     0,
          title:   1,
          author:  { $ifNull: [{ $arrayElemAt: ['$bookInfo.author', 0] }, 'Không rõ'] },
          sold:    1,
          revenue: 1
        }
      }
    ]);

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
