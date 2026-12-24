\# Frontend – Smart Greenhouse



\## 1. Présentation



Le frontend du projet Smart Greenhouse est développé avec React et Vite. Il fournit une interface web permettant de surveiller les conditions environnementales de la serre et de gérer certaines fonctionnalités du système.



\## 2. Technologies utilisées



\- React : création de l'interface utilisateur.

\- Vite : environnement de développement et de compilation.

\- Axios : communication avec l'API REST.

\- Recharts : affichage des graphiques.

\- CSS : mise en forme de l'interface.



\## 3. Fonctionnalités



\- Authentification des utilisateurs.

\- Gestion des rôles ADMIN et USER.

\- Affichage de la température et de l'humidité.

\- Consultation de l'historique des mesures.

\- Visualisation des graphiques.

\- Affichage des alertes et du diagnostic global.

\- Consultation des seuils configurés.

\- Contrôle de la LED à distance pour ADMIN.

\- Contrôle de la ventilation simulée pour ADMIN.

\- Exportation de l'historique au format CSV.



Les fonctionnalités disponibles dépendent du rôle de l'utilisateur connecté.



\## 4. Installation



Depuis le dossier frontend :



```bash

npm install

```



\## 5. Lancement en développement



```bash

npm run dev

```



L'application est accessible à l'adresse :



`http://localhost:5173`



\## 6. Compilation



Pour générer la version de production :



```bash

npm run build

```



Les fichiers compilés sont générés dans le dossier `dist`.



\## 7. Communication avec le backend



Le frontend communique avec le backend Node.js/Express à travers l'API REST.



Adresse locale du backend :



`http://localhost:5000`



Les requêtes protégées utilisent un jeton JWT pour vérifier l'authentification et les autorisations.

