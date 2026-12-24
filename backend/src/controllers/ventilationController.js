const Device = require('../models/Device');

// Récupérer l'état de la ventilation
const getVentilationState = async (req, res) => {
    try {
        const device = await Device.findOne({
            deviceId: req.params.deviceId
        });

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }

        res.status(200).json({
            deviceId: device.deviceId,
            ventilationState: device.ventilationState
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération de la ventilation.',
            error: error.message
        });
    }
};

// Activer ou désactiver la ventilation simulée
const updateVentilationState = async (req, res) => {
    try {
        const { state } = req.body;

        if (typeof state !== 'boolean') {
            return res.status(400).json({
                message: 'Utilisez true pour activer ou false pour désactiver.'
            });
        }

        const device = await Device.findOneAndUpdate(
            { deviceId: req.params.deviceId },
            { ventilationState: state },
            { new: true, runValidators: true }
        );

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }

        res.status(200).json({
            message: `Ventilation ${state ? 'activée' : 'désactivée'} avec succès.`,
            ventilationState: device.ventilationState
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la modification de la ventilation.',
            error: error.message
        });
    }
};

module.exports = {
    getVentilationState,
    updateVentilationState
};