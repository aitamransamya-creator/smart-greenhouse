# Smart Greenhouse Monitoring System 🌱

## 1. Présentation du projet

Smart Greenhouse est un système intelligent de surveillance d'une serre développé dans le cadre d'un mini-projet IoT.

Le système utilise un ESP32 équipé d'un capteur DHT22 pour mesurer la température et l'humidité. Les données sont transmises via MQTT à un backend Node.js et stockées dans une base de données MongoDB.

Une interface web développée avec React permet de visualiser les mesures, consulter les alertes et contrôler certains équipements à distance.

## 2. Objectifs

- Surveiller la température et l'humidité de la serre.
- Collecter et enregistrer les mesures environnementales.
- Communiquer avec l'ESP32 à travers MQTT.
- Consulter les données depuis un dashboard web.
- Détecter les situations anormales.
- Gérer les seuils et les alertes.
- Contrôler des équipements à distance.
- Sécuriser l'accès à l'application.

## 3. Architecture du système

Le projet est organisé autour de cinq composants :

1. **ESP32 :** acquisition des mesures avec le capteur DHT22 et commande de la LED.
2. **Communication MQTT :** échange des mesures et des commandes avec Mosquitto.
3. **Backend :** API REST développée avec Node.js et Express.
4. **Base de données :** stockage des utilisateurs, appareils, mesures, seuils et alertes avec MongoDB.
5. **Frontend :** interface React pour la surveillance et le contrôle du système.

## 4. Technologies utilisées

| Partie | Technologies |
|---|---|
| Microcontrôleur | ESP32 |
| Capteur | DHT22 |
| Communication | MQTT |
| Broker MQTT | Mosquitto |
| Backend | Node.js, Express.js |
| Base de données | MongoDB, Mongoose |
| Frontend | React, Vite |
| Authentification | JWT, bcrypt |
| Graphiques | Recharts |

## 5. Fonctionnalités réalisées

### Acquisition et communication
- Acquisition de la température et de l'humidité.
- Transmission périodique des mesures par MQTT.
- Réception des commandes MQTT.
- Reconnexion après une interruption de communication.

### Stockage et consultation
- Enregistrement des mesures dans MongoDB.
- Consultation de l'historique.
- Affichage des données en temps réel sur le dashboard.
- Visualisation des graphiques.
- Exportation de l'historique au format CSV.

### Surveillance et alertes
- Configuration des seuils de température et d'humidité.
- Détection des dépassements de seuils.
- Détection de certaines anomalies de mesures.
- Détection de la déconnexion de l'ESP32.
- Affichage des alertes et du diagnostic global.

### Commande et sécurité
- Contrôle à distance de la LED.
- Gestion d'une ventilation simulée.
- Authentification avec JWT.
- Hachage des mots de passe avec bcrypt.
- Gestion des rôles ADMIN et USER.

### Agrégation MongoDB
- `$match` : filtrage des mesures.
- `$group` : calcul des statistiques.
- `$bucket` : répartition des mesures par plages de température.
- Indexation et suppression automatique des mesures après 90 jours avec TTL.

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
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── README.md
│
├── mosquitto/
│
├── database/
│   ├── collections-et-index.md
│   └── documentation.md
│
├── documentation/
│   └── diagrammes/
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

Créer le fichier `.env` à partir de `.env.example`, puis renseigner les variables d'environnement nécessaires.

Lancer le serveur :

```bash
npx nodemon server.js
```

Le backend est accessible sur :

`http://localhost:5000`

### Lancement du frontend

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

L'interface est accessible sur :

`http://localhost:5173`

### Configuration de l'ESP32

Ouvrir `esp32/src/main.ino` avec Arduino IDE, configurer les paramètres Wi-Fi et MQTT, puis téléverser le programme sur la carte ESP32.

## 8. Sécurité

L'application utilise une authentification JWT et une gestion des rôles ADMIN et USER.

Les mots de passe sont hachés avec bcrypt.

Les informations sensibles sont conservées dans des variables d'environnement et ne doivent jamais être publiées sur GitHub.

## 9. Documentation

Les documents complémentaires sont disponibles dans les dossiers suivants :

- `backend/` : code du serveur et API REST.
- `database/` : documentation MongoDB, collections et index.
- `esp32/` : programme embarqué et documentation matérielle.
- `documentation/diagrammes/` : diagrammes UML et architecture.

## 10. Équipe du projet

Projet réalisé dans le cadre du module IoT.

**Sujet :** Smart Greenhouse Monitoring System

## 11. Conclusion

Ce projet permet de mettre en pratique les concepts de l'Internet des objets à travers la collecte, la transmission, le stockage et la visualisation des données environnementales d'une serre. Il intègre également des mécanismes de surveillance, d'alerte, de sécurité et de commande à distance.