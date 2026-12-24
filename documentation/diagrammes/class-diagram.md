# Diagramme de classes – Smart Greenhouse

```mermaid
classDiagram
    class User {
        +String name
        +String email
        +String password
        +String role
        +Date createdAt
        +Date updatedAt
    }

    class Device {
        +String deviceId
        +String name
        +String zone
        +String status
        +Boolean ledState
        +Boolean ventilationState
        +Date lastSeen
        +Date createdAt
        +Date updatedAt
    }

    class Measurement {
        +String deviceId
        +Number temperature
        +Number humidity
        +String source
        +Date timestamp
    }

    class Threshold {
        +String deviceId
        +Number temperatureMin
        +Number temperatureMax
        +Number humidityMin
        +Number humidityMax
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
    }

    class Alert {
        +String deviceId
        +String type
        +String severity
        +String message
        +String cause
        +Boolean acknowledged
        +Boolean resolved
        +Date timestamp
        +Date createdAt
        +Date updatedAt
    }

    Device "1" --> "*" Measurement : possede
    Device "1" --> "0..1" Threshold : utilise
    Device "1" --> "*" Alert : genere
```
