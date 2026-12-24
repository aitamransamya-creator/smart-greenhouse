# Diagramme de séquence – Transmission des mesures

```mermaid
sequenceDiagram
    participant DHT as Capteur DHT22
    participant ESP as ESP32
    participant MQTT as Broker Mosquitto
    participant BE as Backend Node.js
    participant DB as MongoDB
    participant UI as Dashboard React

    DHT->>ESP: Lire température et humidité
    ESP->>ESP: Préparer les données JSON
    ESP->>MQTT: Publier la télémétrie
    MQTT->>BE: Transmettre le message MQTT
    BE->>BE: Vérifier le JSON et les valeurs
    BE->>DB: Enregistrer la mesure avec timestamp et source
    DB-->>BE: Confirmation d'enregistrement
    UI->>BE: Demander l'historique des mesures
    BE->>DB: Rechercher les mesures par appareil
    DB-->>BE: Retourner les mesures
    BE-->>UI: Envoyer les données JSON
    UI->>UI: Actualiser le dashboard et les graphiques
```
