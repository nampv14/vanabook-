const nodemailer = require('nodemailer');

// Khởi tạo transporter khi cần (lazy) để tránh crash khi server start
const createTransporter = () => {
  const appPassword = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '');
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'phamnam2kk4@gmail.com',
      pass: appPassword
    }
  });
};

const sendEmail = async (options) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: '"Vana Bookstore" <phamnam2kk4@gmail.com>',
    to: options.to,
    subject: options.subject,
    html: options.html
  };
  await transporter.sendMail(mailOptions);
};

const sendWelcomeEmail = async (toEmail, userName) => {
  const frontEndUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f0fdfa; padding: 30px; border-radius: 12px; border: 1px solid #e0f2fe;">
      <div style="text-align: center; margin-bottom: 25px;">
        <h1 style="color: #1e3a8a; margin: 0; font-size: 28px; letter-spacing: 1px;">Vana Bookstore</h1>
        <p style="color: #3b82f6; margin-top: 5px; font-size: 14px;">Thế giới sách của bạn</p>
      </div>
      <div style="background-color: #ffffff; padding: 40px 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
        <h2 style="color: #1e40af; margin-top: 0;">Chào mừng ${userName}! 👋</h2>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Cảm ơn bạn đã đăng ký tài khoản tại <strong>Vana Bookstore</strong>. Chúng tôi rất vui mừng được chào đón bạn tham gia cùng cộng đồng yêu sách của chúng tôi.
        </p>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Tài khoản của bạn đã được tạo thành công. Hàng ngàn cuốn sách hấp dẫn đang chờ đón bạn. Hãy bắt đầu hành trình khám phá ngay hôm nay!
        </p>
        <div style="text-align: center; margin-top: 35px; margin-bottom: 10px;">
          <a href="${frontEndUrl}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block; transition: background-color 0.3s;">Khám phá ngay</a>
        </div>
      </div>
      <div style="text-align: center; margin-top: 25px; color: #94a3b8; font-size: 13px;">
        <p>&copy; ${new Date().getFullYear()} Vana Bookstore. All rights reserved.</p>
        <p>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ bộ phận hỗ trợ.</p>
      </div>
    </div>
  `;

  await sendEmail({
    to: toEmail,
    subject: 'Chào mừng bạn đến với Vana Bookstore 🎉',
    html: htmlContent
  });
};

const sendResetPasswordEmail = async (toEmail, resetUrl) => {
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f0fdfa; padding: 30px; border-radius: 12px; border: 1px solid #e0f2fe;">
      <div style="text-align: center; margin-bottom: 25px;">
        <h1 style="color: #1e3a8a; margin: 0; font-size: 28px; letter-spacing: 1px;">Vana Bookstore</h1>
      </div>
      <div style="background-color: #ffffff; padding: 40px 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
        <h2 style="color: #1e40af; margin-top: 0;">Yêu cầu đặt lại mật khẩu 🔒</h2>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Vana Bookstore liên kết với email này.
        </p>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Vui lòng nhấn vào nút bên dưới để tiến hành thiết lập mật khẩu mới. <br>
          <span style="color: #dc2626; font-weight: 500;">Link này sẽ tự động hết hạn sau 2 giờ.</span>
        </p>
        <div style="text-align: center; margin-top: 35px; margin-bottom: 35px;">
          <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Đặt lại mật khẩu</a>
        </div>
        <div style="border-top: 1px solid #e2e8f0; padding-top: 20px;">
          <p style="color: #64748b; font-size: 14px; line-height: 1.6; margin: 0;">
            Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể an tâm bỏ qua email này. Tài khoản của bạn vẫn được bảo mật an toàn.
          </p>
        </div>
      </div>
      <div style="text-align: center; margin-top: 25px; color: #94a3b8; font-size: 13px;">
        <p>&copy; ${new Date().getFullYear()} Vana Bookstore. All rights reserved.</p>
      </div>
    </div>
  `;

  await sendEmail({
    to: toEmail,
    subject: 'Yêu cầu đặt lại mật khẩu - Vana Bookstore',
    html: htmlContent
  });
};

const sendSubscriptionEmail = async (toEmail) => {
  const frontEndUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f0f9ff; padding: 30px; border-radius: 12px; border: 1px solid #bae6fd;">
      <div style="text-align: center; margin-bottom: 25px;">
        <h1 style="color: #1e3a8a; margin: 0; font-size: 28px; letter-spacing: 1px;">Vana Bookstore</h1>
        <p style="color: #3b82f6; margin-top: 5px; font-size: 14px;">Thế giới sách của bạn</p>
      </div>
      <div style="background-color: #ffffff; padding: 40px 30px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 20px;">
          <span style="font-size: 48px;">🎉</span>
        </div>
        <h2 style="color: #1e40af; margin-top: 0; text-align: center;">Đăng ký thành công!</h2>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Xin chào! Cảm ơn bạn đã đăng ký nhận ưu đãi từ <strong>Vana Bookstore</strong>.
        </p>
        <p style="color: #475569; line-height: 1.7; font-size: 16px;">
          Từ giờ bạn sẽ là người đầu tiên nhận được:
        </p>
        <ul style="color: #475569; line-height: 2; font-size: 15px; padding-left: 20px;">
          <li>📚 Thông báo sách mới ra mắt</li>
          <li>🔥 Deal hot, flash sale độc quyền</li>
          <li>🎁 Mã giảm giá <strong>10%</strong> cho đơn hàng đầu tiên</li>
        </ul>
        <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); border-radius: 12px; padding: 20px; text-align: center; margin: 25px 0;">
          <p style="color: #bfdbfe; font-size: 13px; margin: 0 0 8px 0;">Mã giảm giá đầu tiên của bạn</p>
          <span style="color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: 4px;">VANA10</span>
          <p style="color: #bfdbfe; font-size: 12px; margin: 8px 0 0 0;">Giảm 10% cho đơn hàng đầu tiên</p>
        </div>
        <div style="text-align: center; margin-top: 30px;">
          <a href="${frontEndUrl}/shop" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Mua sắm ngay</a>
        </div>
      </div>
      <div style="text-align: center; margin-top: 25px; color: #94a3b8; font-size: 13px;">
        <p>&copy; ${new Date().getFullYear()} Vana Bookstore. All rights reserved.</p>
        <p>Bạn nhận được email này vì đã đăng ký tại vanabookstore.vn</p>
      </div>
    </div>
  `;

  await sendEmail({
    to: toEmail,
    subject: '🎉 Đăng ký thành công! Nhận ngay mã giảm giá 10% - Vana Bookstore',
    html: htmlContent
  });
};

module.exports = {
  sendWelcomeEmail,
  sendResetPasswordEmail,
  sendSubscriptionEmail
};
