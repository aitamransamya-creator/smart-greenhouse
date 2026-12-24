
require('dotenv').config();

async function testLogin() {
    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD
            })
        });

        const data = await response.json();

        console.log('Statut HTTP :', response.status);
        console.log('Message :', data.message);
        console.log('Token reçu :', !!data.token);

    } catch (error) {
        console.log('Erreur :', error.message);
    }
}

testLogin();
