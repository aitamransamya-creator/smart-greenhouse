require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function inspectOldMeasurements() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const collection = mongoose.connection.collection('measurements');
        const limit = new Date(Date.now() - 90 * 86400000);

        const records = await collection.find(
            { timestamp: { $lt: limit } },
            {
                projection: {
                    _id: 1,
                    deviceId: 1,
                    temperature: 1,
                    humidity: 1,
                    source: 1,
                    timestamp: 1
                }
            }
        ).sort({ timestamp: 1 }).toArray();

        console.table(records.map(record => ({
            id: record._id.toString(),
            createdAt: record._id.getTimestamp(),
            timestamp: record.timestamp,
            temperature: record.temperature,
            humidity: record.humidity,
            source: record.source
        })));

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

inspectOldMeasurements();
