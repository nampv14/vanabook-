const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  content: {
    type: String,
    required: [true, 'Nội dung đánh giá là bắt buộc'],
    trim: true,
    maxlength: [1000, 'Đánh giá không được quá 1000 ký tự']
  }
}, { timestamps: true });

// Mỗi user chỉ được đánh giá 1 lần cho mỗi cuốn sách
reviewSchema.index({ user: 1, book: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
