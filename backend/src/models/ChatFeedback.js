const mongoose = require('mongoose');

const chatFeedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    userMessage: {
      type: String,
      required: true,
      trim: true,
    },
    botReply: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: String,
      enum: ['up', 'down'],
      required: true,
    },
    feedback: {
      type: String,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatFeedback', chatFeedbackSchema);
