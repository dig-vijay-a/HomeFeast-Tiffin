const express = require('express');
const { body, validationResult } = require('express-validator');
const { createOrder, getMyOrders, getCookOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.post('/', 
  protect, 
  [
    body('cookId').notEmpty().withMessage('Cook ID is required'),
    body('plan_type').isIn(['Daily', 'Weekly', 'Monthly', 'One-time']).withMessage('Invalid plan type'),
    body('total_price').isNumeric().withMessage('Total price must be a number')
  ],
  validate,
  createOrder
);

router.get('/myorders', protect, getMyOrders);
router.get('/cookorders', protect, authorize('Cook'), getCookOrders);

router.put('/:id/status', 
  protect, 
  authorize('Cook'), 
  [
    body('status').isIn(['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled']).withMessage('Invalid status')
  ],
  validate,
  updateOrderStatus
);

module.exports = router;
