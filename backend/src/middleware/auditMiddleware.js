const AuditLog = require('../models/AuditLog');

const auditMiddleware = (req, res, next) => {
    res.on('finish', async () => {
        try {
            const methods = ['POST', 'PUT', 'PATCH', 'DELETE'];

            if (
                !req.user ||
                !methods.includes(req.method) ||
                res.statusCode < 200 ||
                res.statusCode >= 300
            ) {
                return;
            }

            await AuditLog.create({
                userId: req.user.id,
                role: req.user.role,
                action: `${req.method} ${req.originalUrl}`,
                method: req.method,
                route: req.originalUrl,
                statusCode: res.statusCode,
                ip: req.ip
            });

            console.log('Action enregistrée dans le journal d’audit.');

        } catch (error) {
            console.error('Erreur journal audit :', error.message);
        }
    });

    next();
};

module.exports = auditMiddleware;