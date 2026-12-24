const AuditLog = require('../models/AuditLog');

const getAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find()
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .limit(200);

        res.status(200).json({
            count: logs.length,
            logs
        });

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération du journal.',
            error: error.message
        });
    }
};

module.exports = { getAuditLogs };