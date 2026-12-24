require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');

const resetAdminPassword = async () => {
    try {
        await connectDB();

        const admin = await User.findOne({
            email: process.env.ADMIN_EMAIL
        });

        if (!admin) {
            console.log('ADMIN introuvable.');
            return;
        }

        admin.password = process.env.ADMIN_PASSWORD;
        await admin.save();

        console.log('Mot de passe ADMIN réinitialisé !');

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.connection.close();
    }
};

resetAdminPassword();
