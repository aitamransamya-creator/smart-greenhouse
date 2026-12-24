require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const collection = mongoose.connection.collection('measurements');

        const count = await collection.countDocuments({
            timestamp: { $lt: new Date('2020-01-01') }
        });

        console.log('Mesures avec une date avant 2020 :', count);
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

check();
