
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');

const connectDB = require('./src/config/db');

const authRoutes = require('./src/routes/authRoutes');
const testRoutes = require('./src/routes/testRoutes');
const deviceRoutes = require('./src/routes/deviceRoutes');
const measurementRoutes = require('./src/routes/measurementRoutes');
const ledRoutes = require('./src/routes/ledRoutes');
const alertRoutes = require('./src/routes/alertRoutes');
const thresholdRoutes = require('./src/routes/thresholdRoutes');
const ventilationRoutes = require('./src/routes/ventilationRoutes');
require('./src/mqtt/mqttHandler');
const auditRoutes = require('./src/routes/auditRoutes');
const auditMiddleware = require('./src/middleware/auditMiddleware');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(auditMiddleware);
app.use('/api/ventilation', ventilationRoutes);
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/test', testRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/led', ledRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/thresholds', thresholdRoutes);
app.get('/', (req, res) => {
    res.json({
        message: 'Smart Greenhouse API fonctionne !'
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    });
};

startServer();
