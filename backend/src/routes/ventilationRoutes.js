const express = require('express');
const router = express.Router();

const {
    getVentilationState,
    updateVentilationState
} = require('../controllers/ventilationController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Consulter l'état : ADMIN et USER
router.get('/:deviceId', protect, authorize('ADMIN', 'USER'), getVentilationState);

// Modifier l'état : ADMIN uniquement
router.put('/:deviceId', protect, authorize('ADMIN'), updateVentilationState);

module.exports = router;