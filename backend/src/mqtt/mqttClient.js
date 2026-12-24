
const mqtt = require('mqtt');

const client = mqtt.connect(
    `mqtt://${process.env.MQTT_HOST}:${process.env.MQTT_PORT}`,
    {
        username: process.env.MQTT_USERNAME,
        password: process.env.MQTT_PASSWORD
    }
);

client.on('connect', () => {
    console.log('Connexion MQTT réussie !');
});

client.on('error', (error) => {
    console.error('Erreur MQTT :', error.message);
});

client.on('close', () => {
    console.log('Connexion MQTT fermée.');
});

module.exports = client;
