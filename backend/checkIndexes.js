require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function checkIndexes() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const indexes = await mongoose.connection
            .collection('measurements')
            .indexes();

        console.table(indexes.map(index => ({
            name: index.name,
            keys: JSON.stringify(index.key),
            TTL: index.expireAfterSeconds ?? 'Absent'
        })));
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

checkIndexes();


