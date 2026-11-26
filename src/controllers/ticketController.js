/**
 * Contrôleur Billetterie (2.7 du Cahier des Charges)
 * Règles :
 * - Événement public avec billetterie activée.
 * - Création des types de billets par un organisateur (nom, montant, quantité limitée).
 * - Une personne extérieure ne peut obtenir qu'un seul billet pour l'événement.
 * - Suivi précis des stocks et des données acheteur (nom, prénom, adresse, date).
 */

const db = require("../data/store");

// Créer un type de billet (POST /api/events/:eventId/ticket-types)
exports.createTicketType = (req, res) => {
  const { eventId } = req.params;
  const { organisateurId, nom, montant, quantiteLimite } = req.body;

  const event = db.findEventById(eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  // Règle 2.7 : "Certain événement publique possède une billetterie"
  if (event.visibilite !== "public" && !event.billetterieActivee) {
    return res.status(400).json({
      error: "La billetterie est réservée aux événements publics ayant la billetterie activée."
    });
  }

  // Règle 2.7 : "Un organisateur peut décider de créer 1 ou plusieurs types de billets"
  if (!organisateurId || !event.organisateurs.includes(organisateurId)) {
    return res.status(403).json({
      error: "Seul un organisateur de cet événement peut créer des types de billets."
    });
  }

  if (!nom || montant === undefined || !quantiteLimite) {
    return res.status(400).json({
      error: "Les champs 'nom', 'montant' et 'quantiteLimite' sont requis."
    });
  }

  const newTicketType = {
    id: db.generateId("tt"),
    evenementId: event.id,
    organisateurId,
    nom: nom.trim(),
    montant: parseFloat(montant),
    quantiteLimite: parseInt(quantiteLimite, 10),
    billetsVendus: 0,
    createdAt: new Date().toISOString()
  };

  db.ticketTypes.push(newTicketType);
  return res.status(201).json({
    message: "Type de billet créé avec succès.",
    ticketType: newTicketType
  });
};

// Récupérer les types de billets d'un événement (GET /api/events/:eventId/ticket-types)
exports.getTicketTypesByEvent = (req, res) => {
  const event = db.findEventById(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const types = db.ticketTypes.filter(t => t.evenementId === event.id);
  return res.status(200).json({
    total: types.length,
    ticketTypes: types
  });
};

// Récupérer un type de billet par ID (GET /api/ticket-types/:id)
exports.getTicketTypeById = (req, res) => {
  const tt = db.findTicketTypeById(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Type de billet non trouvé." });
  }
  return res.status(200).json(tt);
};

// Mettre à jour un type de billet (PUT /api/ticket-types/:id)
exports.updateTicketType = (req, res) => {
  const tt = db.findTicketTypeById(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Type de billet non trouvé." });
  }

  const { nom, montant, quantiteLimite } = req.body;
  if (nom !== undefined) tt.nom = nom.trim();
  if (montant !== undefined) tt.montant = parseFloat(montant);
  if (quantiteLimite !== undefined) {
    const newLimit = parseInt(quantiteLimite, 10);
    if (newLimit < tt.billetsVendus) {
      return res.status(400).json({
        error: `La quantité limite ne peut pas être inférieure au nombre de billets déjà vendus (${tt.billetsVendus}).`
      });
    }
    tt.quantiteLimite = newLimit;
  }

  return res.status(200).json({
    message: "Type de billet mis à jour.",
    ticketType: tt
  });
};

// Supprimer un type de billet (DELETE /api/ticket-types/:id)
exports.deleteTicketType = (req, res) => {
  const index = db.ticketTypes.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Type de billet non trouvé." });
  }

  const tt = db.ticketTypes[index];
  if (tt.billetsVendus > 0) {
    return res.status(400).json({
      error: "Impossible de supprimer un type de billet pour lequel des billets ont déjà été vendus."
    });
  }

  const deleted = db.ticketTypes.splice(index, 1)[0];
  return res.status(200).json({
    message: "Type de billet supprimé avec succès.",
    ticketType: deleted
  });
};

// Acheter un billet (POST /api/events/:eventId/tickets/buy)
exports.buyTicket = (req, res) => {
  const { eventId } = req.params;
  const { typeBilletId, nom, prenom, adresseComplete } = req.body;

  const event = db.findEventById(eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  if (!typeBilletId || !nom || !prenom || !adresseComplete) {
    return res.status(400).json({
      error: "Les champs 'typeBilletId', 'nom', 'prenom' et 'adresseComplete' sont requis."
    });
  }

  const ticketType = db.findTicketTypeById(typeBilletId);
  if (!ticketType || ticketType.evenementId !== event.id) {
    return res.status(404).json({ error: "Type de billet invalide pour cet événement." });
  }

  // Règle 2.7 : Quantité limitée de billets
  if (ticketType.billetsVendus >= ticketType.quantiteLimite) {
    return res.status(400).json({
      error: "Désolé, ce type de billet est épuisé (quantité limite atteinte)."
    });
  }

  // Règle 2.7 : "Une personne extérieure peut obtenir 1 seul billet"
  const formattedNom = nom.trim().toLowerCase();
  const formattedPrenom = prenom.trim().toLowerCase();
  const formattedAdresse = adresseComplete.trim().toLowerCase();

  const existingTicketForPerson = db.tickets.find(t =>
    t.evenementId === event.id &&
    t.nom.trim().toLowerCase() === formattedNom &&
    t.prenom.trim().toLowerCase() === formattedPrenom &&
    t.adresseComplete.trim().toLowerCase() === formattedAdresse
  );

  if (existingTicketForPerson) {
    return res.status(400).json({
      error: "Règle billetterie violée : Une personne extérieure ne peut obtenir qu'un seul billet pour cet événement."
    });
  }

  // Création du billet
  const newTicket = {
    id: db.generateId("ticket"),
    evenementId: event.id,
    typeBilletId: ticketType.id,
    nom: nom.trim(),
    prenom: prenom.trim(),
    adresseComplete: adresseComplete.trim(),
    dateAchat: new Date().toISOString()
  };

  // Mise à jour du stock
  ticketType.billetsVendus += 1;
  db.tickets.push(newTicket);

  return res.status(201).json({
    message: "Billet acheté avec succès.",
    ticket: newTicket,
    typeBillet: {
      nom: ticketType.nom,
      montant: ticketType.montant,
      restants: ticketType.quantiteLimite - ticketType.billetsVendus
    }
  });
};

// Récupérer les billets vendus pour un événement (GET /api/events/:eventId/tickets)
exports.getTicketsByEvent = (req, res) => {
  const event = db.findEventById(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const tickets = db.tickets.filter(t => t.evenementId === event.id);
  return res.status(200).json({
    total: tickets.length,
    tickets
  });
};

// Récupérer un billet par ID (GET /api/tickets/:id)
exports.getTicketById = (req, res) => {
  const ticket = db.findTicketById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: "Billet non trouvé." });
  }

  const typeBillet = db.findTicketTypeById(ticket.typeBilletId);
  const event = db.findEventById(ticket.evenementId);

  return res.status(200).json({
    ...ticket,
    detailsTypeBillet: typeBillet,
    detailsEvenement: event ? { nom: event.nom, dateDebut: event.dateDebut, lieu: event.lieu } : null
  });
};

// Annuler un billet (DELETE /api/tickets/:id)
exports.cancelTicket = (req, res) => {
  const index = db.tickets.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Billet non trouvé." });
  }

  const ticket = db.tickets.splice(index, 1)[0];

  // Restituer le quota au type de billet
  const ticketType = db.findTicketTypeById(ticket.typeBilletId);
  if (ticketType && ticketType.billetsVendus > 0) {
    ticketType.billetsVendus -= 1;
  }

  return res.status(200).json({
    message: "Billet annulé avec succès. Quota restitué.",
    ticketAnnule: ticket
  });
};
