require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function checkRetention() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const collection = mongoose.connection.collection('measurements');
        const limit = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

        const oldCount = await collection.countDocuments({
            timestamp: { $lt: limit }
        });

        const oldest = await collection.findOne(
            {},
            { sort: { timestamp: 1 }, projection: { timestamp: 1 } }
        );

        console.log('Date limite :', limit);
        console.log('Mesures de plus de 90 jours :', oldCount);
        console.log('Plus ancienne mesure :', oldest?.timestamp || 'Aucune');
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkRetention();
