const express = require('express');
const router = express.Router();

const {
    createMeasurement,
    getMeasurements,
    getMeasurementStats
} = require('../controllers/measurementController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Ajouter une mesure
router.post('/', protect, authorize('ADMIN'), createMeasurement);

// Consulter les statistiques des mesures
router.get('/stats/:deviceId', protect, authorize('ADMIN'), getMeasurementStats);

// Consulter les mesures d'un appareil
router.get('/:deviceId', protect, authorize('ADMIN'), getMeasurements);

module.exports = router;