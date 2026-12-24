require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function verify() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const collection = mongoose.connection.collection('measurements');
        const limit = new Date(Date.now() - 90 * 86400000);

        const oldCount = await collection.countDocuments({
            timestamp: { $lt: limit }
        });

        console.log('Date limite :', limit);
        console.log('Mesures de plus de 90 jours :', oldCount);
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

verify();
