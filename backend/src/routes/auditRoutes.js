const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const { getAuditLogs } = require('../controllers/auditController');

// Consultation réservée à ADMIN
router.get('/', protect, authorize('ADMIN'), getAuditLogs);

module.exports = router;