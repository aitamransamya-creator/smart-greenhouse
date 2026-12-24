
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function checkAdmin() {
    try {
        await connectDB();

        const admin = await User.findOne({
            email: process.env.ADMIN_EMAIL
        });

        console.log('ADMIN trouvé :', !!admin);

        if (admin) {
            console.log('Rôle ADMIN :', admin.role);

            const valid = await bcrypt.compare(
                process.env.ADMIN_PASSWORD,
                admin.password
            );

            console.log('Mot de passe .env valide :', valid);
        }
    } catch (error) {
        console.log('Erreur :', error.message);
    } finally {
        await mongoose.connection.close();
    }
}

checkAdmin();
