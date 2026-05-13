const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/User');

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existingAdmin = await User.findOne({ email: 'admin@vana.vn' });
    if (existingAdmin) {
      console.log('Admin đã tồn tại, bỏ qua.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    await User.create({
      name: 'Vana Admin',
      email: 'admin@vana.vn',
      password: hashedPassword,
      role: 'admin'
    });

    console.log('✅ Tạo admin thành công: admin@vana.vn / Admin@123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi khi tạo admin:', err.message);
    process.exit(1);
  }
}

createAdmin();
