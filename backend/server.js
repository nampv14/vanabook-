const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { errorHandler } = require('./src/middleware/errorHandler');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

dotenv.config();

const app = express();
app.use(helmet());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Quá nhiều lần thử đăng nhập, vui lòng thử lại sau 15 phút' }
});
app.use('/api/auth/login', authLimiter);

const session = require('express-session');
const passport = require('./config/passport');

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Express session config (minimum for OAuth redirect)
app.use(session({
  secret: process.env.SESSION_SECRET || 'vana_bookstore_oauth_secret',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());

// Routes
app.get('/', (req, res) => {
  res.send('Vana Bookstore API is running');
});
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/books', require('./src/routes/books'));
app.use('/api/orders', require('./src/routes/orders'));
app.use('/api/stats', require('./src/routes/stats'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/categories', require('./src/routes/categories'));
app.use('/api/chat', require('./src/routes/chat'));
app.use('/api/subscribers', require('./src/routes/subscribers'));
app.use('/api/contacts', require('./src/routes/contacts'));
app.use('/api/reviews', require('./src/routes/reviews'));
app.use('/api/vouchers', require('./src/routes/vouchers'));





// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vana_bookstore';

const { startOrderCron } = require('./src/utils/orderCron');

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    startOrderCron();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });
