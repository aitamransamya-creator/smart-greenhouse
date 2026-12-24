
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        index: true
    },

    type: {
        type: String,
        enum: ['threshold', 'anomaly', 'offline'],
        required: true
    },

    severity: {
        type: String,
        enum: ['info', 'warning', 'critical'],
        default: 'warning'
    },

    message: {
        type: String,
        required: true
    },

    cause: {
        type: String,
        default: ''
    },

    acknowledged: {
        type: Boolean,
        default: false
    },

    resolved: {
        type: Boolean,
        default: false
    },

    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

alertSchema.index({ deviceId: 1, timestamp: -1 });

// Une seule alerte non résolue par appareil, type et message.
alertSchema.index(
    { deviceId: 1, type: 1, message: 1 },
    {
        unique: true,
        partialFilterExpression: { resolved: false }
    }
);

module.exports = mongoose.model('Alert', alertSchema);
