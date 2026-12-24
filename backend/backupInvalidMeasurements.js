require('dns').setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config({ path: './backend/.env' });
const mongoose = require('mongoose');
const fs = require('fs');

async function backup() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const collection = mongoose.connection.collection('measurements');

        const records = await collection.find({
            timestamp: { $lt: new Date('2020-01-01') }
        }).toArray();

        fs.writeFileSync(
            './backend/invalidMeasurementsBackup.json',
            JSON.stringify(records, null, 2)
        );

        console.log('Sauvegarde effectuée :', records.length, 'documents');
        console.log('Fichier : backend/invalidMeasurementsBackup.json');

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

backup();
