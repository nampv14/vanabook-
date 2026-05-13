const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin, optionalAuth } = require('../middleware/auth');
const ctrl = require('../controllers/voucherController');

// ── Admin routes (require token + admin role) ─────────────────────────────────
router.get('/',              verifyToken, verifyAdmin, ctrl.getAllVouchers);
router.post('/',             verifyToken, verifyAdmin, ctrl.createVoucher);
router.put('/:id',           verifyToken, verifyAdmin, ctrl.updateVoucher);
router.delete('/:id',        verifyToken, verifyAdmin, ctrl.deleteVoucher);

// ── User routes ───────────────────────────────────────────────────────────────
router.get('/available',     optionalAuth, ctrl.getAvailableVouchers);
router.post('/apply',        optionalAuth, ctrl.applyVoucher);

module.exports = router;
