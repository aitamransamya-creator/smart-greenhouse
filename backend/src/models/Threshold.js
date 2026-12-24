
const mongoose = require('mongoose');

const thresholdSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        unique: true
    },

    temperatureMin: {
        type: Number,
        required: true,
        default: 15
    },

    temperatureMax: {
        type: Number,
        required: true,
        default: 35
    },

    humidityMin: {
        type: Number,
        required: true,
        default: 40
    },

    humidityMax: {
        type: Number,
        required: true,
        default: 80
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

thresholdSchema.pre('validate', function () {
    if (this.temperatureMin >= this.temperatureMax) {
        this.invalidate(
            'temperatureMax',
            'La température maximale doit être supérieure à la minimale.'
        );
    }

    if (this.humidityMin >= this.humidityMax) {
        this.invalidate(
            'humidityMax',
            "L'humidité maximale doit être supérieure à la minimale."
        );
    }
});

module.exports = mongoose.model('Threshold', thresholdSchema);
