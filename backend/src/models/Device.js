
const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    zone: {
        type: String,
        default: 'Serre principale'
    },

    status: {
        type: String,
        enum: ['online', 'offline'],
        default: 'offline'
    },

    ledState: {
        type: Boolean,
        default: false
    },
    ventilationState: {
    type: Boolean,
    default: false
},

    lastSeen: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Device', deviceSchema);
