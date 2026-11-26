/**
 * Script de génération de la collection Postman v2.1 complète et documentée
 * Conforme au Rendu attendu 0.1 du TP :
 * - URLs de chaque service
 * - Explications fonctionnelles détaillées
 * - Données retournées (schémas et exemples de réponses)
 */

const fs = require("fs");
const path = require("path");

const collection = {
  info: {
    _postman_id: "7b43f112-9c1e-450a-9d22-fb87e2b10931",
    name: "My Social Networks API - Refonte des API Facebook",
    description: "Documentation officielle complète de la nouvelle API de Facebook réalisée dans le cadre du TP Web Service.\n\nCe web service répond à l'ensemble du cahier des charges :\n- Événements (configuration en 3 étapes, multi-organisateurs, multi-participants)\n- Groupes (public, privé, secret, invitation automatique des membres en un clic)\n- Fils de discussion (règle stricte: soit groupe soit événement, messages et commentaires)\n- Albums photo (associés à l'événement, réservés aux participants)\n- Sondages (créés par organisateur, 1 choix par question, vote participant)\n- Billetterie (stock limité, 1 seul billet par personne extérieure)\n- Shopping list (unicité par événement, heure d'arrivée)\n- Covoiturage (trajets, places disponibles, écart max, réservations)\n- Endpoints spécifiques récapitulatifs et statistiques",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [
    {
      key: "baseUrl",
      value: "http://localhost:3000",
      type: "string"
    }
  ],
  item: [
    // 0. Racine et Statistiques
    {
      name: "0. Racine & Statistiques Globales",
      item: [
        {
          name: "Vérification de l'état de l'API (Healthcheck)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/",
              host: ["{{baseUrl}}"],
              path: [""]
            },
            description: "Retourne les informations générales sur l'API, son statut opérationnel et les liens vers tous les endpoints principaux."
          },
          response: [
            {
              name: "Exemple Succès 200",
              status: "OK",
              code: 200,
              _postman_previewlanguage: "json",
              body: JSON.stringify({
                nom: "My Social Networks API",
                projet: "Refonte des API Facebook - TP Web Service",
                statut: "En ligne et opérationnel",
                version: "1.0.0",
                endpointsPrincipaux: {
                  utilisateurs: "/api/users",
                  evenements: "/api/events",
                  groupes: "/api/groups",
                  filsDeDiscussion: "/api/discussions",
                  albumsPhoto: "/api/albums",
                  sondages: "/api/polls",
                  billetterie: "/api/tickets",
                  shoppingList: "/api/shopping-items",
                  covoiturage: "/api/carpools",
                  statistiquesGlobales: "/api/stats/overview"
                }
              }, null, 2)
            }
          ]
        },
        {
          name: "Vue d'ensemble et statistiques de la plateforme",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/stats/overview",
              host: ["{{baseUrl}}"],
              path: ["api", "stats", "overview"]
            },
            description: "Endpoint spécifique consolidant les statistiques de toute la plateforme : utilisateurs, groupes, événements, discussions, photos, sondages, chiffre d'affaires billetterie, articles apportés et covoiturages."
          },
          response: [
            {
              name: "Exemple Succès 200",
              status: "OK",
              code: 200,
              _postman_previewlanguage: "json",
              body: JSON.stringify({
                plateforme: "My Social Networks API - Refonte des API Facebook",
                horodatage: "2026-11-26T13:10:00.000Z",
                statistiques: {
                  utilisateurs: { total: 5 },
                  groupes: { total: 2, publics: 1, prives: 1, secrets: 0 },
                  evenements: { total: 2, publics: 1, prives: 1 },
                  discussions: { totalFils: 2, totalMessages: 2, totalCommentaires: 3 },
                  albumsPhoto: { totalAlbums: 1, totalPhotos: 1, totalCommentaires: 1 },
                  sondages: { totalSondages: 1, totalVotesExprimes: 1 },
                  billetterie: { totalBilletsVendus: 1, chiffreAffairesTotal: "20.00 €" },
                  shoppingList: { totalArticlesApportes: 2 },
                  covoiturage: { totalTrajets: 1, placesDisponiblesRestantes: 2, passagersTransportes: 1 }
                }
              }, null, 2)
            }
          ]
        }
      ]
    },

    // 2.1 Utilisateurs
    {
      name: "2.1 Utilisateurs (CRUDS)",
      item: [
        {
          name: "Créer un utilisateur (Unicité email obligatoire)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                nom: "Dupont",
                prenom: "Alexandre",
                email: "alexandre.dupont@example.com",
                avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
                bio: "Développeur Full-Stack & organisateur d'événements"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/users",
              host: ["{{baseUrl}}"],
              path: ["api", "users"]
            },
            description: "Spécification 2.1 : Crée un utilisateur. Unicité stricte de l'email : renvoie 409 Conflict si l'email existe déjà."
          },
          response: [
            {
              name: "Exemple Création 201",
              status: "Created",
              code: 201,
              _postman_previewlanguage: "json",
              body: JSON.stringify({
                message: "Utilisateur créé avec succès.",
                user: {
                  id: "user-mwxiu7ba-12345",
                  nom: "Dupont",
                  prenom: "Alexandre",
                  email: "alexandre.dupont@example.com",
                  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
                  bio: "Développeur Full-Stack & organisateur d'événements",
                  dateInscription: "2026-11-26T13:00:00.000Z"
                }
              }, null, 2)
            }
          ]
        },
        {
          name: "Lister tous les utilisateurs (avec recherche)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/users?search=alexandre",
              host: ["{{baseUrl}}"],
              path: ["api", "users"],
              query: [{ key: "search", value: "alexandre", description: "Recherche par nom, prénom ou email" }]
            },
            description: "Récupère l'ensemble des utilisateurs enregistrés avec filtrage optionnel."
          }
        },
        {
          name: "Récupérer un utilisateur par ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/users/user-1",
              host: ["{{baseUrl}}"],
              path: ["api", "users", "user-1"]
            },
            description: "Retourne les informations détaillées d'un profil utilisateur."
          }
        },
        {
          name: "Mettre à jour un utilisateur",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                bio: "Nouvelle bio mise à jour"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/users/user-1",
              host: ["{{baseUrl}}"],
              path: ["api", "users", "user-1"]
            },
            description: "Met à jour les informations d'un utilisateur tout en contrôlant l'unicité de l'email."
          }
        },
        {
          name: "Supprimer un utilisateur",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/users/user-5",
              host: ["{{baseUrl}}"],
              path: ["api", "users", "user-5"]
            },
            description: "Supprime définitivement un compte utilisateur."
          }
        },
        {
          name: "Événements de l'utilisateur (Endpoint Spécifique)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/users/user-1/events",
              host: ["{{baseUrl}}"],
              path: ["api", "users", "user-1", "events"]
            },
            description: "Endpoint spécifique : liste les événements organisés et ceux où l'utilisateur participe."
          }
        },
        {
          name: "Groupes de l'utilisateur (Endpoint Spécifique)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/users/user-1/groups",
              host: ["{{baseUrl}}"],
              path: ["api", "users", "user-1", "groups"]
            },
            description: "Endpoint spécifique : liste les groupes où l'utilisateur est administrateur et ceux dont il est membre."
          }
        }
      ]
    },

    // 1.1 & 2.2 Événements
    {
      name: "1.1 & 2.2 Événements (CRUDS)",
      item: [
        {
          name: "Créer un événement (Étape 1 : Configuration)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                nom: "Hackathon Annuel Innovation Web 2026",
                description: "48 heures de développement intensif, conférences et networking autour des API modernes.",
                dateDebut: "2026-12-15T09:00:00.000Z",
                dateFin: "2026-12-17T18:00:00.000Z",
                lieu: "Station F, 5 Parvis Alan Turing, 75013 Paris",
                photoCouverture: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
                visibilite: "public",
                organisateurs: ["user-1"],
                billetterieActivee: true,
                shoppingListActivee: true,
                covoiturageActive: true
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events",
              host: ["{{baseUrl}}"],
              path: ["api", "events"]
            },
            description: "Spécification 1.1 & 2.2 : Configuration complète de l'événement (nom, description, dateDebut, dateFin, lieu, couverture, visibilité, organisateurs)."
          }
        },
        {
          name: "Lister tous les événements",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events?visibilite=public",
              host: ["{{baseUrl}}"],
              path: ["api", "events"],
              query: [{ key: "visibilite", value: "public" }]
            },
            description: "Liste tous les événements avec filtres par visibilité (public/prive) ou recherche textuelle."
          }
        },
        {
          name: "Récupérer un événement par ID (Détails enrichis)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1"]
            },
            description: "Retourne les détails de l'événement avec les profils complets des organisateurs et des participants."
          }
        },
        {
          name: "Mettre à jour un événement",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                lieu: "Nouveau lieu : Campus Cyber, Paris La Défense"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1"]
            },
            description: "Modifie les paramètres de l'événement."
          }
        },
        {
          name: "Supprimer un événement",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-2",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-2"]
            },
            description: "Supprime un événement."
          }
        },
        {
          name: "Ajouter un participant à l'événement",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({ userId: "user-4" }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/participants",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "participants"]
            },
            description: "Inscrit un utilisateur comme participant de l'événement."
          }
        },
        {
          name: "Retirer un participant de l'événement",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1/participants/user-4",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "participants", "user-4"]
            },
            description: "Désinscrit un participant."
          }
        },
        {
          name: "Ajouter un organisateur à l'événement",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({ userId: "user-2" }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/organisateurs",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "organisateurs"]
            },
            description: "Ajoute un nouvel organisateur (gestionnaire) à l'événement."
          }
        },
        {
          name: "Récapitulatif consolidé de l'événement (Endpoint Spécifique)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1/summary",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "summary"]
            },
            description: "Endpoint spécifique : Dashboard complet de l'événement agrégeant participants, billetterie, shopping list, covoiturages, sondages, albums et discussions."
          }
        }
      ]
    },

    // 1.2 & 2.3 Groupes
    {
      name: "1.2 & 2.3 Groupes (CRUDS)",
      item: [
        {
          name: "Créer un groupe (public, privé ou secret)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                nom: "Communauté Tech & Développeurs Paris",
                description: "Groupe d'échange et de veille technologique pour les passionnés du web.",
                icone: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
                photoCouverture: "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
                type: "public",
                autoriserMembresPublier: true,
                autoriserMembresCreerEvenements: true,
                createurId: "user-1"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/groups",
              host: ["{{baseUrl}}"],
              path: ["api", "groups"]
            },
            description: "Spécification 1.2 & 2.3 : Paramètres complets d'un groupe avec gestion des autorisations membres."
          }
        },
        {
          name: "Lister tous les groupes",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/groups?type=public",
              host: ["{{baseUrl}}"],
              path: ["api", "groups"],
              query: [{ key: "type", value: "public" }]
            },
            description: "Liste les groupes enregistrés avec filtre de visibilité (public/prive/secret)."
          }
        },
        {
          name: "Récupérer un groupe par ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/groups/group-1",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1"]
            },
            description: "Retourne les détails du groupe avec membres et administrateurs."
          }
        },
        {
          name: "Mettre à jour un groupe",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                description: "Nouvelle description du groupe mise à jour"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/groups/group-1",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1"]
            },
            description: "Modifie les paramètres du groupe."
          }
        },
        {
          name: "Supprimer un groupe",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/groups/group-2",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-2"]
            },
            description: "Supprime un groupe."
          }
        },
        {
          name: "Ajouter un membre au groupe",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({ userId: "user-5" }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/groups/group-1/members",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1", "members"]
            },
            description: "Ajoute un membre au groupe."
          }
        },
        {
          name: "Retirer un membre du groupe",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/groups/group-1/members/user-5",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1", "members", "user-5"]
            },
            description: "Retire un membre du groupe."
          }
        },
        {
          name: "Promouvoir un membre administrateur",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({ userId: "user-2" }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/groups/group-1/admins",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1", "admins"]
            },
            description: "Nomme un administrateur supplémentaire dans le groupe."
          }
        },
        {
          name: "Créer un événement dans le groupe (Invitation automatique en 1 clic)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                nom: "Afterwork Communautaire Tech",
                description: "Soirée mensuelle de notre communauté.",
                dateDebut: "2026-12-23T19:00:00.000Z",
                dateFin: "2026-12-23T22:30:00.000Z",
                lieu: "Café Tech Bastille, Paris",
                organisateurId: "user-1"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/groups/group-1/events",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1", "events"]
            },
            description: "Règle 1.2 : Crée un événement rattaché au groupe et invite AUTOMATIQUEMENT l'ensemble des membres du groupe en un clic."
          }
        },
        {
          name: "Dashboard du groupe (Endpoint Spécifique)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/groups/group-1/dashboard",
              host: ["{{baseUrl}}"],
              path: ["api", "groups", "group-1", "dashboard"]
            },
            description: "Endpoint spécifique : Vue d'ensemble du groupe avec tous ses événements et ses fils de discussion associés."
          }
        }
      ]
    },

    // 2.4 Fils de Discussion
    {
      name: "2.4 Fils de Discussion (CRUDS)",
      item: [
        {
          name: "Créer un fil de discussion (Règle Groupe OU Événement)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                titre: "Discussion d'entraide pour le Hackathon",
                evenementId: "event-1"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/discussions",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions"]
            },
            description: "Règle 2.4 stricte : Un fil peut être lié à 1 groupe OU 1 événement mais pas les deux ! Si les deux ou aucun sont fournis, renvoie 400 Bad Request."
          }
        },
        {
          name: "Lister les fils de discussion (avec filtres)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/discussions?evenementId=event-1",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions"],
              query: [{ key: "evenementId", value: "event-1" }]
            },
            description: "Lister les fils filtrés par groupe ou événement."
          }
        },
        {
          name: "Récupérer un fil de discussion avec messages et commentaires",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/discussions/disc-1",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions", "disc-1"]
            },
            description: "Retourne le fil complet avec tous ses messages et les commentaires associés."
          }
        },
        {
          name: "Publier un message dans le fil",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                auteurId: "user-1",
                contenu: "Bonjour à tous, n'hésitez pas à poser vos questions ici !"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/discussions/disc-1/messages",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions", "disc-1", "messages"]
            },
            description: "Règle 2.4 : Seuls les membres/admins du groupe ou participants/organisateurs de l'événement peuvent publier."
          }
        },
        {
          name: "Commenter un message",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                auteurId: "user-2",
                contenu: "Merci Alexandre pour ces précisions !"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/discussions/disc-1/messages/msg-1/comments",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions", "disc-1", "messages", "msg-1", "comments"]
            },
            description: "Règle 2.4 : Chaque membre/participant peut commenter un message existant."
          }
        },
        {
          name: "Supprimer un message",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/discussions/disc-1/messages/msg-1",
              host: ["{{baseUrl}}"],
              path: ["api", "discussions", "disc-1", "messages", "msg-1"]
            },
            description: "Supprime un message du fil."
          }
        }
      ]
    },

    // 2.5 Albums Photo
    {
      name: "2.5 Albums Photo (CRUDS)",
      item: [
        {
          name: "Créer un album photo pour un événement",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                evenementId: "event-1",
                titre: "Cérémonie d'inauguration et stands",
                description: "Photos officielles et clichés pris par les participants."
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/albums",
              host: ["{{baseUrl}}"],
              path: ["api", "albums"]
            },
            description: "Règle 2.5 : Un album photo est toujours obligatoirement associé à 1 événement."
          }
        },
        {
          name: "Lister les albums d'un événement",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/albums?evenementId=event-1",
              host: ["{{baseUrl}}"],
              path: ["api", "albums"],
              query: [{ key: "evenementId", value: "event-1" }]
            },
            description: "Récupère les albums photos d'un événement."
          }
        },
        {
          name: "Ajouter une photo à l'album (Réservé aux participants)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                auteurId: "user-2",
                url: "https://images.unsplash.com/photo-1531482615713-2afd69097998",
                legende: "Notre équipe en plein brainstorming"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/albums/album-1/photos",
              host: ["{{baseUrl}}"],
              path: ["api", "albums", "album-1", "photos"]
            },
            description: "Règle 2.5 : La photo doit obligatoirement être postée par un participant de l'événement."
          }
        },
        {
          name: "Commenter une photo (Réservé aux participants)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                auteurId: "user-3",
                contenu: "Superbe cliché, beau travail d'équipe !"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/albums/album-1/photos/photo-1/comments",
              host: ["{{baseUrl}}"],
              path: ["api", "albums", "album-1", "photos", "photo-1", "comments"]
            },
            description: "Règle 2.5 : Ces photos peuvent être commentées par les participants de l'événement."
          }
        }
      ]
    },

    // 2.6 Sondages
    {
      name: "2.6 Sondages (CRUDS)",
      item: [
        {
          name: "Créer un sondage (Réservé à l'organisateur)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                evenementId: "event-1",
                organisateurId: "user-1",
                titre: "Organisation du buffet du samedi soir",
                questions: [
                  {
                    id: "q-1",
                    texte: "Quel plat préférez-vous pour le repas du samedi soir ?",
                    options: [
                      { id: "opt-1", texte: "Pizzas artisanales italiennes" },
                      { id: "opt-2", texte: "Burgers gourmets & frites maison" },
                      { id: "opt-3", texte: "Buffet traiteur 100% végétarien" }
                    ]
                  }
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/polls",
              host: ["{{baseUrl}}"],
              path: ["api", "polls"]
            },
            description: "Règle 2.6 : Créé obligatoirement par un organisateur de l'événement. Comporte 1 ou plusieurs questions avec plusieurs options."
          }
        },
        {
          name: "Voter à un sondage (1 seule réponse par question par participant)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                participantId: "user-2",
                reponses: [
                  { questionId: "q-1", optionId: "opt-2" }
                ]
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/polls/poll-1/vote",
              host: ["{{baseUrl}}"],
              path: ["api", "polls", "poll-1", "vote"]
            },
            description: "Règle 2.6 : Réservé aux participants. Pour chaque question, 1 seule réponse possible."
          }
        },
        {
          name: "Résultats du sondage avec statistiques et pourcentages",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/polls/poll-1/results",
              host: ["{{baseUrl}}"],
              path: ["api", "polls", "poll-1", "results"]
            },
            description: "Endpoint spécifique : Calcule en temps réel le décompte et les pourcentages par question."
          }
        }
      ]
    },

    // 2.7 Billetterie
    {
      name: "2.7 Billetterie (CRUDS)",
      item: [
        {
          name: "Créer un type de billet (Organisateur, quantité limitée)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                organisateurId: "user-1",
                nom: "Pass Développeur 48h (Accès Complet)",
                montant: 20.0,
                quantiteLimite: 50
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/ticket-types",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "ticket-types"]
            },
            description: "Règle 2.7 : Seul un organisateur peut créer des types de billets. Définit un nom, un montant et une quantité limitée."
          }
        },
        {
          name: "Acheter un billet (1 seul billet par personne extérieure)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                typeBilletId: "tt-1",
                nom: "Moreau",
                prenom: "Sophie",
                adresseComplete: "14 rue de la République, 75011 Paris"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/tickets/buy",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "tickets", "buy"]
            },
            description: "Règle 2.7 stricte : Une personne extérieure ne peut obtenir qu'1 SEUL billet par événement. Vérifie le stock disponible et enregistre nom, prénom, adresse et date d'achat."
          }
        },
        {
          name: "Lister les billets vendus pour l'événement",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1/tickets",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "tickets"]
            },
            description: "Consulte l'ensemble des billets émis pour l'événement."
          }
        },
        {
          name: "Consulter un billet précis",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/tickets/ticket-1",
              host: ["{{baseUrl}}"],
              path: ["api", "tickets", "ticket-1"]
            },
            description: "Détails d'un billet individuel avec son type et les données acheteur."
          }
        },
        {
          name: "Annuler un billet (Restitution du stock)",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/tickets/ticket-1",
              host: ["{{baseUrl}}"],
              path: ["api", "tickets", "ticket-1"]
            },
            description: "Annule le billet et libère une place dans la quantité disponible."
          }
        }
      ]
    },

    // 2.8 Shopping list
    {
      name: "2.8 Shopping List (CRUDS)",
      item: [
        {
          name: "Ajouter un article (Unicité stricte par événement)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                userId: "user-2",
                nom: "Pack de bouteilles d'eau minérale 6x1.5L",
                quantite: "3 packs",
                heureArrivee: "08h30"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/shopping-items",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "shopping-items"]
            },
            description: "Règle 2.8 stricte : Chaque chose apportée doit être UNIQUE par événement. Indique nom, quantité et heure d'arrivée."
          }
        },
        {
          name: "Lister les articles apportés pour un événement",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1/shopping-items",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "shopping-items"]
            },
            description: "Retourne la liste des articles avec le nom du participant qui l'apporte et son heure d'arrivée."
          }
        },
        {
          name: "Mettre à jour un article",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                quantite: "5 packs",
                heureArrivee: "08h15"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/shopping-items/shop-1",
              host: ["{{baseUrl}}"],
              path: ["api", "shopping-items", "shop-1"]
            },
            description: "Modifie la quantité ou l'heure d'arrivée."
          }
        },
        {
          name: "Supprimer un article de la shopping list",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/shopping-items/shop-1",
              host: ["{{baseUrl}}"],
              path: ["api", "shopping-items", "shop-1"]
            },
            description: "Retire un article de la shopping list."
          }
        }
      ]
    },

    // 3 Covoiturage (Bonus)
    {
      name: "3 Covoiturage (CRUDS Bonus)",
      item: [
        {
          name: "Proposer un covoiturage pour un événement",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                conducteurId: "user-3",
                lieuDepart: "Gare de Lyon, Paris",
                heureDepart: "07h45",
                prixPropose: 5.0,
                placesDisponibles: 3,
                tempsMaxEcart: "30 minutes (trajet 45 min, max 1h15)"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/events/event-1/carpools",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "carpools"]
            },
            description: "Spécification 3 (Bonus) : Propose un trajet avec lieu, heure, prix, places et temps maximum d'écart."
          }
        },
        {
          name: "Lister les covoiturages pour un événement",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/events/event-1/carpools",
              host: ["{{baseUrl}}"],
              path: ["api", "events", "event-1", "carpools"]
            },
            description: "Consulte tous les trajets proposés pour l'événement avec les coordonnées du conducteur."
          }
        },
        {
          name: "Réserver une place dans un covoiturage",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({ passengerId: "user-2" }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/api/carpools/carpool-1/book",
              host: ["{{baseUrl}}"],
              path: ["api", "carpools", "carpool-1", "book"]
            },
            description: "Réserve une place dans le véhicule et décrémente les places disponibles."
          }
        },
        {
          name: "Annuler une réservation de covoiturage",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/api/carpools/carpool-1/passengers/user-2",
              host: ["{{baseUrl}}"],
              path: ["api", "carpools", "carpool-1", "passengers", "user-2"]
            },
            description: "Annule la réservation et réincrémente les places disponibles."
          }
        }
      ]
    }
  ]
};

const environment = {
  id: "2d7c01b4-2b02-45e3-99d9-bb58a8a4f65c",
  name: "My Social Networks API - Local",
  values: [
    {
      key: "baseUrl",
      value: "http://localhost:3000",
      type: "default",
      enabled: true
    }
  ],
  _postman_variable_scope: "environment"
};

// Écriture des fichiers
const postmanDir = path.join(__dirname, "..", "postman");
fs.writeFileSync(
  path.join(postmanDir, "My_Social_Networks_API.postman_collection.json"),
  JSON.stringify(collection, null, 2),
  "utf-8"
);
fs.writeFileSync(
  path.join(postmanDir, "My_Social_Networks_API.postman_environment.json"),
  JSON.stringify(environment, null, 2),
  "utf-8"
);

console.log("Collection et environnement Postman générés avec succès dans ./postman/");
