
const express = require('express');
const router = express.Router();

const {
    getDevices,
    createDevice,
    updateDevice,
    deleteDevice
} = require('../controllers/deviceController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Toutes les opérations sont réservées à ADMIN
router.get('/', protect, authorize('ADMIN'), getDevices);
router.post('/', protect, authorize('ADMIN'), createDevice);
router.put('/:id', protect, authorize('ADMIN'), updateDevice);
router.delete('/:id', protect, authorize('ADMIN'), deleteDevice);

module.exports = router;
