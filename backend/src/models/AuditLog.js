const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    role: {
        type: String,
        enum: ['ADMIN', 'USER'],
        required: true
    },
    action: {
        type: String,
        required: true
    },
    method: {
        type: String,
        required: true
    },
    route: {
        type: String,
        required: true
    },
    statusCode: {
        type: Number,
        required: true
    },
    ip: String
}, {
    timestamps: true
});

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);