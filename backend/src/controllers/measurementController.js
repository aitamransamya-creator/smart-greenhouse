
const Measurement = require('../models/Measurement');
const Device = require('../models/Device');

// Ajouter une mesure
const createMeasurement = async (req, res) => {
    try {
        const { deviceId, temperature, humidity, source } = req.body;

        if (
            !deviceId ||
            temperature === undefined ||
            humidity === undefined ||
            !source
        ) {
            return res.status(400).json({
                message: 'Tous les champs sont obligatoires.'
            });
        }

        if (!['real', 'simulated'].includes(source)) {
            return res.status(400).json({
                message: 'La source doit être real ou simulated.'
            });
        }

        const device = await Device.findOne({ deviceId });

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }

        const measurement = await Measurement.create({
            deviceId,
            temperature,
            humidity,
            source
        });

        res.status(201).json({
            message: 'Mesure enregistrée avec succès.',
            measurement
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Consulter les mesures
const getMeasurements = async (req, res) => {
    try {
        const measurements = await Measurement
            .find({ deviceId: req.params.deviceId })
            .sort({ timestamp: -1 });

        res.status(200).json(measurements);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Statistiques avec $match et $group
const getMeasurementStats = async (req, res) => {
    try {
        const { deviceId } = req.params;
        const { startDate, endDate } = req.query;

        const match = { deviceId };

        if (startDate || endDate) {
            match.timestamp = {};

            if (startDate) {
                const start = new Date(startDate);

                if (isNaN(start.getTime())) {
                    return res.status(400).json({
                        message: 'Date de début invalide.'
                    });
                }

                match.timestamp.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (isNaN(end.getTime())) {
                    return res.status(400).json({
                        message: 'Date de fin invalide.'
                    });
                }

                match.timestamp.$lte = end;
            }
        }

        const stats = await Measurement.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$deviceId',
                    averageTemperature: { $avg: '$temperature' },
                    minTemperature: { $min: '$temperature' },
                    maxTemperature: { $max: '$temperature' },
                    averageHumidity: { $avg: '$humidity' },
                    minHumidity: { $min: '$humidity' },
                    maxHumidity: { $max: '$humidity' },
                    totalMeasurements: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json(
            stats[0] || {
                _id: deviceId,
                totalMeasurements: 0,
                message: 'Aucune mesure trouvée.'
            }
        );

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Répartition des mesures par plages de température avec $bucket
const getTemperatureBuckets = async (req, res) => {
    try {
        const { deviceId } = req.params;

        const buckets = await Measurement.aggregate([
            {
                $match: {
                    deviceId,
                    temperature: { $type: 'number' }
                }
            },
            {
                $bucket: {
                    groupBy: '$temperature',
                    boundaries: [-50, 15, 25, 35, 100],
                    default: 'Hors limites',
                    output: {
                        totalMeasurements: { $sum: 1 },
                        averageHumidity: { $avg: '$humidity' }
                    }
                }
            }
        ]);

        res.status(200).json(buckets);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createMeasurement,
    getMeasurements,
    getMeasurementStats,
    getTemperatureBuckets
};