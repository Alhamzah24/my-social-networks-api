/**
 * Données initiales réalistes pour l'API "My Social Networks API"
 * Refonte des API Facebook - TP Développement Web Service
 */

const initialUsers = [
  {
    id: "user-1",
    nom: "Dupont",
    prenom: "Alexandre",
    email: "alexandre.dupont@example.com",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
    bio: "Développeur Full-Stack & organisateur d'événements tech.",
    dateInscription: "2026-01-10T08:30:00.000Z"
  },
  {
    id: "user-2",
    nom: "Martin",
    prenom: "Camille",
    email: "camille.martin@example.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    bio: "Designer UI/UX et amatrice de photographie.",
    dateInscription: "2026-01-12T10:15:00.000Z"
  },
  {
    id: "user-3",
    nom: "Bernard",
    prenom: "Lucas",
    email: "lucas.bernard@example.com",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61",
    bio: "Étudiant passionné d'open source et de covoiturage.",
    dateInscription: "2026-01-20T14:00:00.000Z"
  },
  {
    id: "user-4",
    nom: "Petit",
    prenom: "Emma",
    email: "emma.petit@example.com",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956",
    bio: "Community Manager et photographe amateur.",
    dateInscription: "2026-02-01T09:45:00.000Z"
  },
  {
    id: "user-5",
    nom: "Roux",
    prenom: "Thomas",
    email: "thomas.roux@example.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    bio: "Chef de projet événementiel.",
    dateInscription: "2026-02-15T16:20:00.000Z"
  }
];

const initialGroups = [
  {
    id: "group-1",
    nom: "Communauté Tech & Développeurs Paris",
    description: "Groupe d'échange et de veille technologique pour les passionnés du web.",
    icone: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
    photoCouverture: "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
    type: "public", // 'public', 'prive', 'secret'
    autoriserMembresPublier: true,
    autoriserMembresCreerEvenements: true,
    administrateurs: ["user-1"],
    membres: ["user-1", "user-2", "user-3", "user-4"],
    createdAt: "2026-02-10T11:00:00.000Z"
  },
  {
    id: "group-2",
    nom: "Club Privé des Anciens Étudiants",
    description: "Réseau privé d'entraide professionnelle et d'afterworks.",
    icone: "https://images.unsplash.com/photo-1523240795612-9a054b0db644",
    photoCouverture: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622",
    type: "prive",
    autoriserMembresPublier: false, // seuls les admins peuvent publier
    autoriserMembresCreerEvenements: false,
    administrateurs: ["user-2"],
    membres: ["user-2", "user-5"],
    createdAt: "2026-02-18T15:30:00.000Z"
  }
];

const initialEvents = [
  {
    id: "event-1",
    nom: "Hackathon Annuel Innovation Web 2026",
    description: "48 heures de développement intensif, conférences et networking autour des API modernes.",
    dateDebut: "2026-12-15T09:00:00.000Z",
    dateFin: "2026-12-17T18:00:00.000Z",
    lieu: "Station F, 5 Parvis Alan Turing, 75013 Paris",
    photoCouverture: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
    visibilite: "public", // 'public' ou 'prive'
    organisateurs: ["user-1", "user-5"],
    participants: ["user-1", "user-2", "user-3", "user-4", "user-5"],
    groupeId: "group-1", // créé au sein du groupe tech
    billetterieActivee: true,
    shoppingListActivee: true,
    covoiturageActive: true,
    createdAt: "2026-03-01T10:00:00.000Z"
  },
  {
    id: "event-2",
    nom: "Soirée Afterwork Privée VIP",
    description: "Rencontre informelle et networking réservée aux membres invités.",
    dateDebut: "2026-12-20T19:00:00.000Z",
    dateFin: "2026-12-20T23:30:00.000Z",
    lieu: "Rooftop Le Perchoir, Paris",
    photoCouverture: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf",
    visibilite: "prive",
    organisateurs: ["user-2"],
    participants: ["user-2", "user-5"],
    groupeId: "group-2",
    billetterieActivee: false,
    shoppingListActivee: true,
    covoiturageActive: false,
    createdAt: "2026-03-05T14:00:00.000Z"
  }
];

const initialDiscussions = [
  {
    id: "disc-1",
    titre: "Échanges sur les projets du groupe Tech",
    groupeId: "group-1",
    evenementId: null, // Règle 2.4 : lié à un groupe OU un événement mais pas les deux
    createdAt: "2026-03-02T10:00:00.000Z",
    messages: [
      {
        id: "msg-1",
        auteurId: "user-1",
        contenu: "Bienvenue à tous ! Quelles technologies comptez-vous utiliser cette année ?",
        dateCreation: "2026-03-02T10:15:00.000Z",
        commentaires: [
          {
            id: "comm-1",
            auteurId: "user-2",
            contenu: "Pour ma part je vais tester Express et Tailwind !",
            dateCreation: "2026-03-02T10:20:00.000Z"
          },
          {
            id: "comm-2",
            auteurId: "user-3",
            contenu: "Moi je serai sur Node.js avec une API REST bien documentée.",
            dateCreation: "2026-03-02T10:35:00.000Z"
          }
        ]
      }
    ]
  },
  {
    id: "disc-2",
    titre: "Questions logistique du Hackathon 2026",
    groupeId: null,
    evenementId: "event-1", // Lié à l'événement
    createdAt: "2026-03-06T11:00:00.000Z",
    messages: [
      {
        id: "msg-2",
        auteurId: "user-3",
        contenu: "Y aura-t-il des prises de recharge pour tous les ordinateurs sur place ?",
        dateCreation: "2026-03-06T11:10:00.000Z",
        commentaires: [
          {
            id: "comm-3",
            auteurId: "user-1", // Organisateur
            contenu: "Oui tout à fait, des multiprises seront installées sur chaque table.",
            dateCreation: "2026-03-06T11:25:00.000Z"
          }
        ]
      }
    ]
  }
];

const initialAlbums = [
  {
    id: "album-1",
    evenementId: "event-1",
    titre: "Préparatifs et coulisses du Hackathon",
    description: "Photos prises par les participants lors de la mise en place.",
    createdAt: "2026-03-07T09:00:00.000Z",
    photos: [
      {
        id: "photo-1",
        auteurId: "user-2", // Participant
        url: "https://images.unsplash.com/photo-1531482615713-2afd69097998",
        legende: "Installation de la scène principale et des écrans géants",
        dateAjout: "2026-03-07T09:30:00.000Z",
        commentaires: [
          {
            id: "comm-p1",
            auteurId: "user-3", // Participant
            contenu: "Superbe installation, ça donne envie d'y être !",
            dateCreation: "2026-03-07T10:00:00.000Z"
          }
        ]
      }
    ]
  }
];

const initialPolls = [
  {
    id: "poll-1",
    evenementId: "event-1",
    organisateurId: "user-1", // Doit être organisateur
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
      },
      {
        id: "q-2",
        texte: "Souhaitez-vous une session d'initiation à l'IA samedi après-midi ?",
        options: [
          { id: "opt-4", texte: "Oui, avec grand plaisir" },
          { id: "opt-5", texte: "Non, je préfère coder en continu" }
        ]
      }
    ],
    votes: [
      {
        participantId: "user-3", // Doit être participant
        reponses: [
          { questionId: "q-1", optionId: "opt-1" },
          { questionId: "q-2", optionId: "opt-4" }
        ],
        dateVote: "2026-03-08T14:00:00.000Z"
      }
    ],
    createdAt: "2026-03-08T08:00:00.000Z"
  }
];

const initialTicketTypes = [
  {
    id: "tt-1",
    evenementId: "event-1",
    organisateurId: "user-1",
    nom: "Pass Développeur 48h (Accès Complet)",
    montant: 20.0,
    quantiteLimite: 50,
    billetsVendus: 1,
    createdAt: "2026-03-02T12:00:00.000Z"
  },
  {
    id: "tt-2",
    evenementId: "event-1",
    organisateurId: "user-1",
    nom: "Billet Visiteur & Conférences",
    montant: 10.0,
    quantiteLimite: 30,
    billetsVendus: 0,
    createdAt: "2026-03-02T12:05:00.000Z"
  }
];

const initialTickets = [
  {
    id: "ticket-1",
    evenementId: "event-1",
    typeBilletId: "tt-1",
    nom: "Lefebvre",
    prenom: "Claire",
    adresseComplete: "12 rue de la Paix, 75002 Paris",
    dateAchat: "2026-03-05T16:45:00.000Z"
  }
];

const initialShoppingItems = [
  {
    id: "shop-1",
    evenementId: "event-1",
    userId: "user-2",
    nom: "Pack de bouteilles d'eau minérale 6x1.5L",
    quantite: "3 packs",
    heureArrivee: "08h30",
    dateAjout: "2026-03-06T10:00:00.000Z"
  },
  {
    id: "shop-2",
    evenementId: "event-1",
    userId: "user-3",
    nom: "Multiprises 5 prises 3m",
    quantite: "4 multiprises",
    heureArrivee: "08h45",
    dateAjout: "2026-03-06T10:30:00.000Z"
  }
];

const initialCarpools = [
  {
    id: "carpool-1",
    evenementId: "event-1",
    conducteurId: "user-3",
    lieuDepart: "Gare de Lyon, Paris",
    heureDepart: "07h45",
    prixPropose: 5.0,
    placesDisponibles: 2,
    passagers: ["user-4"],
    tempsMaxEcart: "30 minutes (trajet normal 40 min, max 1h10)",
    dateCreation: "2026-03-07T12:00:00.000Z"
  }
];

module.exports = {
  initialUsers,
  initialGroups,
  initialEvents,
  initialDiscussions,
  initialAlbums,
  initialPolls,
  initialTicketTypes,
  initialTickets,
  initialShoppingItems,
  initialCarpools
};
