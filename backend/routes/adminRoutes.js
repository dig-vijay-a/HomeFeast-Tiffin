const express = require('express');
const { getAllUsers, getPendingCooks, approveCook, getStats, getAllOrders, deleteUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('Admin'));

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);

router.get('/cooks/pending', getPendingCooks);
router.put('/cooks/:id/approve', approveCook);

router.get('/orders', getAllOrders);
router.get('/stats', getStats);

module.exports = router;
