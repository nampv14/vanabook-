const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vana_bookstore';

mongoose.connect(MONGODB_URI).then(async () => {
  const result = await mongoose.connection.collection('users').updateMany(
    { isLocked: true },
    { $set: { isLocked: false } }
  );
  console.log(`✅ Đã mở khóa ${result.modifiedCount} tài khoản`);

  // Hiển thị tất cả user hiện tại
  const users = await mongoose.connection.collection('users').find({}, { projection: { name: 1, email: 1, role: 1, isLocked: 1 } }).toArray();
  console.log('\n📋 Danh sách user:');
  users.forEach(u => console.log(`  - ${u.name} | ${u.email} | role: ${u.role} | locked: ${u.isLocked}`));

  mongoose.disconnect();
});
