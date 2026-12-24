# Collections et index MongoDB – Smart Greenhouse

## 1. Présentation

Le projet Smart Greenhouse utilise MongoDB comme système de gestion de base de données NoSQL. La bibliothèque Mongoose est utilisée dans le backend Node.js pour définir les schémas et manipuler les données.

La base de données contient cinq collections principales :

- `users`
- `devices`
- `measurements`
- `thresholds`
- `alerts`

## 2. Description des collections

### 2.1 Collection Users

Cette collection stocke les informations des utilisateurs autorisés à accéder à l'application.

| Champ | Type | Description |
|---|---|---|
| name | String | Nom de l'utilisateur |
| email | String | Adresse e-mail unique |
| password | String | Mot de passe chiffré avec bcrypt |
| role | String | Rôle ADMIN ou USER |
| createdAt | Date | Date de création |
| updatedAt | Date | Date de modification |

Le rôle est limité à deux valeurs : `ADMIN` et `USER`. Par défaut, le rôle attribué est `USER`.

L'adresse e-mail est unique afin d'éviter la création de plusieurs comptes avec la même adresse.

### 2.2 Collection Devices

Cette collection contient les informations des appareils ESP32 utilisés dans la serre.

| Champ | Type | Description |
|---|---|---|
| deviceId | String | Identifiant unique de l'appareil |
| name | String | Nom de l'appareil |
| zone | String | Zone surveillée |
| status | String | État : online ou offline |
| ledState | Boolean | État de la LED |
| ventilationState | Boolean | État de la ventilation simulée |
| lastSeen | Date | Dernière communication connue |
| createdAt | Date | Date de création |
| updatedAt | Date | Date de modification |

L'appareil utilisé dans le projet possède l'identifiant `GREENHOUSE-01`.

### 2.3 Collection Measurements

Cette collection enregistre les mesures de température et d'humidité reçues par le système.

| Champ | Type | Description |
|---|---|---|
| deviceId | String | Identifiant de l'appareil |
| temperature | Number | Température mesurée en °C |
| humidity | Number | Humidité mesurée en % |
| source | String | Origine : real ou simulated |
| timestamp | Date | Date et heure de la mesure |

Le champ `source` permet de distinguer les mesures réelles provenant du capteur des mesures simulées.

Les mesures sont enregistrées sous forme de documents indépendants afin de conserver l'historique.

### 2.4 Collection Thresholds

Cette collection définit les limites de température et d'humidité associées à un appareil.

| Champ | Type | Description |
|---|---|---|
| deviceId | String | Identifiant unique de l'appareil |
| temperatureMin | Number | Température minimale |
| temperatureMax | Number | Température maximale |
| humidityMin | Number | Humidité minimale |
| humidityMax | Number | Humidité maximale |
| isActive | Boolean | Activation des seuils |
| createdAt | Date | Date de création |
| updatedAt | Date | Date de modification |

Les valeurs par défaut définies dans le modèle sont :
- Température minimale : 15 °C.
- Température maximale : 35 °C.
- Humidité minimale : 40 %.
- Humidité maximale : 80 %.

Le modèle vérifie que la valeur maximale est supérieure à la valeur minimale pour chaque grandeur.

### 2.5 Collection Alerts

Cette collection permet de stocker les informations relatives aux alertes du système.

| Champ | Type | Description |
|---|---|---|
| deviceId | String | Identifiant de l'appareil concerné |
| type | String | Type : threshold, anomaly ou offline |
| severity | String | Niveau : info, warning ou critical |
| message | String | Description de l'alerte |
| cause | String | Cause de l'alerte |
| acknowledged | Boolean | Indique si l'alerte a été prise en compte |
| resolved | Boolean | Indique si l'alerte est résolue |
| timestamp | Date | Date et heure de l'alerte |
| createdAt | Date | Date de création |
| updatedAt | Date | Date de modification |

## 3. Organisation des données

Les collections sont séparées selon leur rôle :

- `users` conserve les comptes et les rôles.
- `devices` conserve les informations des appareils.
- `measurements` conserve l'historique des mesures.
- `thresholds` conserve les limites de surveillance.
- `alerts` conserve les alertes.

Les collections `measurements`, `thresholds` et `alerts` utilisent le champ `deviceId` pour identifier l'appareil concerné. Il s'agit d'une référence logique entre les documents, et non d'une relation Mongoose avec `ObjectId` et `populate()`.

Les mesures sont enregistrées dans des documents séparés, ce qui permet de conserver un historique évolutif sans augmenter continuellement la taille du document de l'appareil.

## 4. Index MongoDB

Les index définis dans les modèles permettent d'améliorer les recherches et de gérer la conservation des données.

| Collection | Index | Utilité |
|---|---|---|
| users | email unique | Éviter les e-mails en double et accélérer la recherche |
| devices | deviceId unique | Identifier rapidement un appareil |
| measurements | deviceId | Rechercher les mesures d'un appareil |
| measurements | deviceId + timestamp décroissant | Consulter rapidement les mesures récentes |
| measurements | timestamp avec TTL de 7 776 000 secondes | Supprimer automatiquement les mesures après 90 jours |
| thresholds | deviceId unique | Associer un seul document de seuils à un appareil |
| alerts | deviceId | Rechercher les alertes d'un appareil |
| alerts | deviceId + timestamp décroissant | Consulter les alertes récentes |
| alerts | deviceId + type + message, index unique partiel sur les alertes non résolues | Éviter les alertes actives en double |

L'index TTL permet de limiter automatiquement la durée de conservation de l'historique des mesures. Les index composés facilitent les recherches par appareil et par date.
## 5. Conclusion

L'organisation de MongoDB sépare les utilisateurs, les appareils, les mesures, les seuils et les alertes. Cette structure facilite la gestion des données et la consultation de l'historique de surveillance de la serre.