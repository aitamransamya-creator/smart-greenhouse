
const express = require('express');
const router = express.Router();

const {
    createMeasurement,
    getMeasurements,
    getMeasurementStats,
    getTemperatureBuckets
} = require('../controllers/measurementController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Ajouter une mesure : ADMIN uniquement
router.post('/', protect, authorize('ADMIN'), createMeasurement);

// Consulter les statistiques avec $match et $group : ADMIN et USER
router.get('/stats/:deviceId', protect, authorize('ADMIN', 'USER'), getMeasurementStats);

// Répartition des températures avec $bucket : ADMIN et USER
router.get('/buckets/:deviceId', protect, authorize('ADMIN', 'USER'), getTemperatureBuckets);

// Consulter les mesures : ADMIN et USER
router.get('/:deviceId', protect, authorize('ADMIN', 'USER'), getMeasurements);

module.exports = router;
