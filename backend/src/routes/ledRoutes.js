
const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const mqttClient = require('../mqtt/mqttClient');

router.post('/', protect, authorize('ADMIN'), (req, res) => {
    const { state } = req.body;

    if (!['ON', 'OFF'].includes(state)) {
        return res.status(400).json({
            message: 'Commande invalide. Utilisez ON ou OFF.'
        });
    }

    const topic = process.env.MQTT_TOPIC_LED;

    if (!topic) {
        return res.status(500).json({
            message: 'Topic MQTT LED non configuré.'
        });
    }

    if (!mqttClient.connected) {
        return res.status(503).json({
            message: 'Connexion MQTT indisponible.'
        });
    }

    mqttClient.publish(topic, state, { qos: 0, retain: false }, (error) => {
        if (error) {
            return res.status(500).json({
                message: 'Erreur lors de l’envoi de la commande LED.'
            });
        }

        console.log(`Commande LED envoyée : ${state}`);

        return res.json({
            message: `Commande LED ${state} envoyée avec succès.`,
            state
        });
    });
});

module.exports = router;
