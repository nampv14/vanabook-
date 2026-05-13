const Category = require('../models/Category');
const Book     = require('../models/Book');

// GET /api/categories — Public
exports.getCategories = async (req, res, next) => {
  try {
    // Aggregate: join với books để đếm số sách mỗi danh mục
    const categories = await Category.aggregate([
      {
        $lookup: {
          from:         'books',
          localField:   '_id',
          foreignField: 'category',
          as:           'books'
        }
      },
      {
        $project: {
          _id:       1,
          name:      1,
          createdAt: 1,
          bookCount: { $size: '$books' }
        }
      },
      { $sort: { name: 1 } }
    ]);

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// POST /api/categories — Admin
exports.createCategory = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();

    if (!name) {
      return res.status(400).json({ success: false, message: 'Tên danh mục không được rỗng' });
    }

    // Kiểm tra trùng tên (case-insensitive)
    const exists = await Category.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (exists) {
      return res.status(400).json({ success: false, message: `Danh mục "${name}" đã tồn tại` });
    }

    const category = await Category.create({ name });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    // Duplicate key từ MongoDB (unique index)
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Danh mục này đã tồn tại' });
    }
    next(error);
  }
};

// PUT /api/categories/:id — Admin
exports.updateCategory = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();

    if (!name) {
      return res.status(400).json({ success: false, message: 'Tên danh mục không được rỗng' });
    }

    // Kiểm tra trùng tên với danh mục KHÁC (không tính chính nó)
    const duplicate = await Category.findOne({
      name: { $regex: `^${name}$`, $options: 'i' },
      _id: { $ne: req.params.id }
    });
    if (duplicate) {
      return res.status(400).json({ success: false, message: `Danh mục "${name}" đã tồn tại` });
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: { name } },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
    }

    res.json({ success: true, data: category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Danh mục này đã tồn tại' });
    }
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
    }
    next(error);
  }
};

// DELETE /api/categories/:id — Admin
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
    }

    // Kiểm tra còn sách thuộc danh mục này không
    const bookCount = await Book.countDocuments({ category: category._id });
    if (bookCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Danh mục đang có ${bookCount} cuốn sách, không thể xoá`
      });
    }

    await category.deleteOne();

    res.json({
      success: true,
      message: `Đã xoá danh mục "${category.name}"`
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
    }
    next(error);
  }
};
