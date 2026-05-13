const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  },
  title: { type: String, required: true },
  coverImage: { type: String },
  price: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 }
}, { _id: false });

const shippingInfoSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  phone:    { type: String, required: true },
  email:    { type: String, required: true },
  address:  { type: String, required: true },
  city:     { type: String, required: true },
  district: { type: String, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: {
      validator: (arr) => arr.length > 0,
      message: 'Đơn hàng phải có ít nhất 1 sản phẩm'
    }
  },
  shippingInfo: {
    type: shippingInfoSchema,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cod', 'momo', 'vnpay'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'packing', 'shipping', 'completed', 'cancelled'],
    default: 'pending'
  },
  totalPrice: {
    type: Number,
    required: true
  },
  shippingFee: {
    type: Number,
    default: 0
  },
  couponCode: {
    type: String,
    default: null
  },
  discountAmount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
