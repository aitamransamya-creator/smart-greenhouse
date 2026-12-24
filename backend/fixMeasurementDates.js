require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');

async function fixDates() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const collection = mongoose.connection.collection('measurements');

        const records = await collection.find({
            timestamp: { $lt: new Date('2020-01-01') }
        }).toArray();

        let corrected = 0;

        for (const record of records) {
            const realCreationDate = record._id.getTimestamp();

            await collection.updateOne(
                { _id: record._id },
                { $set: { timestamp: realCreationDate } }
            );

            corrected++;
        }

        console.log('Mesures corrigées :', corrected);

        const remaining = await collection.countDocuments({
            timestamp: { $lt: new Date('2020-01-01') }
        });

        console.log('Dates encore incorrectes :', remaining);

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

fixDates();
