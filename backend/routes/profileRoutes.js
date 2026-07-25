const express = require('express');
const { getCookProfiles, upsertCookProfile, getCookProfileById, getMyCookProfile } = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/cooks', getCookProfiles);
router.get('/cook/me', protect, authorize('Cook'), getMyCookProfile);
router.get('/cooks/:id', getCookProfileById);

router.post('/cook', protect, authorize('Cook', 'Admin'), upsertCookProfile);

module.exports = router;
