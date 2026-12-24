
const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        index: true
    },

    temperature: {
        type: Number,
        required: true
    },

    humidity: {
        type: Number,
        required: true
    },

    source: {
        type: String,
        enum: ['real', 'simulated'],
        required: true
    },

    timestamp: {
        type: Date,
        default: Date.now,
        required: true
    }
});

// Index pour rechercher rapidement les mesures d'un appareil
// par ordre chronologique.
measurementSchema.index({ deviceId: 1, timestamp: -1 });

measurementSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('Measurement', measurementSchema);

