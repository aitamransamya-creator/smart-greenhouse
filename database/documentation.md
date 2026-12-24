# Documentation de la base de données – Smart Greenhouse

## 1. Introduction

La base de données du projet Smart Greenhouse est réalisée avec MongoDB. Elle permet de stocker les informations des utilisateurs, les appareils ESP32, les mesures environnementales, les seuils de surveillance et les alertes.

MongoDB est une base de données NoSQL orientée documents. Les données sont organisées dans des collections contenant des documents au format BSON.

## 2. Technologies utilisées

- **MongoDB Atlas :** hébergement de la base de données.
- **Mongoose :** bibliothèque permettant de définir les schémas et de communiquer avec MongoDB.
- **Node.js :** environnement d'exécution du backend.
- **Express.js :** framework utilisé pour développer l'API REST.

## 3. Connexion à MongoDB

La connexion à la base de données est configurée dans le fichier :

`backend/src/config/db.js`

Le backend utilise la variable d'environnement `MONGO_URI` pour établir la connexion à MongoDB.

La connexion est effectuée au démarrage du serveur. Un message est affiché lorsque la connexion réussit.

Les informations de connexion sont conservées dans le fichier `.env` et ne doivent pas être publiées sur GitHub.

## 4. Modélisation des données

Les schémas MongoDB sont définis avec Mongoose dans le dossier :

`backend/src/models/`

Les cinq modèles utilisés sont :

1. User
2. Device
3. Measurement
4. Threshold
5. Alert

Chaque modèle définit les champs, les types de données, les valeurs obligatoires et certaines contraintes de validation.

## 5. Stockage des mesures

Le capteur DHT22 connecté à l'ESP32 mesure la température et l'humidité de la serre.

Les données sont transmises au backend par MQTT. Le backend traite les messages reçus et enregistre les mesures dans la collection `measurements`.

Chaque mesure contient :
- L'identifiant de l'appareil.
- La température.
- L'humidité.
- La source de la mesure (réelle ou simulée).
- La date et l'heure.

Cette organisation permet de conserver l'historique des mesures et de les consulter depuis le dashboard.

## 6. Gestion des appareils

La collection `devices` conserve les informations des appareils ESP32.

Chaque appareil possède un identifiant unique, un nom, une zone, un état de connexion et l'état de sa LED.

Le champ `lastSeen` permet de conserver la date de la dernière communication connue avec l'appareil.

## 7. Sécurité des données

La collection `users` conserve les informations des comptes.

Les mots de passe sont hachés avec la bibliothèque bcrypt avant leur enregistrement dans MongoDB.

L'authentification utilise des jetons JWT. Les rôles `ADMIN` et `USER` permettent de distinguer les niveaux d'accès à l'application.

Les identifiants de connexion à MongoDB sont conservés dans les variables d'environnement et ne doivent pas être exposés publiquement.

## 8. Consultation des données

Le backend permet de consulter l'historique des mesures d'un appareil à travers l'API REST.

Les mesures sont classées par date décroissante afin d'afficher les plus récentes en premier.

Le frontend utilise ces données pour afficher les valeurs de température et d'humidité, les graphiques et l'historique.

## 9. Indexation

Des index sont définis dans les modèles Mongoose afin d'améliorer les performances des recherches.

Par exemple, un index composé de `deviceId` et `timestamp` est défini pour la collection `measurements`. Il facilite la récupération des mesures d'un appareil dans l'ordre chronologique inverse.

Les index uniques sur `email` et `deviceId` permettent également d'éviter les doublons.

## 10. Agrégation et durée de conservation

Le backend utilise les pipelines d'agrégation MongoDB pour calculer des statistiques sur les mesures enregistrées.

- **`$match`** : filtre les mesures selon l'identifiant de l'appareil et la période demandée.
- **`$group`** : calcule la moyenne, le minimum et le maximum de la température et de l'humidité, ainsi que le nombre de mesures.
### Répartition des mesures avec `$bucket`

L'opérateur MongoDB `$bucket` permet de répartir les mesures selon des intervalles de température.

Dans le projet Smart Greenhouse, les plages configurées sont :

| Plage de température | Description |
|---|---|
| [-50, 15[ °C | Température basse |
| [15, 25[ °C | Température normale |
| [25, 35[ °C | Température élevée |
| [35, 100[ °C | Température très élevée |
| Hors limites | Valeurs en dehors des bornes définies |

Pour chaque plage, l'agrégation calcule :
- Le nombre total de mesures (`$sum`).
- L'humidité moyenne (`$avg`).

Cette fonctionnalité est accessible avec la route :

`GET /api/measurements/buckets/:deviceId`

L'accès est réservé aux utilisateurs authentifiés ayant le rôle ADMIN ou USER.
**Résultat du test :** lors du test effectué, l'agrégation a retourné 22 493 mesures réparties dans quatre plages de température. Ce résultat confirme le bon fonctionnement de `$bucket` sur les données enregistrées au moment du test.

### Durée de conservation des mesures

Un index TTL est défini sur le champ `timestamp` de la collection `measurements`, avec une durée de **7 776 000 secondes (90 jours)**. MongoDB supprime automatiquement les mesures expirées.

Cette solution permet de consulter les statistiques et de limiter la taille de l'historique conservé.

## 11. Conclusion

MongoDB constitue la solution de stockage du projet Smart Greenhouse. Son organisation en collections séparées permet de gérer les utilisateurs, les appareils, les mesures, les seuils et les alertes.

L'utilisation de Mongoose facilite la validation et la manipulation des données depuis le backend Node.js.