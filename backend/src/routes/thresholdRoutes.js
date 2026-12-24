
const express = require('express');
const router = express.Router();

const {
    getThresholds,
    updateThresholds
} = require('../controllers/thresholdController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Consulter les seuils : ADMIN et USER
router.get('/:deviceId', protect, authorize('ADMIN', 'USER'), getThresholds);

// Modifier les seuils : ADMIN uniquement
router.put('/:deviceId', protect, authorize('ADMIN'), updateThresholds);

module.exports = router;
