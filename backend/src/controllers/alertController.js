
const Alert = require('../models/Alert');

// Consulter les alertes d'un appareil
const getAlerts = async (req, res) => {
    try {
        const { deviceId } = req.params;

        const alerts = await Alert.find({ deviceId })
            .sort({ timestamp: -1 });

        res.status(200).json(alerts);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération des alertes.',
            error: error.message
        });
    }
};

// Prendre en compte une alerte
const acknowledgeAlert = async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { acknowledged: true },
            { new: true, runValidators: true }
        );

        if (!alert) {
            return res.status(404).json({
                message: 'Alerte introuvable.'
            });
        }

        res.status(200).json({
            message: 'Alerte prise en compte.',
            alert
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la mise à jour de l’alerte.',
            error: error.message
        });
    }
};

module.exports = {
    getAlerts,
    acknowledgeAlert
};
