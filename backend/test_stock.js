const mongoose = require('mongoose');
require('dotenv').config({path: './.env'});
mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI).then(async () => {
    const Book = require('./src/models/Book');
    const b = await Book.findOne();
    if (!b) return console.log('No books');
    console.log('Book found:', b._id, 'stock:', b.stock);
    
    // Simulate what the controller does:
    const item = { book: b._id.toString(), qty: 1 };
    
    console.log('Trying to update with condition:', { _id: item.book, stock: { $gte: item.qty } });
    
    const updated = await Book.findOneAndUpdate(
        { _id: item.book, stock: { $gte: item.qty } },
        { $inc: { stock: -item.qty } },
        { new: true }
    );
    
    console.log('Result:', updated ? 'Success, stock is ' + updated.stock : 'null');
    process.exit(0);
}).catch(console.error);
