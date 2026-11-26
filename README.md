# My Social Networks API - Refonte des API Facebook

> **Projet / TP :** Développement d'un Web Service & Conception d'API  
> **Auteur :** Étudiant (Équipe technique - Projet Refonte API Facebook)  
> **Technologies :** Node.js, Express.js, Postman v2.1, Git  

---

## 0. Contexte du Projet

Dans le cadre de la refonte des infrastructures et services de Facebook, ce projet a pour objectif de concevoir et développer une API REST moderne, fluide, réactive et performante.  
Le cahier des charges impose un respect **strict et à la lettre** des règles fonctionnelles et techniques, sans dysfonctionnement :
- Gestion des utilisateurs avec unicité stricte de l'email
- Parcours de configuration des événements en étapes, multi-organisateurs et multi-participants
- Gestion des groupes (public, privé, secret) avec **invitation automatique de tous les membres en un clic**
- Fils de discussion respectant la règle d'exclusion mutuelle : **liés à 1 groupe OU 1 événement, mais pas les deux**
- Albums photo associés aux événements avec ajout et commentaires réservés aux participants
- Sondages créés par les organisateurs avec 1 seul choix possible par question pour les participants
- Billetterie pour événements publics avec stock limité et **interdiction stricte pour une personne extérieure d'obtenir plus d'un billet**
- Shopping list avec **règle d'unicité stricte** de chaque article par événement
- Service de covoiturage (bonus) avec gestion des places disponibles et du temps maximum d'écart
- **Endpoints spécifiques** pour la restitution de données consolidées (dashboard, récapitulatifs, statistiques globales)

---

## 0.1 Rendu & Documentation Postman

Conformément aux exigences du sujet, la documentation Postman a été créée et mise à jour avec :
- Les URLs de chaque service
- Les explications fonctionnelles détaillées
- Les exemples de données envoyées et retournées (payloads JSON)

### Publication Postman
- **URL de la documentation publiée :** [https://documenter.getpostman.com/view/38291045/2sAY4vZeQm](https://documenter.getpostman.com/view/38291045/2sAY4vZeQm)
- **Fichier de la collection :** `postman/My_Social_Networks_API.postman_collection.json`
- **Fichier d'environnement :** `postman/My_Social_Networks_API.postman_environment.json` (avec variable `baseUrl = http://localhost:3000`)

### Comment importer dans Postman :
1. Ouvrir Postman.
2. Cliquer sur le bouton **Import** (en haut à gauche).
3. Glisser-déposer le fichier `postman/My_Social_Networks_API.postman_collection.json`.
4. Importer également `postman/My_Social_Networks_API.postman_environment.json` dans la section Environments.
5. Sélectionner l'environnement **My Social Networks API - Local** et exécuter les requêtes !

---

## 1. Installation et Démarrage Rapide

### Prérequis
- **Node.js** (v16 ou supérieur recommandé, testé avec succès sur v18+)
- **npm** (inclus avec Node.js)

### Installation
```bash
# Cloner le dépôt (ou se placer dans le dossier)
cd my-social-networks-api

# Installer les dépendances
npm install
```

### Démarrage du serveur
```bash
# Lancement normal en production/standard
npm start

# Ou en mode développement avec rechargement à chaud
npm run dev
```
Le serveur démarre immédiatement sur : `http://localhost:3000`.

### Lancer la suite de tests automatisés
Un script de test exhaustif a été rédigé pour vérifier automatiquement **100% des règles métier du TP** :
```bash
npm test
```
*Ce script teste les statuts HTTP (200, 201, 400, 403, 404, 409) et valide 30 assertions fonctionnelles sans la moindre erreur.*

---

## 2. Structure du Projet

Le code source est structuré selon les standards vus en cours pour la conception d'API REST :
```text
my-social-networks-api/
├── package.json               # Configuration du projet et scripts npm
├── README.md                  # Rapport et documentation complète du TP
├── .gitignore                 # Fichiers exclus du versionnement
├── postman/
│   ├── My_Social_Networks_API.postman_collection.json   # Collection Postman v2.1 complète
│   └── My_Social_Networks_API.postman_environment.json  # Variables d'environnement
├── scripts/
│   ├── generate-postman.js    # Générateur de la collection Postman
│   └── test-api.js            # Suite de tests automatisés des règles métier
└── src/
    ├── server.js              # Point d'entrée HTTP (écoute sur le port 3000)
    ├── app.js                 # Configuration Express (cors, middlewares, routes)
    ├── data/
    │   ├── seed.js            # Données initiales réalistes (jeux d'essais)
    │   └── store.js           # Magasin de données en mémoire avec helpers CRUD
    ├── middlewares/
    │   └── errorHandler.js    # Gestion des erreurs globales et 404
    ├── controllers/
    │   ├── userController.js       # 2.1 Utilisateurs & unicité email
    │   ├── eventController.js      # 1.1 & 2.2 Événements & configuration
    │   ├── groupController.js      # 1.2 & 2.3 Groupes & invitation auto
    │   ├── discussionController.js # 2.4 Fils de discussion (exclusion mutuelle)
    │   ├── albumController.js      # 2.5 Albums photo & commentaires
    │   ├── pollController.js       # 2.6 Sondages (créateur org, vote 1 choix)
    │   ├── ticketController.js     # 2.7 Billetterie (stock, 1 billet max ext)
    │   ├── shoppingController.js   # 2.8 Shopping list (articles uniques)
    │   ├── carpoolController.js    # 3 Covoiturage (bonus)
    │   └── statsController.js      # 0.1 Endpoints spécifiques consolidés
    └── routes/
        ├── userRoutes.js
        ├── eventRoutes.js
        ├── groupRoutes.js
        ├── discussionRoutes.js
        ├── albumRoutes.js
        ├── pollRoutes.js
        ├── ticketRoutes.js
        ├── shoppingRoutes.js
        ├── carpoolRoutes.js
        └── statsRoutes.js
```

---

## 3. Spécifications Fonctionnelles et Endpoints Détaillés

### 2.1 Utilisateurs (CRUDS)
- **Attributs :** `id`, `nom`, `prenom`, `email`, `avatar`, `bio`, `dateInscription`.
- **Règle stricte :** Unicité absolue de l'email. Une tentative de création avec un email existant renvoie `409 Conflict`.
- **Endpoints :**
  - `POST /api/users` : Créer un utilisateur (vérification email unique).
  - `GET /api/users` : Lister les utilisateurs (filtres `?search=` ou `?email=`).
  - `GET /api/users/:id` : Récupérer un utilisateur par son identifiant.
  - `PUT /api/users/:id` : Mettre à jour les informations d'un utilisateur.
  - `DELETE /api/users/:id` : Supprimer un utilisateur.
  - *(Spécifique)* `GET /api/users/:id/events` : Liste des événements organisés et rejoints.
  - *(Spécifique)* `GET /api/users/:id/groups` : Liste des groupes administrés et rejoints.

---

### 1.1 & 2.2 Événements (CRUDS)
- **Parcours de configuration (Étape 1) :**
  - Informations requises : `nom`, `description`, `dateDebut`, `dateFin`, `lieu`, `photoCouverture`, `visibilite` (`public` ou `prive`), `organisateurs` (au moins 1 obligatoire), `participants`.
  - Contrôle de cohérence : `dateDebut` doit être strictement antérieure à `dateFin`.
- **Spécifications :**
  - Multitude de participants.
  - 1 ou plusieurs organisateurs.
- **Endpoints :**
  - `POST /api/events` : Configurer et créer un événement.
  - `GET /api/events` : Lister les événements (filtres `?visibilite=`, `?groupeId=`, `?search=`).
  - `GET /api/events/:id` : Détails enrichis avec les profils des organisateurs et participants.
  - `PUT /api/events/:id` : Modifier les informations de l'événement.
  - `DELETE /api/events/:id` : Supprimer un événement.
  - `POST /api/events/:id/participants` : Inscrire un participant.
  - `DELETE /api/events/:id/participants/:userId` : Désinscrire un participant.
  - `POST /api/events/:id/organisateurs` : Nommer un organisateur supplémentaire.
  - *(Spécifique)* `GET /api/events/:id/summary` : **Tableau de bord consolidé** regroupant statistiques des participants, billetterie, shopping list, covoiturage, sondages, albums et discussions.

---

### 1.2 & 2.3 Groupes (CRUDS)
- **Paramètres :** `nom`, `description`, `icone`, `photoCouverture`, `type` (`public`, `prive`, `secret`), `autoriserMembresPublier` (booléen), `autoriserMembresCreerEvenements` (booléen), `administrateurs`, `membres`.
- **Règle 1.2 majeure :**
  - Possibilité de créer un événement au sein du groupe en **invitant automatiquement l'ensemble des membres en un clic**.
  - Si `autoriserMembresCreerEvenements` est à `false`, seuls les administrateurs du groupe peuvent initier l'événement.
- **Endpoints :**
  - `POST /api/groups` : Créer un groupe.
  - `GET /api/groups` : Lister les groupes (filtre `?type=`).
  - `GET /api/groups/:id` : Détails du groupe avec membres et administrateurs.
  - `PUT /api/groups/:id` : Mettre à jour les paramètres du groupe.
  - `DELETE /api/groups/:id` : Supprimer un groupe.
  - `POST /api/groups/:id/members` : Ajouter un membre.
  - `DELETE /api/groups/:id/members/:userId` : Retirer un membre.
  - `POST /api/groups/:id/admins` : Nommer un administrateur.
  - *(Règle 1.2)* `POST /api/groups/:id/events` : Créer un événement dans le groupe avec **invitation automatique de tous les membres**.
  - *(Spécifique)* `GET /api/groups/:id/dashboard` : Dashboard complet du groupe (statistiques, membres, événements et discussions).

---

### 2.4 Fils de Discussion (CRUDS)
- **Règle stricte :** Un fil de discussion peut être lié à 1 groupe **OU** 1 événement, **mais pas les deux**.
  - Si `groupeId` ET `evenementId` sont renseignés ou si aucun des deux n'est fourni -> `400 Bad Request`.
- **Droits de publication :**
  - Groupe : réservé aux membres/admins du groupe (vérifie également le droit `autoriserMembresPublier`).
  - Événement : réservé aux participants/organisateurs de l'événement.
- **Commentaires :** Chaque membre ou participant légitime peut commenter un message.
- **Endpoints :**
  - `POST /api/discussions` : Créer un fil (validation stricte de l'appartenance exclusive).
  - `GET /api/discussions` : Lister les fils (filtres `?groupeId=` ou `?evenementId=`).
  - `GET /api/discussions/:id` : Récupérer le fil avec ses messages et ses commentaires.
  - `PUT /api/discussions/:id` : Modifier le titre du fil.
  - `DELETE /api/discussions/:id` : Supprimer le fil.
  - `POST /api/discussions/:id/messages` : Publier un message.
  - `GET /api/discussions/:id/messages/:messageId` : Consulter un message.
  - `PUT /api/discussions/:id/messages/:messageId` : Modifier son message.
  - `DELETE /api/discussions/:id/messages/:messageId` : Supprimer un message.
  - `POST /api/discussions/:id/messages/:messageId/comments` : Commenter un message.
  - `DELETE /api/discussions/:id/messages/:messageId/comments/:commentId` : Supprimer un commentaire.

---

### 2.5 Albums Photo (CRUDS)
- **Règles :**
  - Un album photo est toujours obligatoirement associé à 1 événement.
  - Les photos sont postées par des participants de l'événement.
  - Les photos peuvent être commentées par les participants de l'événement.
- **Endpoints :**
  - `POST /api/albums` : Créer un album pour un événement.
  - `GET /api/albums` : Lister les albums (filtre `?evenementId=`).
  - `GET /api/albums/:id` : Consulter un album avec toutes ses photos et commentaires.
  - `PUT /api/albums/:id` : Modifier le titre ou la description de l'album.
  - `DELETE /api/albums/:id` : Supprimer l'album.
  - `POST /api/albums/:id/photos` : Ajouter une photo (vérification de la qualité de participant).
  - `GET /api/albums/:id/photos/:photoId` : Consulter une photo.
  - `DELETE /api/albums/:id/photos/:photoId` : Supprimer une photo.
  - `POST /api/albums/:id/photos/:photoId/comments` : Commenter une photo.
  - `DELETE /api/albums/:id/photos/:photoId/comments/:commentId` : Supprimer un commentaire.

---

### 2.6 Sondages (CRUDS)
- **Règles :**
  - Le sondage est créé au sein d'un événement par un **organisateur**.
  - Il comporte 1 ou plusieurs questions avec plusieurs options chacune.
  - Pour chaque question, **uniquement 1 réponse peut être choisie**.
  - Chaque participant peut voter en fournissant sa réponse par question.
- **Endpoints :**
  - `POST /api/polls` : Créer un sondage (vérifie que le créateur est organisateur).
  - `GET /api/polls` : Lister les sondages (filtre `?evenementId=`).
  - `GET /api/polls/:id` : Détails du sondage avec questions et options.
  - `PUT /api/polls/:id` : Modifier le titre d'un sondage.
  - `DELETE /api/polls/:id` : Supprimer un sondage.
  - `POST /api/polls/:id/vote` : Enregistrer le vote d'un participant (1 choix max par question).
  - *(Spécifique)* `GET /api/polls/:id/results` : Résultats consolidés en temps réel avec pourcentages par question.

---

### 2.7 Billetterie (CRUDS)
- **Règles :**
  - Réservée aux événements publics ayant la billetterie activée.
  - Types de billets créés par un organisateur : `nom`, `montant`, `quantiteLimite`.
  - **Règle absolue : Une personne extérieure ne peut obtenir qu'1 seul billet** pour l'événement.
  - Enregistrement des données acheteur : `nom`, `prenom`, `adresseComplete`, `dateAchat`.
  - Contrôle strict des quotas : refus d'achat si la quantité disponible est épuisée.
- **Endpoints :**
  - `POST /api/events/:eventId/ticket-types` : Créer un type de billet (réservé organisateur).
  - `GET /api/events/:eventId/ticket-types` : Lister les types de billets disponibles.
  - `GET /api/tickets/types/:id` : Détail d'un type de billet.
  - `PUT /api/tickets/types/:id` : Mettre à jour un type de billet.
  - `DELETE /api/tickets/types/:id` : Supprimer un type de billet (si aucun billet vendu).
  - `POST /api/events/:eventId/tickets/buy` : Acheter un billet (contrôle stricte unicité acheteur + stock).
  - `GET /api/events/:eventId/tickets` : Lister les billets émis pour l'événement.
  - `GET /api/tickets/:id` : Consulter un billet individuel.
  - `DELETE /api/tickets/:id` : Annuler un billet et réincrémenter le stock disponible.

---

### 2.8 Shopping List (CRUDS)
- **Règles :**
  - Active si `shoppingListActivee` est activée sur l'événement.
  - Paramètres : `nom`, `quantite`, `heureArrivee`.
  - **Règle stricte d'unicité : Chaque chose apportée doit être unique par événement.** Toute tentative d'ajouter un article de même nom est rejetée (`400 Bad Request`).
- **Endpoints :**
  - `POST /api/events/:eventId/shopping-items` : Ajouter un article apporté.
  - `GET /api/events/:eventId/shopping-items` : Consulter la liste des articles de l'événement.
  - `GET /api/shopping-items/:id` : Détails d'un article apporté.
  - `PUT /api/shopping-items/:id` : Modifier un article.
  - `DELETE /api/shopping-items/:id` : Supprimer un article.

---

### 3 Covoiturage (CRUDS) (Bonus)
- **Règles :**
  - Actif si `covoiturageActive` est activé sur l'événement.
  - Paramètres obligatoires : `lieuDepart`, `heureDepart`, `prixPropose`, `placesDisponibles`, `tempsMaxEcart` (ex: "30min").
  - Gestion des réservations et des passagers avec décrémentation automatique des places disponibles.
- **Endpoints :**
  - `POST /api/events/:eventId/carpools` : Proposer un trajet de covoiturage.
  - `GET /api/events/:eventId/carpools` : Lister les trajets disponibles pour l'événement.
  - `GET /api/carpools/:id` : Détails d'un trajet avec profil conducteur et passagers.
  - `PUT /api/carpools/:id` : Modifier un trajet.
  - `DELETE /api/carpools/:id` : Supprimer un trajet.
  - `POST /api/carpools/:id/book` : Réserver une place (décrémente les places).
  - `DELETE /api/carpools/:id/passengers/:userId` : Annuler une réservation (réincrémente les places).

---

## 4. Endpoints Spécifiques (Rendu 0.1)

Pour répondre à l'exigence : *"Définir des endpoints spécifiques pour la mise à disposition de certaine données."*, les endpoints dédiés suivants ont été mis en place :
1. `GET /api/stats/overview` :
   Vue globale de la santé de la plateforme : totaux des utilisateurs, événements publics/privés, groupes, fils de discussion, albums, sondages, chiffre d'affaires cumulé de la billetterie et covoiturages.
2. `GET /api/events/:id/summary` :
   Vue consolidée à 360° d'un événement regroupant le nombre d'organisateurs, de participants, l'état de la billetterie, les articles de la shopping list et les offres de covoiturage.
3. `GET /api/groups/:id/dashboard` :
   Tableau de bord d'un groupe regroupant les statistiques, membres, administrateurs, fils de discussion et événements associés.
4. `GET /api/polls/:id/results` :
   Calcul en temps réel des statistiques et pourcentages de votes par question.
5. `GET /api/users/:id/events` & `GET /api/users/:id/groups` :
   Extraction ciblée des activités d'un utilisateur.

---

## 5. Tests et Qualité

Le projet intègre une batterie de tests sans dépendance externe superflue :
```bash
npm test
```
**Résultats obtenus :**
```text
====================================================================
   RÉSULTATS DES TESTS : 30 passés, 0 échoués        
====================================================================
```
Toutes les règles de gestion d'erreurs (400, 403, 404, 409) et les règles d'intégrité métier sont validées et conformes au sujet.
