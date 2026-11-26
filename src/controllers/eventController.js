/**
 * Contrôleur Événements (1.1 et 2.2 du Cahier des Charges)
 * Gère le parcours de configuration en 3 étapes, les participants multiples et les organisateurs.
 */

const db = require("../data/store");

// Créer un événement (POST /api/events) - Étape 1: Configuration
exports.createEvent = (req, res) => {
  const {
    nom,
    description,
    dateDebut,
    dateFin,
    lieu,
    photoCouverture,
    visibilite,
    organisateurs,
    participants,
    groupeId,
    billetterieActivee,
    shoppingListActivee,
    covoiturageActive
  } = req.body;

  // Validation des champs obligatoires (Étape 1)
  if (!nom || !dateDebut || !dateFin || !lieu) {
    return res.status(400).json({
      error: "Les champs 'nom', 'dateDebut', 'dateFin' et 'lieu' sont obligatoires."
    });
  }

  // Vérifier la cohérence des dates
  if (new Date(dateDebut) >= new Date(dateFin)) {
    return res.status(400).json({
      error: "La date de début doit être antérieure à la date de fin."
    });
  }

  // Visibilité : 'public' ou 'prive'
  const eventVisibilite = visibilite === "prive" ? "prive" : "public";

  // Organisateurs : au moins un organisateur requis
  let orgList = Array.isArray(organisateurs) && organisateurs.length > 0 ? [...organisateurs] : [];
  if (orgList.length === 0) {
    return res.status(400).json({
      error: "Un événement doit avoir au moins un organisateur."
    });
  }

  // Vérifier l'existence des organisateurs
  for (const orgId of orgList) {
    if (!db.findUserById(orgId)) {
      return res.status(404).json({ error: `L'organisateur ID '${orgId}' n'existe pas.` });
    }
  }

  // Participants initiaux : inclure les organisateurs par défaut
  let partList = Array.isArray(participants) ? [...participants] : [];
  orgList.forEach(orgId => {
    if (!partList.includes(orgId)) partList.push(orgId);
  });

  const newEvent = {
    id: db.generateId("event"),
    nom: nom.trim(),
    description: description || "",
    dateDebut,
    dateFin,
    lieu: lieu.trim(),
    photoCouverture: photoCouverture || "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
    visibilite: eventVisibilite,
    organisateurs: orgList,
    participants: partList,
    groupeId: groupeId || null,
    billetterieActivee: billetterieActivee !== undefined ? Boolean(billetterieActivee) : (eventVisibilite === "public"),
    shoppingListActivee: shoppingListActivee !== undefined ? Boolean(shoppingListActivee) : true,
    covoiturageActive: covoiturageActive !== undefined ? Boolean(covoiturageActive) : true,
    createdAt: new Date().toISOString()
  };

  db.events.push(newEvent);
  return res.status(201).json({
    message: "Événement configuré et créé avec succès.",
    event: newEvent
  });
};

// Récupérer tous les événements (GET /api/events)
exports.getAllEvents = (req, res) => {
  const { visibilite, groupeId, search } = req.query;
  let results = [...db.events];

  if (visibilite) {
    results = results.filter(e => e.visibilite === visibilite);
  }

  if (groupeId) {
    results = results.filter(e => e.groupeId === groupeId);
  }

  if (search) {
    const term = search.toLowerCase();
    results = results.filter(e =>
      e.nom.toLowerCase().includes(term) ||
      e.lieu.toLowerCase().includes(term) ||
      (e.description && e.description.toLowerCase().includes(term))
    );
  }

  return res.status(200).json({
    total: results.length,
    events: results
  });
};

// Récupérer un événement par ID (GET /api/events/:id)
exports.getEventById = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  // Enrichissement des détails des organisateurs et participants
  const organisateursDetails = event.organisateurs.map(id => db.findUserById(id)).filter(Boolean);
  const participantsDetails = event.participants.map(id => db.findUserById(id)).filter(Boolean);

  return res.status(200).json({
    ...event,
    organisateursDetails,
    participantsDetails
  });
};

// Mettre à jour un événement (PUT /api/events/:id)
exports.updateEvent = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const {
    nom,
    description,
    dateDebut,
    dateFin,
    lieu,
    photoCouverture,
    visibilite,
    billetterieActivee,
    shoppingListActivee,
    covoiturageActive
  } = req.body;

  if (dateDebut && dateFin && new Date(dateDebut) >= new Date(dateFin)) {
    return res.status(400).json({ error: "La date de début doit être antérieure à la date de fin." });
  }

  if (nom !== undefined) event.nom = nom.trim();
  if (description !== undefined) event.description = description;
  if (dateDebut !== undefined) event.dateDebut = dateDebut;
  if (dateFin !== undefined) event.dateFin = dateFin;
  if (lieu !== undefined) event.lieu = lieu.trim();
  if (photoCouverture !== undefined) event.photoCouverture = photoCouverture;
  if (visibilite !== undefined) event.visibilite = visibilite === "prive" ? "prive" : "public";
  if (billetterieActivee !== undefined) event.billetterieActivee = Boolean(billetterieActivee);
  if (shoppingListActivee !== undefined) event.shoppingListActivee = Boolean(shoppingListActivee);
  if (covoiturageActive !== undefined) event.covoiturageActive = Boolean(covoiturageActive);

  return res.status(200).json({
    message: "Événement mis à jour avec succès.",
    event
  });
};

// Supprimer un événement (DELETE /api/events/:id)
exports.deleteEvent = (req, res) => {
  const index = db.events.findIndex(e => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const deleted = db.events.splice(index, 1)[0];
  return res.status(200).json({
    message: "Événement supprimé avec succès.",
    event: deleted
  });
};

// Ajouter un participant (POST /api/events/:id/participants)
exports.addParticipant = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const { userId } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable." });
  }

  if (event.participants.includes(userId)) {
    return res.status(400).json({ error: "L'utilisateur participe déjà à cet événement." });
  }

  event.participants.push(userId);
  return res.status(200).json({
    message: "Participant ajouté avec succès.",
    participantsCount: event.participants.length,
    participants: event.participants
  });
};

// Retirer un participant (DELETE /api/events/:id/participants/:userId)
exports.removeParticipant = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const { userId } = req.params;
  const index = event.participants.indexOf(userId);
  if (index === -1) {
    return res.status(404).json({ error: "L'utilisateur ne participe pas à cet événement." });
  }

  event.participants.splice(index, 1);
  return res.status(200).json({
    message: "Participant retiré de l'événement.",
    participantsCount: event.participants.length
  });
};

// Ajouter un organisateur (POST /api/events/:id/organisateurs)
exports.addOrganizer = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const { userId } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable." });
  }

  if (event.organisateurs.includes(userId)) {
    return res.status(400).json({ error: "Cet utilisateur est déjà organisateur." });
  }

  event.organisateurs.push(userId);
  if (!event.participants.includes(userId)) {
    event.participants.push(userId);
  }

  return res.status(200).json({
    message: "Organisateur ajouté avec succès.",
    organisateurs: event.organisateurs
  });
};

// Endpoint spécifique (0.1 du Rendu) : Récapitulatif global de l'événement
exports.getEventSummary = (req, res) => {
  const event = db.findEventById(req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const ticketTypes = db.ticketTypes.filter(t => t.evenementId === event.id);
  const ticketsSold = db.tickets.filter(t => t.evenementId === event.id);
  const shoppingItems = db.shoppingItems.filter(s => s.evenementId === event.id);
  const carpools = db.carpools.filter(c => c.evenementId === event.id);
  const polls = db.polls.filter(p => p.evenementId === event.id);
  const albums = db.albums.filter(a => a.evenementId === event.id);
  const discussions = db.discussions.filter(d => d.evenementId === event.id);

  return res.status(200).json({
    evenement: {
      id: event.id,
      nom: event.nom,
      visibilite: event.visibilite,
      dateDebut: event.dateDebut,
      dateFin: event.dateFin,
      lieu: event.lieu
    },
    statistiques: {
      totalOrganisateurs: event.organisateurs.length,
      totalParticipants: event.participants.length,
      billetterie: {
        activee: event.billetterieActivee,
        typesDeBillets: ticketTypes.length,
        billetsVendus: ticketsSold.length
      },
      shoppingList: {
        activee: event.shoppingListActivee,
        totalArticlesApportes: shoppingItems.length
      },
      covoiturage: {
        active: event.covoiturageActive,
        totalTrajetsProposes: carpools.length
      },
      sondages: polls.length,
      albumsPhoto: albums.length,
      filsDeDiscussion: discussions.length
    }
  });
};
