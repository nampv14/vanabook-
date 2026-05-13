const mongoose = require('mongoose');
const Order = require('../src/models/Order');
const Book = require('../src/models/Book');
const User = require('../src/models/User');
require('dotenv').config({ path: '../.env' }); // Adjust if needed to find MONGODB_URI

const seedOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // 1. Clear existing orders
    await Order.deleteMany({});
    console.log('Deleted all old orders.');

    // 2. Fetch some books to simulate purchases
    const books = await Book.find().limit(10);
    if (books.length === 0) {
      console.log('No books found. Please seed books first.');
      return;
    }

    // 3. Setup a dummy user if none exist, or get a user
    let user = await User.findOne({ role: 'user' });
    if (!user) {
       // fallback, get admin, or create one dummy
       user = await User.findOne();
       if (!user) {
         console.log('No users found. Cannot seed orders.');
         return;
       }
    }

    // 4. Generate some random orders over the last 7 days
    const ordersToInsert = [];
    const now = new Date();

    for (let i = 0; i < 20; i++) {
        // Random date within the last 7 days
        const randomDaysAgo = Math.floor(Math.random() * 7);
        const orderDate = new Date(now);
        orderDate.setDate(now.getDate() - randomDaysAgo);

        // Randomly pick 1 to 3 books
        const numItems = Math.floor(Math.random() * 3) + 1;
        const items = [];
        let totalPrice = 0;
        
        // shuffle books array to pick random easily
        const shuffled = books.sort(() => 0.5 - Math.random());
        const selectedBooks = shuffled.slice(0, numItems);

        for (const book of selectedBooks) {
           const qty = Math.floor(Math.random() * 3) + 1; // 1 to 3 pieces
           items.push({
             book: book._id,
             title: book.title,
             coverImage: book.coverImage || 'https://via.placeholder.com/150',
             price: book.price,
             qty: qty
           });
           totalPrice += book.price * qty;
        }

        const statuses = ['completed', 'completed', 'completed', 'completed', 'pending', 'processing', 'delivered'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

        ordersToInsert.push({
           user: user._id,
           items: items,
           shippingInfo: {
             fullname: 'Khách Hàng Mẫu',
             phone: '0123456789',
             email: 'khachhang@example.com',
             address: '123 Đường ABC',
             city: 'Hà Nội',
             district: 'Cầu Giấy'
           },
           paymentMethod: 'cod',
           status: randomStatus,
           totalPrice: totalPrice,
           shippingFee: 30000,
           createdAt: orderDate
        });
    }

    await Order.insertMany(ordersToInsert);
    console.log(`Seeded ${ordersToInsert.length} new orders successfully!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding orders:', error);
    process.exit(1);
  }
};

seedOrders();
