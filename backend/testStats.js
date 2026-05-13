require('dotenv').config();
const mongoose = require('mongoose');
 
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const Order = require('./src/models/Order');
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  
  console.log('Month range:', monthStart, '-', monthEnd);
  
  const result = await Order.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: monthStart, $lte: monthEnd } } },
    { $group: { _id: null, total: { $sum: { $add: ['$totalPrice', '$shippingFee'] } } } }
  ]);
  
  console.log('monthRevenue result:', result);
  process.exit();
});
 