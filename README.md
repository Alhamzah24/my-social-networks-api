# My Social Networks API - Refonte des API Facebook

> **Projet / TP :** Développement d'un Web Service & Conception d'API  
> **Auteur :** Alhamzah24 (Équipe technique - Projet Refonte API Facebook)  
> **Dépôt GitHub :** [https://github.com/Alhamzah24/my-social-networks-api](https://github.com/Alhamzah24/my-social-networks-api)  
> **Documentation en ligne (Live Web) :** [https://alhamzah24.github.io/my-social-networks-api/](https://alhamzah24.github.io/my-social-networks-api/)  
> **Technologies :** Node.js, Express.js, Postman v2.1, Git, GitHub Pages  

---

## 0. Contexte du Projet

Dans le cadre de la refonte des infrastructures et services de Facebook, ce projet a pour objectif de concevoir et développer une API REST moderne, fluide, réactive et performante.  
Le cahier des charges impose un respect **strict et à la lettre** des règles fonctionnelles et techniques, sans dysfonctionnement :
- **2.1 Utilisateurs :** Unicité absolue de l'adresse email (statut `409 Conflict` en cas de doublon).
- **1.1 & 2.2 Événements :** Parcours de configuration en étapes (`nom`, `description`, `dateDebut`, `dateFin`, `lieu`, `photoCouverture`, `visibilite`), multi-organisateurs et multi-participants.
- **1.2 & 2.3 Groupes :** Paramétrage complet (`public`, `prive`, `secret`), gestion des droits membres/admins, et **création d'événements avec invitation automatique de tous les membres en un clic**.
- **2.4 Fils de discussion :** **Règle stricte d'exclusion mutuelle** : lié soit à 1 groupe, soit à 1 événement, mais **jamais les deux** (`400 Bad Request` si violation).
- **2.5 Albums photo :** Associé obligatoirement à 1 événement. Dépôt de photos et commentaires réservés aux participants de l'événement.
- **2.6 Sondages :** Créé par un **organisateur** de l'événement. Multi-questions, options multiples, **uniquement 1 choix possible par question** lors du vote d'un participant.
- **2.7 Billetterie :** Événements publics. Création des types de billets par un organisateur (stock limité). **Règle absolue : Une personne extérieure ne peut obtenir qu'un seul billet** pour l'événement.
- **2.8 Shopping list :** Si activée : `nom`, `quantite`, `heureArrivee`. **Règle d'unicité stricte de chaque chose apportée par événement**.
- **3 Covoiturage (Bonus) :** Si activé : `lieuDepart`, `heureDepart`, `prixPropose`, `placesDisponibles`, `tempsMaxEcart`. Système complet de réservation.
- **Endpoints spécifiques :** Tableau de bord consolidé d'un événement (`/summary`), dashboard de groupe (`/dashboard`), statistiques globales de la plateforme (`/overview`).

---

## 0.1 Documentation Postman & Liens de Consultation

### 1. Documentation en ligne (Disponible 24/7)
- 🌐 **Documentation Web Interactive (GitHub Pages) :**  
  [https://alhamzah24.github.io/my-social-networks-api/](https://alhamzah24.github.io/my-social-networks-api/)

### 2. Documentation locale (Serveur Node.js)
Une fois le serveur démarré (`npm start`) :
- 🖥️ **Interface Web Interactive :** [http://localhost:3000/docs](http://localhost:3000/docs) (ou directement [http://localhost:3000](http://localhost:3000))
- 📦 **Téléchargement direct de la Collection Postman :** [http://localhost:3000/postman/My_Social_Networks_API.postman_collection.json](http://localhost:3000/postman/My_Social_Networks_API.postman_collection.json)
- ⚙️ **Téléchargement direct de l'Environnement Local :** [http://localhost:3000/postman/My_Social_Networks_API.postman_environment.json](http://localhost:3000/postman/My_Social_Networks_API.postman_environment.json)

### 3. Fichiers sources dans le dépôt
- `postman/My_Social_Networks_API.postman_collection.json` (Format standard Postman v2.1)
- `postman/My_Social_Networks_API.postman_environment.json` (Variable `baseUrl = http://localhost:3000`)

### 4. Comment publier sur Postman Documenter (si requis par le correcteur)
Pour obtenir votre propre lien `https://documenter.getpostman.com/view/...` lié à votre compte Postman :
1. Ouvrir **Postman**.
2. Cliquer sur **Import** (en haut à gauche) et choisir le fichier `postman/My_Social_Networks_API.postman_collection.json`.
3. Dans la liste de gauche, cliquer sur les trois points **(...)** à côté de *My Social Networks API* > **View documentation**.
4. Cliquer sur le bouton orange **Publish** en haut à droite.
5. Confirmer la publication : Postman génère votre URL publique officielle personnelle.

---

## 1. Installation et Démarrage Rapide

### Prérequis
- **Node.js** (v16 ou supérieur)
- **npm** (inclus avec Node.js)

### Installation des dépendances
```bash
cd my-social-networks-api
npm install
```

### Démarrage de l'API
```bash
# Lancement standard
npm start

# Ou en mode développement (rechargement à chaud)
npm run dev
```
Le serveur écoute sur : **`http://localhost:3000`**.

### Exécution des tests automatisés
Une suite de tests complète valide **100% des règles fonctionnelles et techniques** :
```bash
npm test
```
**Résultats obtenus :**
```text
====================================================================
   RÉSULTATS DES TESTS : 30 passés, 0 échoués        
====================================================================
```

---

## 2. Structure du Dépôt

```text
my-social-networks-api/
├── package.json               # Dépendances et scripts npm
├── README.md                  # Documentation complète du projet
├── .gitignore                 # Fichiers ignorés par Git
├── docs/                      # Documentation Web pour GitHub Pages et route /docs
│   ├── index.html             # Page web interactive Postman-style
│   └── postman/               # Fichiers collection téléchargeables en ligne
├── postman/
│   ├── My_Social_Networks_API.postman_collection.json   # Collection Postman v2.1
│   └── My_Social_Networks_API.postman_environment.json  # Environnement local
├── scripts/
│   ├── generate-postman.js    # Script de génération de la collection
│   └── test-api.js            # Batterie de tests unitaires et d'intégration
└── src/
    ├── server.js              # Démarrage du serveur HTTP (port 3000)
    ├── app.js                 # Configuration Express (middlewares, routes statiques, docs)
    ├── data/
    │   ├── seed.js            # Jeu de données d'essais réalistes
    │   └── store.js           # Magasin de données en mémoire avec helpers CRUD
    ├── middlewares/
    │   └── errorHandler.js    # Gestionnaire centralisé des erreurs 404 et 500
    ├── controllers/           # Logique métier pour chaque section du TP
    │   ├── userController.js       # 2.1 Utilisateurs & unicité email
    │   ├── eventController.js      # 1.1 & 2.2 Événements & configuration 3 étapes
    │   ├── groupController.js      # 1.2 & 2.3 Groupes & invitation auto 1 clic
    │   ├── discussionController.js # 2.4 Fils de discussion (exclusion mutuelle)
    │   ├── albumController.js      # 2.5 Albums photo & commentaires participants
    │   ├── pollController.js       # 2.6 Sondages créés par organisateur & vote
    │   ├── ticketController.js     # 2.7 Billetterie (stock limité & 1 billet max ext)
    │   ├── shoppingController.js   # 2.8 Shopping list (unicité de chaque article)
    │   ├── carpoolController.js    # 3 Covoiturage (bonus & réservations)
    │   └── statsController.js      # 0.1 Endpoints spécifiques consolidés
    └── routes/                # Définition des endpoints REST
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

## 3. Tableau Récapitulatif des Endpoints

| Service / Règle | Méthode | URL | Description fonctionnelle |
| :--- | :--- | :--- | :--- |
| **0. Santé** | `GET` | `/` | Informations sur l'API (redirige vers `/docs` dans le navigateur) |
| **0.1 Spécifique** | `GET` | `/api/stats/overview` | Statistiques globales consolidées de toute la plateforme |
| **2.1 Utilisateurs** | `POST` | `/api/users` | Création d'un utilisateur (**Unicité stricte de l'email**) |
| **2.1 Utilisateurs** | `GET` | `/api/users` | Liste des utilisateurs (avec filtre `?search=`) |
| **2.1 Utilisateurs** | `GET` | `/api/users/:id` | Consultation d'un profil par ID |
| **2.1 Utilisateurs** | `PUT` | `/api/users/:id` | Mise à jour des données d'un utilisateur |
| **2.1 Utilisateurs** | `DELETE`| `/api/users/:id` | Suppression d'un compte utilisateur |
| **2.1 Spécifique** | `GET` | `/api/users/:id/events` | Liste des événements organisés et rejoints |
| **2.1 Spécifique** | `GET` | `/api/users/:id/groups` | Liste des groupes administrés et rejoints |
| **1.1 & 2.2 Événements** | `POST` | `/api/events` | Configuration Étape 1 : nom, dates, lieu, couverture, visibilité, organisateurs |
| **2.2 Événements** | `GET` | `/api/events` | Liste des événements (filtres `?visibilite=`, `?search=`) |
| **2.2 Événements** | `GET` | `/api/events/:id` | Détails enrichis avec profils des organisateurs et participants |
| **2.2 Événements** | `PUT` | `/api/events/:id` | Modification d'un événement |
| **2.2 Événements** | `DELETE`| `/api/events/:id` | Suppression d'un événement |
| **2.2 Participants** | `POST` | `/api/events/:id/participants` | Inscrire un participant |
| **2.2 Participants** | `DELETE`| `/api/events/:id/participants/:userId`| Retirer un participant |
| **2.2 Organisateurs** | `POST` | `/api/events/:id/organisateurs` | Ajouter un organisateur à l'événement |
| **0.1 Spécifique** | `GET` | `/api/events/:id/summary` | **Récapitulatif 360°** de l'événement (participants, billets, shopping, covoiturage) |
| **1.2 & 2.3 Groupes** | `POST` | `/api/groups` | Création groupe (type `public`, `prive`, `secret` + permissions) |
| **2.3 Groupes** | `GET` | `/api/groups` | Liste des groupes (filtre `?type=`) |
| **2.3 Groupes** | `GET` | `/api/groups/:id` | Détails d'un groupe avec membres et administrateurs |
| **2.3 Groupes** | `PUT` | `/api/groups/:id` | Modification d'un groupe |
| **2.3 Groupes** | `DELETE`| `/api/groups/:id` | Suppression d'un groupe |
| **2.3 Membres** | `POST` | `/api/groups/:id/members` | Ajouter un membre au groupe |
| **2.3 Membres** | `DELETE`| `/api/groups/:id/members/:userId` | Retirer un membre |
| **2.3 Admins** | `POST` | `/api/groups/:id/admins` | Nommer un administrateur |
| **1.2 Spécifique** | `POST` | `/api/groups/:id/events` | **Créer un événement dans le groupe avec invitation automatique de TOUS les membres** |
| **0.1 Spécifique** | `GET` | `/api/groups/:id/dashboard` | Dashboard complet du groupe (statistiques, membres, événements, discussions) |
| **2.4 Discussions** | `POST` | `/api/discussions` | Créer un fil (**Exclusion mutuelle stricte : groupeId OU evenementId**) |
| **2.4 Discussions** | `GET` | `/api/discussions` | Lister les fils (filtre `?groupeId=` ou `?evenementId=`) |
| **2.4 Discussions** | `GET` | `/api/discussions/:id` | Détail d'un fil avec tous ses messages et commentaires |
| **2.4 Messages** | `POST` | `/api/discussions/:id/messages` | Publier un message (réservé membres/participants autorisés) |
| **2.4 Commentaires**| `POST` | `/api/discussions/:id/messages/:msgId/comments` | Commenter un message |
| **2.5 Albums** | `POST` | `/api/albums` | Créer un album (**Associé obligatoirement à 1 événement**) |
| **2.5 Albums** | `GET` | `/api/albums` | Lister les albums (filtre `?evenementId=`) |
| **2.5 Photos** | `POST` | `/api/albums/:id/photos` | Ajouter une photo (réservé aux participants) |
| **2.5 Commentaires**| `POST` | `/api/albums/:id/photos/:photoId/comments` | Commenter une photo (réservé aux participants) |
| **2.6 Sondages** | `POST` | `/api/polls` | Créer un sondage (**Réservé à un organisateur de l'événement**) |
| **2.6 Votes** | `POST` | `/api/polls/:id/vote` | Voter (**Participant uniquement, 1 seul choix par question**) |
| **0.1 Spécifique** | `GET` | `/api/polls/:id/results` | Résultats et pourcentages de vote calculés en temps réel |
| **2.7 Billetterie** | `POST` | `/api/events/:id/ticket-types` | Créer type de billet (organisateur, montant, stock limité) |
| **2.7 Billetterie** | `POST` | `/api/events/:id/tickets/buy` | Acheter un billet (**Règle stricte : 1 seul billet par personne extérieure**) |
| **2.7 Billetterie** | `GET` | `/api/events/:id/tickets` | Liste des billets émis pour l'événement |
| **2.7 Billetterie** | `DELETE`| `/api/tickets/:id` | Annuler un billet et réincrémenter le stock |
| **2.8 Shopping** | `POST` | `/api/events/:id/shopping-items`| Ajouter article (**Règle d'unicité de chaque article par événement**) |
| **2.8 Shopping** | `GET` | `/api/events/:id/shopping-items`| Consulter la shopping list complète |
| **3 Covoiturage** | `POST` | `/api/events/:id/carpools` | Proposer un covoiturage (`prixPropose`, `placesDisponibles`, `tempsMaxEcart`) |
| **3 Covoiturage** | `GET` | `/api/events/:id/carpools` | Liste des trajets pour l'événement |
| **3 Réservation** | `POST` | `/api/carpools/:id/book` | Réserver une place (décrémente automatiquement les places disponibles) |
