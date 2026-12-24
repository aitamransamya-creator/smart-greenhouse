
const Threshold = require('../models/Threshold');

// Consulter les seuils d'un appareil
const getThresholds = async (req, res) => {
    try {
        const threshold = await Threshold.findOne({
            deviceId: req.params.deviceId
        });

        if (!threshold) {
            return res.status(404).json({
                message: 'Aucun seuil configuré pour cet appareil.'
            });
        }

        res.status(200).json(threshold);

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération des seuils.',
            error: error.message
        });
    }
};

// Modifier les seuils (ADMIN uniquement)
const updateThresholds = async (req, res) => {
    try {
        const {
            temperatureMin,
            temperatureMax,
            humidityMin,
            humidityMax,
            isActive
        } = req.body;

        const threshold = await Threshold.findOneAndUpdate(
            { deviceId: req.params.deviceId },
            {
                temperatureMin,
                temperatureMax,
                humidityMin,
                humidityMax,
                isActive
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!threshold) {
            return res.status(404).json({
                message: 'Seuils introuvables pour cet appareil.'
            });
        }

        res.status(200).json({
            message: 'Seuils mis à jour avec succès.',
            threshold
        });

    } catch (error) {
        res.status(400).json({
            message: 'Erreur lors de la modification des seuils.',
            error: error.message
        });
    }
};

module.exports = {
    getThresholds,
    updateThresholds
};

