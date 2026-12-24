# ESP32 – Smart Greenhouse

Ce dossier contient le programme embarqué utilisé dans le projet Smart Greenhouse Monitoring System.

## Matériel utilisé
- ESP32
- Capteur de température et d'humidité DHT22
- LED blanche externe
- Résistance
- Breadboard et fils de connexion

## Fonctionnalités
- Lecture de la température et de l'humidité.
- Transmission des mesures au broker MQTT.
- Réception des commandes MQTT pour contrôler la LED.
- Envoi périodique des mesures au backend.

## Fichier principal
`src/main.ino`

## Brochage
- DHT22 : GPIO 13
- LED blanche : GPIO 27