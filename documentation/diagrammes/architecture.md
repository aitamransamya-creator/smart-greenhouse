
# Diagramme d'architecture générale – Smart Greenhouse

```mermaid
flowchart TB
    subgraph Hardware["Couche matérielle"]
        DHT22["Capteur DHT22"]
        ESP32["ESP32"]
        LED["LED physique - GPIO 27"]
        DHT22 -->|"Température et humidité"| ESP32
        ESP32 -->|"Commande électrique"| LED
    end

    subgraph Communication["Couche communication"]
        MQTT["Broker MQTT - Mosquitto"]
    end

    subgraph Backend["Couche backend"]
        API["API REST - Node.js / Express"]
        Handler["Gestionnaire MQTT"]
        Services["Alertes, seuils et détection d'anomalies"]
        Vent["Ventilation simulée"]
        API --> Services
        API --> Vent
        Handler --> Services
    end

    subgraph Database["Couche stockage"]
        MongoDB[("MongoDB Atlas")]
    end

    subgraph Frontend["Couche présentation"]
        React["Dashboard React"]
        Charts["Graphiques et historique"]
        React --> Charts
    end

    ESP32 -->|"Télémétrie MQTT"| MQTT
    MQTT -->|"Transmission des mesures"| Handler
    Handler -->|"Enregistrement des mesures et alertes"| MongoDB

    React -->|"Requêtes HTTP / REST"| API
    API <-->|"Lecture et écriture"| MongoDB

    API -->|"Publication commande ON / OFF"| MQTT
    MQTT -->|"Commande LED"| ESP32
```
