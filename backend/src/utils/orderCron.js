const cron = require('node-cron');
const Order = require('../models/Order');

const startOrderCron = () => {
  // Chạy lúc 2:00 AM mỗi ngày (0 2 * * *)
  const DailyJob = cron.schedule('0 2 * * *', async () => {
    try {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      // Tìm COD orders ở trạng thái 'delivered' và tạo > 3 ngày trước
      const ordersToComplete = await Order.find({
        paymentMethod: 'cod',
        status: 'delivered',
        createdAt: { $lt: threeDaysAgo }
      });

      if (ordersToComplete.length > 0) {
        // Cập nhật tất cả sang 'completed'
        const result = await Order.updateMany(
          {
            paymentMethod: 'cod',
            status: 'delivered',
            createdAt: { $lt: threeDaysAgo }
          },
          { $set: { status: 'completed' } }
        );

        console.log(`[CRON] Auto-completed ${result.modifiedCount} COD orders (3+ days delivered)`);
      }
    } catch (error) {
      console.error('[CRON] Error in auto-complete job:', error.message);
    }
  });

  console.log('[CRON] Order automation started - COD auto-complete at 2:00 AM daily');
  return DailyJob;
};

module.exports = { startOrderCron };
