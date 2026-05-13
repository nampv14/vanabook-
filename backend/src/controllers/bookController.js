const Book = require('../models/Book');
const Category = require('../models/Category');

// GET /api/books
exports.getBooks = async (req, res, next) => {
  try {
    const { q, category, sort, page = 1, limit = 20 } = req.query;

    // Build filter query
    const filter = {};

    if (q) {
      const words = q.split(/\s+/).filter(Boolean);
      if (words.length > 0) {
        filter.$and = words.map(word => ({
          $or: [
            { title: { $regex: word, $options: 'i' } },
            { author: { $regex: word, $options: 'i' } },
            { description: { $regex: word, $options: 'i' } }
          ]
        }));
      }
    }

    if (category) {
      const cat = await Category.findOne({ name: category });
      filter.category = cat ? cat._id : null;
    }

    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    // Build sort
    let sortObj = { createdAt: -1 }; // default: mới nhất
    if (sort === 'price-asc') sortObj = { price: 1 };
    else if (sort === 'price-desc') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Book.find(filter).sort(sortObj).skip(skip).limit(limitNum).populate('category', 'name'),
      Book.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/:id
exports.getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate('category', 'name');

    if (!book) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    res.json({ success: true, data: book });
  } catch (error) {
    // Handle invalid ObjectId
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }
    next(error);
  }
};

// POST /api/books — Admin only
exports.createBook = async (req, res, next) => {
  try {
    const { title, author, price, category } = req.body;

    // Validate required fields
    if (!title || !author || !category) {
      return res.status(400).json({ success: false, message: 'title, author và category là bắt buộc' });
    }
    if (price === undefined || price === null || isNaN(price) || Number(price) <= 0) {
      return res.status(400).json({ success: false, message: 'price phải là số dương' });
    }

    // Nếu category là tên (string) thay vì ObjectId thì tìm ObjectId
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(category)) {
      const cat = await Category.findOne({ name: category });
      if (!cat) return res.status(400).json({ success: false, message: `Không tìm thấy danh mục: ${category}` });
      req.body.category = cat._id;
    }

    const book = await Book.create(req.body);

    res.status(201).json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

// PUT /api/books/:id — Admin only
exports.updateBook = async (req, res, next) => {
  try {
    // Ngăn ghi đè _id và __v
    delete req.body._id;
    delete req.body.__v;

    // Nếu category là tên (string) thay vì ObjectId thì tìm ObjectId
    const mongoose = require('mongoose');
    if (req.body.category && !mongoose.Types.ObjectId.isValid(req.body.category)) {
      const cat = await Category.findOne({ name: req.body.category });
      if (!cat) return res.status(400).json({ success: false, message: `Không tìm thấy danh mục: ${req.body.category}` });
      req.body.category = cat._id;
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!book) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    res.json({ success: true, data: book });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }
    next(error);
  }
};

// DELETE /api/books/:id — Admin only
exports.deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }

    res.json({ success: true, message: `Đã xoá sách "${book.title}"` });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy sách' });
    }
    next(error);
  }
};

