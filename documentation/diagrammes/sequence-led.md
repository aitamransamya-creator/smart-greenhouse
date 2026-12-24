# Diagramme de séquence – Commande LED

```mermaid
sequenceDiagram
    actor User as Administrateur
    participant UI as Dashboard React
    participant API as Backend Express
    participant MQTT as Broker Mosquitto
    participant ESP as ESP32
    participant LED as LED physique

    User->>UI: Cliquer sur ON ou OFF
    UI->>API: Requête POST /api/led
    API->>API: Vérifier le token JWT et le rôle ADMIN
    API->>API: Valider la commande
    API->>MQTT: Publier ON ou OFF
    MQTT->>ESP: Transmettre la commande
    ESP->>ESP: Interpréter la commande
    ESP->>LED: Modifier GPIO 27
    ESP-->>ESP: Afficher l'état GPIO dans le moniteur série
    API-->>UI: Confirmer l'envoi de la commande
    UI-->>User: Afficher le message de confirmation
```
