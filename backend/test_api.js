const axios = require('axios');
require('dotenv').config({path: './.env'});
const mongoose = require('mongoose');

async function testApi() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
        const Book = require('./src/models/Book');
        const b = await Book.findOne();

        // Let's call the API via axios just like frontend does
        // But wait, the API requires req.user.id. It's authenticated via verifyToken.
        // I can just print out the items in a simple express server test.
        console.log("Book ID:", b._id.toString());
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
testApi();
