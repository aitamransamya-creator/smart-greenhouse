# Diagramme de cas d'utilisation – Smart Greenhouse

```mermaid
flowchart LR
    ADMIN["Administrateur (ADMIN)"]

    subgraph System["Système Smart Greenhouse"]
        LOGIN(["Se connecter"])
        LOGOUT(["Se déconnecter"])
        DASH(["Consulter le tableau de bord"])
        MEASURE(["Consulter les mesures"])
        HISTORY(["Consulter l'historique"])
        CSV(["Exporter les données CSV"])
        LED(["Contrôler la LED physique"])
        VENT(["Contrôler la ventilation simulée"])
        ALERT(["Consulter les alertes"])
        ACK(["Prendre en compte une alerte"])
        THRESHOLD_VIEW(["Consulter les seuils"])
        THRESHOLD_EDIT(["Modifier les seuils"])
        DEVICE(["Gérer les appareils"])
    end

    ADMIN --> LOGIN
    ADMIN --> LOGOUT
    ADMIN --> DASH
    ADMIN --> MEASURE
    ADMIN --> HISTORY
    ADMIN --> CSV
    ADMIN --> LED
    ADMIN --> VENT
    ADMIN --> ALERT
    ADMIN --> ACK
    ADMIN --> THRESHOLD_VIEW
    ADMIN --> THRESHOLD_EDIT
    ADMIN --> DEVICE
```
