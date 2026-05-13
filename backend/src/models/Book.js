const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Tên sách là bắt buộc']
  },
  author: {
    type: String,
    required: [true, 'Tác giả là bắt buộc']
  },
  price: {
    type: Number,
    required: [true, 'Giá sách là bắt buộc']
  },
  originalPrice: {
    type: Number
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Danh mục là bắt buộc']
  },
  rating: {
    type: Number,
    default: 0
  },
  coverImage: {
    type: String
  },
  description: {
    type: String
  },
  isBestSeller: {
    type: Boolean,
    default: false
  },
  isFlashSale: {
    type: Boolean,
    default: false
  },
  stock: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index để tìm kiếm full-text
bookSchema.index({ title: 'text', author: 'text' });

module.exports = mongoose.model('Book', bookSchema);
