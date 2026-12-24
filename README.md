# Smart Greenhouse Monitoring System 🌱

## 1. Présentation du projet

Smart Greenhouse est un système intelligent de surveillance d'une serre développé dans le cadre d'un mini-projet IoT.

Le système utilise un ESP32 équipé d'un capteur DHT22 pour mesurer la température et l'humidité. Les données sont transmises via MQTT à un backend Node.js et stockées dans une base de données MongoDB.

Une interface web React permet de consulter les mesures et de contrôler une LED à distance.

## 2. Objectifs

- Surveiller la température et l'humidité de la serre.
- Collecter et enregistrer les mesures environnementales.
- Communiquer avec l'ESP32 à travers MQTT.
- Consulter les données depuis un dashboard web.
- Contrôler une LED à distance.
- Sécuriser l'accès à l'application avec une authentification.

## 3. Architecture du système

Le projet est organisé autour de quatre parties principales :

1. **ESP32 :** acquisition des mesures avec le capteur DHT22 et contrôle de la LED.
2. **Communication MQTT :** échange des mesures et des commandes.
3. **Backend :** API REST développée avec Node.js et Express.
4. **Frontend et base de données :** interface React et stockage MongoDB.

## 4. Technologies utilisées

| Partie | Technologies |
|---|---|
| Microcontrôleur | ESP32 |
| Capteur | DHT22 |
| Communication | MQTT |
| Broker MQTT | Mosquitto |
| Backend | Node.js, Express.js |
| Base de données | MongoDB, Mongoose |
| Frontend | React |
| Authentification | JWT, bcrypt |
| Visualisation | Recharts |

## 5. Fonctionnalités réalisées

- Acquisition de la température et de l'humidité.
- Transmission des mesures par MQTT.
- Enregistrement des mesures dans MongoDB.
- Affichage des données en temps réel sur le dashboard.
- Consultation de l'historique des mesures.
- Affichage des graphiques.
- Affichage des alertes sur le dashboard.
- Contrôle à distance de la LED.
- Authentification des utilisateurs.
- Gestion des rôles ADMIN et USER.
- Exportation de l'historique au format CSV.

## 6. Structure du projet

```text
smart-project/
│
├── esp32/
│   ├── src/
│   │   └── main.ino
│   └── README.md
│
├── backend/
│   ├── src/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── mosquitto/
│
├── database/
│   ├── collections-et-index.md
│   └── documentation.md
│
├── documentation/
│   ├── rapports/
│   ├── diagrammes/
│   └── photos_prototype/
│
└── README.md
```

## 7. Installation et lancement

### Prérequis

- Node.js et npm.
- MongoDB.
- Mosquitto MQTT Broker.
- Arduino IDE.
- Carte ESP32.

### Lancement du backend

```bash
cd backend
npm install
```

Configurer le fichier `.env` avec les informations de connexion nécessaires, puis lancer :

```bash
npx nodemon server.js
```

### Lancement du frontend

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

### Configuration de l'ESP32

Ouvrir le fichier `esp32/src/main.ino` avec Arduino IDE, vérifier la configuration Wi-Fi et MQTT, puis téléverser le programme sur la carte ESP32.

## 8. Sécurité

L'application utilise une authentification JWT et une gestion des rôles. Les mots de passe sont hachés avec bcrypt.

Les informations sensibles sont conservées dans des variables d'environnement et ne doivent pas être publiées dans le dépôt GitHub.

## 9. Équipe du projet

Projet réalisé dans le cadre du module IoT.

**Sujet :** Smart Greenhouse Monitoring System

## 10. Conclusion

Ce projet permet de mettre en pratique les concepts de l'Internet des objets à travers la collecte, la transmission, le stockage et la visualisation des données environnementales d'une serre.