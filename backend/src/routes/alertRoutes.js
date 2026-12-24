
const express = require('express');
const router = express.Router();

const {
    getAlerts,
    acknowledgeAlert
} = require('../controllers/alertController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Consulter les alertes : ADMIN et USER
router.get('/:deviceId', protect, authorize('ADMIN', 'USER'), getAlerts);

// Prendre en compte une alerte : ADMIN uniquement
router.put('/:id/acknowledge', protect, authorize('ADMIN'), acknowledgeAlert);

module.exports = router;
