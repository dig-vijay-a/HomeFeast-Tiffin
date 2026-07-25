const express = require('express');
const { getMenuByCook, addMenuItem } = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:cookId', getMenuByCook);
router.post('/', protect, authorize('Cook'), addMenuItem);

module.exports = router;
