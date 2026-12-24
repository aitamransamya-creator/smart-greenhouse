
const Device = require('../models/Device');

// Afficher tous les appareils
const getDevices = async (req, res) => {
    try {
        const devices = await Device.find();

        res.status(200).json(devices);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Ajouter un appareil
const createDevice = async (req, res) => {
    try {
        // Diagnostic temporaire
        console.log("Content-Type :", req.headers['content-type']);
        console.log("Request Body :", req.body);

        if (!req.body) {
            return res.status(400).json({
                message: "Le serveur n'a pas reçu de données JSON."
            });
        }

        const { deviceId, name, zone } = req.body;

        if (!deviceId || !name) {
            return res.status(400).json({
                message: 'deviceId et name sont obligatoires.'
            });
        }

        const existingDevice = await Device.findOne({ deviceId });

        if (existingDevice) {
            return res.status(400).json({
                message: 'Cet appareil existe déjà.'
            });
        }

        const device = await Device.create({
            deviceId,
            name,
            zone
        });

        res.status(201).json({
            message: 'Appareil ajouté avec succès.',
            device
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Modifier un appareil
const updateDevice = async (req, res) => {
    try {
        const device = await Device.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }

        res.json({
            message: 'Appareil modifié avec succès.',
            device
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un appareil
const deleteDevice = async (req, res) => {
    try {
        const device = await Device.findByIdAndDelete(req.params.id);

        if (!device) {
            return res.status(404).json({
                message: 'Appareil introuvable.'
            });
        }

        res.json({
            message: 'Appareil supprimé avec succès.'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDevices,
    createDevice,
    updateDevice,
    deleteDevice
};
