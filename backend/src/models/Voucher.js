const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['percent', 'fixed', 'freeship'],
    required: true
  },
  // percent: % giảm (1-100)
  discountPercent: { type: Number, min: 1, max: 100 },
  // percent: giảm tối đa (trần)
  maxDiscount: { type: Number },
  // fixed: số tiền giảm thẳng
  discountAmount: { type: Number },
  // Đơn tối thiểu để áp dụng
  minOrderValue: { type: Number, default: 0 },
  // Tổng số lượt dùng cho phép
  usageLimit: { type: Number, required: true },
  // Số lượt đã dùng (tổng)
  usedCount: { type: Number, default: 0 },
  // Giới hạn mỗi user dùng tối đa bao nhiêu lần
  perUserLimit: { type: Number, default: 1 },
  // Lưu lịch sử user đã dùng: [{ userId, count }]
  userUsage: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      count: { type: Number, default: 1 }
    }
  ],
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

// Index để tìm nhanh theo code
voucherSchema.index({ code: 1 });

module.exports = mongoose.model('Voucher', voucherSchema);
