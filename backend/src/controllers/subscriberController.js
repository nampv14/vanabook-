const Subscriber = require('../models/Subscriber');
const { sendSubscriptionEmail } = require('../utils/emailService');

const subscribe = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email.' });
    }

    // Kiểm tra đã đăng ký chưa
    const existing = await Subscriber.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email này đã được đăng ký nhận ưu đãi rồi!' });
    }

    // Lưu vào database
    await Subscriber.create({ email });

    // Gửi email xác nhận (không chặn response nếu lỗi gửi mail)
    try {
      await sendSubscriptionEmail(email);
    } catch (emailErr) {
      console.error('Gửi email xác nhận thất bại:', emailErr.message);
    }

    return res.status(201).json({ success: true, message: 'Đăng ký thành công! Kiểm tra email của bạn nhé 🎉' });
  } catch (error) {
    console.error('Subscribe error:', error);
    return res.status(500).json({ success: false, message: 'Lỗi server, vui lòng thử lại sau.' });
  }
};

module.exports = { subscribe };
