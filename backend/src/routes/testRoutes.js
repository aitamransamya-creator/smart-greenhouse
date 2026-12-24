const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');

// Accessible à tout utilisateur connecté
router.get('/profile', protect, (req, res) => {
    res.json({
        message: 'Accès autorisé !',
        user: req.user
    });
});

// Accessible uniquement à ADMIN
router.get('/admin', protect, authorize('ADMIN'), (req, res) => {
    res.json({
        message: 'Bienvenue dans l espace ADMIN !'
    });
});

module.exports = router;