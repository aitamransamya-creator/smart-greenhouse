
const client = require('./mqttClient');

const Measurement = require('../models/Measurement');
const Device = require('../models/Device');
const Threshold = require('../models/Threshold');
const Alert = require('../models/Alert');

const OFFLINE_TIMEOUT = 30000;
const CHECK_INTERVAL = 10000;

// =====================================
// PARAMETRES DE DETECTION DES ANOMALIES
// =====================================

const TEMP_CHANGE_LIMIT = 5;
const HUMIDITY_CHANGE_LIMIT = 15;
const STUCK_MEASUREMENTS_LIMIT = 30;

const previousMeasurements = new Map();

// =====================================
// 1. CREER OU METTRE A JOUR UNE ALERTE
// =====================================

async function createAlert(alertData) {
    try {
        await Alert.updateOne(
            {
                deviceId: alertData.deviceId,
                type: alertData.type,
                message: alertData.message,
                resolved: false
            },
            {
                $set: {
                    cause: alertData.cause,
                    severity: alertData.severity
                },
                $setOnInsert: {
                    deviceId: alertData.deviceId,
                    type: alertData.type,
                    message: alertData.message,
                    resolved: false,
                    acknowledged: false,
                    timestamp: new Date()
                }
            },
            { upsert: true }
        );
    } catch (error) {
        if (error.code !== 11000) {
            console.error('Erreur création alerte :', error.message);
        }
    }
}

// =====================================
// 2. RESOUDRE UNE ALERTE
// =====================================

async function resolveAlert(deviceId, type, message) {
    const result = await Alert.updateMany(
        {
            deviceId,
            type,
            message,
            resolved: false
        },
        {
            $set: { resolved: true }
        }
    );

    return result.modifiedCount;
}

// =====================================
// 3. DETECTION DES ANOMALIES
// =====================================

async function detectAnomalies(deviceId, temperature, humidity) {

    const previous = previousMeasurements.get(deviceId);

    let temperatureStuck = 0;
    let humidityStuck = 0;

    if (previous) {

        // Détection des variations rapides
        const temperatureChange = Math.abs(
            temperature - previous.temperature
        );

        const humidityChange = Math.abs(
            humidity - previous.humidity
        );

        if (temperatureChange > TEMP_CHANGE_LIMIT) {
            await createAlert({
                deviceId,
                type: 'anomaly',
                severity: 'warning',
                message: 'Variation rapide de température',
                cause: `Variation de ${temperatureChange.toFixed(2)} °C entre deux mesures.`
            });
        } else {
            await resolveAlert(
                deviceId,
                'anomaly',
                'Variation rapide de température'
            );
        }

        if (humidityChange > HUMIDITY_CHANGE_LIMIT) {
            await createAlert({
                deviceId,
                type: 'anomaly',
                severity: 'warning',
                message: 'Variation rapide d’humidité',
                cause: `Variation de ${humidityChange.toFixed(2)} % entre deux mesures.`
            });
        } else {
            await resolveAlert(
                deviceId,
                'anomaly',
                'Variation rapide d’humidité'
            );
        }

        // Détection des valeurs bloquées
        temperatureStuck =
            temperature === previous.temperature
                ? previous.temperatureStuck + 1
                : 0;

        humidityStuck =
            humidity === previous.humidity
                ? previous.humidityStuck + 1
                : 0;

        if (temperatureStuck >= STUCK_MEASUREMENTS_LIMIT) {
            await createAlert({
                deviceId,
                type: 'anomaly',
                severity: 'warning',
                message: 'Température bloquée',
                cause: `Température identique pendant ${temperatureStuck + 1} mesures consécutives.`
            });
        } else {
            await resolveAlert(
                deviceId,
                'anomaly',
                'Température bloquée'
            );
        }

        if (humidityStuck >= STUCK_MEASUREMENTS_LIMIT) {
            await createAlert({
                deviceId,
                type: 'anomaly',
                severity: 'warning',
                message: 'Humidité bloquée',
                cause: `Humidité identique pendant ${humidityStuck + 1} mesures consécutives.`
            });
        } else {
            await resolveAlert(
                deviceId,
                'anomaly',
                'Humidité bloquée'
            );
        }
    }

    previousMeasurements.set(deviceId, {
        temperature,
        humidity,
        temperatureStuck,
        humidityStuck
    });
}

// =====================================
// 4. CONNEXION MQTT
// =====================================

client.on('connect', () => {
    client.subscribe(process.env.MQTT_TOPIC_TELEMETRY, (error) => {
        if (error) {
            console.error('Erreur abonnement MQTT :', error.message);
        } else {
            console.log('Abonnement au topic des mesures réussi !');
        }
    });
});

// =====================================
// 5. RECEPTION DES MESURES
// =====================================

client.on('message', async (topic, message) => {
    if (topic !== process.env.MQTT_TOPIC_TELEMETRY) return;

    try {
        const data = JSON.parse(message.toString());
        const { deviceId, temperature, humidity } = data;

        if (
            !deviceId ||
            typeof temperature !== 'number' ||
            typeof humidity !== 'number' ||
            !Number.isFinite(temperature) ||
            !Number.isFinite(humidity)
        ) {
            console.log('Mesure MQTT invalide.');
            return;
        }

        const device = await Device.findOne({ deviceId });

        if (!device) {
            console.log('Appareil inconnu :', deviceId);
            return;
        }

        // Enregistrer la mesure
        await Measurement.create({
            deviceId,
            temperature,
            humidity,
            source: data.source === 'real' ? 'real' : 'simulated',
            timestamp: new Date()
        });

        // Actualiser le statut
        await Device.updateOne(
            { deviceId },
            {
                status: 'online',
                lastSeen: new Date()
            }
        );

        console.log('Mesure MQTT enregistrée :', {
            deviceId,
            temperature,
            humidity
        });

        // Résoudre l'alerte Offline
        const offlineResolved = await resolveAlert(
            deviceId,
            'offline',
            'Appareil hors ligne'
        );

        if (offlineResolved > 0) {
            console.log('Alerte Offline résolue :', deviceId);
        }

        // Détection des anomalies
        await detectAnomalies(deviceId, temperature, humidity);

        // =====================================
        // 6. VERIFICATION DES SEUILS
        // =====================================

        const threshold = await Threshold.findOne({
            deviceId,
            isActive: true
        });

        if (!threshold) return;

        const currentMessages = [];

        if (temperature < threshold.temperatureMin) {
            const msg = 'Température trop basse';
            currentMessages.push(msg);

            await createAlert({
                deviceId,
                type: 'threshold',
                severity: 'warning',
                message: msg,
                cause: `Valeur mesurée : ${temperature} °C | Limite minimale : ${threshold.temperatureMin} °C`
            });
        }

        if (temperature > threshold.temperatureMax) {
            const msg = 'Température trop élevée';
            currentMessages.push(msg);

            await createAlert({
                deviceId,
                type: 'threshold',
                severity: 'warning',
                message: msg,
                cause: `Valeur mesurée : ${temperature} °C | Limite maximale : ${threshold.temperatureMax} °C`
            });
        }

        if (humidity < threshold.humidityMin) {
            const msg = 'Humidité trop basse';
            currentMessages.push(msg);

            await createAlert({
                deviceId,
                type: 'threshold',
                severity: 'warning',
                message: msg,
                cause: `Valeur mesurée : ${humidity} % | Limite minimale : ${threshold.humidityMin} %`
            });
        }

        if (humidity > threshold.humidityMax) {
            const msg = 'Humidité trop élevée';
            currentMessages.push(msg);

            await createAlert({
                deviceId,
                type: 'threshold',
                severity: 'warning',
                message: msg,
                cause: `Valeur mesurée : ${humidity} % | Limite maximale : ${threshold.humidityMax} %`
            });
        }

        const activeAlerts = await Alert.find({
            deviceId,
            type: 'threshold',
            resolved: false
        });

        for (const alert of activeAlerts) {
            if (!currentMessages.includes(alert.message)) {
                await resolveAlert(
                    deviceId,
                    'threshold',
                    alert.message
                );

                console.log('Alerte résolue :', alert.message);
            }
        }

    } catch (error) {
        console.error('Erreur traitement MQTT :', error.message);
    }
});

// =====================================
// 7. DETECTION OFFLINE
// =====================================

setInterval(async () => {
    try {
        const devices = await Device.find({ status: 'online' });

        for (const device of devices) {
            const inactive =
                !device.lastSeen ||
                Date.now() - new Date(device.lastSeen).getTime() > OFFLINE_TIMEOUT;

            if (inactive) {
                await Device.updateOne(
                    { deviceId: device.deviceId },
                    { status: 'offline' }
                );

                await createAlert({
                    deviceId: device.deviceId,
                    type: 'offline',
                    severity: 'critical',
                    message: 'Appareil hors ligne',
                    cause: 'Aucune mesure reçue depuis plus de 30 secondes'
                });

                console.log(`Appareil ${device.deviceId} passé offline.`);
            }
        }
    } catch (error) {
        console.error('Erreur vérification appareils :', error.message);
    }
}, CHECK_INTERVAL);
