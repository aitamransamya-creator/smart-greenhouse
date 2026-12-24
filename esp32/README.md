# ESP32 – Smart Greenhouse

## 1. Présentation

Ce dossier contient le programme embarqué du système Smart Greenhouse Monitoring System. Il permet de collecter les données environnementales de la serre et de communiquer avec le backend à travers MQTT.

## 2. Matériel utilisé

- ESP32
- Capteur de température et d'humidité DHT22
- LED blanche externe
- Résistance
- Breadboard et fils de connexion

## 3. Brochage

| Composant | Broche ESP32 |
|---|---|
| DHT22 | GPIO 13 |
| LED blanche externe | GPIO 27 |

## 4. Fonctionnalités

- Lecture de la température et de l'humidité à partir du DHT22.
- Connexion au réseau Wi-Fi.
- Connexion au broker MQTT.
- Publication périodique des mesures.
- Réception des commandes MQTT pour contrôler la LED.
- Reconnexion en cas de perte de connexion.

## 5. Communication MQTT

Les topics utilisés sont :

- **Mesures :** `kit-esp32/02/B/GREENHOUSE/telemetry`
- **Commandes LED :** `kit-esp32/02/B/GREENHOUSE/commands/led`
- **État :** `kit-esp32/02/B/GREENHOUSE/status`

Les mesures sont envoyées périodiquement au backend via le broker MQTT.

## 6. Fichier principal

Le programme Arduino se trouve dans :

`src/main.ino`

## 7. Installation et téléversement

1. Ouvrir le fichier `src/main.ino` dans Arduino IDE.
2. Installer les bibliothèques nécessaires.
3. Sélectionner la carte ESP32 et le port série correspondant.
4. Vérifier la configuration Wi-Fi et MQTT dans le programme, sans publier les identifiants.
5. Compiler et téléverser le programme sur l'ESP32.

## 8. Résultat

L'ESP32 transmet les mesures réelles du capteur DHT22 au système Smart Greenhouse. Il reçoit également les commandes de contrôle de la LED depuis le backend.