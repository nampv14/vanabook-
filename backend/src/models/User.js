const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên là bắt buộc']
  },
  email: {
    type: String,
    required: [true, 'Email là bắt buộc'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Email không hợp lệ'
    ]
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId;
    }
  },
  googleId: {
    type: String
  },

  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  avatar: {
    type: String
  },
  passwordResetToken: {
    type: String,
    default: undefined
  },
  passwordResetExpires: {
    type: Date,
    default: undefined
  },
  cart: [{
    book: { type: mongoose.Schema.ObjectId, ref: 'Book' },
    qty: { type: Number, default: 1 }
  }],
  wishlist: [{ type: mongoose.Schema.ObjectId, ref: 'Book' }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
