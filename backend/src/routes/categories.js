const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', getCategories);

// Admin only
router.post('/',    verifyToken, verifyAdmin, createCategory);
router.put('/:id',  verifyToken, verifyAdmin, updateCategory);
router.delete('/:id', verifyToken, verifyAdmin, deleteCategory);

module.exports = router;
