const express = require('express');
const multer = require('multer');
const { getAllUsers, toggleLock, changeRole, changePassword, uploadAvatar, deleteUser, deleteMyAccount } = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

const router = express.Router();

// Config multer for avatar upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return cb(new Error('Chỉ hỗ trợ JPG, PNG, WebP'));
    }
    cb(null, true);
  }
});

// User endpoint
router.put('/me/password', verifyToken, changePassword);
router.post('/me/avatar', verifyToken, upload.single('avatar'), uploadAvatar);
router.delete('/me', verifyToken, deleteMyAccount);
router.put('/me/cart', verifyToken, require('../controllers/userController').syncCart);
router.put('/me/wishlist', verifyToken, require('../controllers/userController').syncWishlist);

// Tất cả user endpoints sau đây chỉ dành cho admin
router.use(verifyToken, verifyAdmin);

router.get('/',           getAllUsers);
router.put('/:id/lock',   toggleLock);
router.put('/:id/role',   changeRole);
router.delete('/:id',     deleteUser);

module.exports = router;
