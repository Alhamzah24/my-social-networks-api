/**
 * Contrôleur Covoiturage (3 du Cahier des Charges - Bonus)
 * Règles :
 * - Uniquement si covoiturageActive est activé sur l'événement.
 * - Informations obligatoires : lieuDepart, heureDepart, prixPropose, placesDisponibles, tempsMaxEcart.
 * - Gestion des réservations et des passagers.
 */

const db = require("../data/store");

// Proposer un covoiturage (POST /api/events/:eventId/carpools)
exports.createCarpool = (req, res) => {
  const { eventId } = req.params;
  const { conducteurId, lieuDepart, heureDepart, prixPropose, placesDisponibles, tempsMaxEcart } = req.body;

  const event = db.findEventById(eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  // Règle 3 : Si le covoiturage est activé
  if (!event.covoiturageActive) {
    return res.status(400).json({
      error: "Le service de covoiturage n'est pas activé pour cet événement."
    });
  }

  if (!conducteurId || !lieuDepart || !heureDepart || prixPropose === undefined || !placesDisponibles || !tempsMaxEcart) {
    return res.status(400).json({
      error: "Tous les champs sont requis : conducteurId, lieuDepart, heureDepart, prixPropose, placesDisponibles, tempsMaxEcart."
    });
  }

  const user = db.findUserById(conducteurId);
  if (!user) {
    return res.status(404).json({ error: "Conducteur non trouvé." });
  }

  const newCarpool = {
    id: db.generateId("carpool"),
    evenementId: event.id,
    conducteurId,
    lieuDepart: lieuDepart.trim(),
    heureDepart: heureDepart.trim(),
    prixPropose: parseFloat(prixPropose),
    placesDisponibles: parseInt(placesDisponibles, 10),
    tempsMaxEcart: tempsMaxEcart.trim(),
    passagers: [],
    dateCreation: new Date().toISOString()
  };

  db.carpools.push(newCarpool);
  return res.status(201).json({
    message: "Trajet de covoiturage proposé avec succès.",
    carpool: newCarpool
  });
};

// Récupérer les covoiturages pour un événement (GET /api/events/:eventId/carpools)
exports.getCarpoolsByEvent = (req, res) => {
  const event = db.findEventById(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const carpools = db.carpools.filter(c => c.evenementId === event.id);

  // Enrichissement conducteur
  const enriched = carpools.map(c => {
    const conducteur = db.findUserById(c.conducteurId);
    return {
      ...c,
      conducteur: conducteur ? { nom: conducteur.nom, prenom: conducteur.prenom, avatar: conducteur.avatar } : null
    };
  });

  return res.status(200).json({
    evenementId: event.id,
    covoiturageActive: event.covoiturageActive,
    totalTrajets: carpools.length,
    trajets: enriched
  });
};

// Récupérer un covoiturage par ID (GET /api/carpools/:id)
exports.getCarpoolById = (req, res) => {
  const carpool = db.findCarpoolById(req.params.id);
  if (!carpool) {
    return res.status(404).json({ error: "Trajet de covoiturage non trouvé." });
  }

  const conducteur = db.findUserById(carpool.conducteurId);
  const passagersDetails = carpool.passagers.map(id => db.findUserById(id)).filter(Boolean);

  return res.status(200).json({
    ...carpool,
    conducteur,
    passagersDetails
  });
};

// Mettre à jour un covoiturage (PUT /api/carpools/:id)
exports.updateCarpool = (req, res) => {
  const carpool = db.findCarpoolById(req.params.id);
  if (!carpool) {
    return res.status(404).json({ error: "Trajet de covoiturage non trouvé." });
  }

  const { lieuDepart, heureDepart, prixPropose, placesDisponibles, tempsMaxEcart } = req.body;

  if (lieuDepart !== undefined) carpool.lieuDepart = lieuDepart.trim();
  if (heureDepart !== undefined) carpool.heureDepart = heureDepart.trim();
  if (prixPropose !== undefined) carpool.prixPropose = parseFloat(prixPropose);
  if (placesDisponibles !== undefined) carpool.placesDisponibles = parseInt(placesDisponibles, 10);
  if (tempsMaxEcart !== undefined) carpool.tempsMaxEcart = tempsMaxEcart.trim();

  return res.status(200).json({
    message: "Trajet de covoiturage mis à jour avec succès.",
    carpool
  });
};

// Supprimer un covoiturage (DELETE /api/carpools/:id)
exports.deleteCarpool = (req, res) => {
  const index = db.carpools.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Trajet de covoiturage non trouvé." });
  }

  const deleted = db.carpools.splice(index, 1)[0];
  return res.status(200).json({
    message: "Trajet de covoiturage supprimé.",
    carpool: deleted
  });
};

// Réserver une place dans un covoiturage (POST /api/carpools/:id/book)
exports.bookCarpool = (req, res) => {
  const carpool = db.findCarpoolById(req.params.id);
  if (!carpool) {
    return res.status(404).json({ error: "Trajet de covoiturage non trouvé." });
  }

  const { passengerId } = req.body;
  if (!passengerId) {
    return res.status(400).json({ error: "Le champ 'passengerId' est requis." });
  }

  const passenger = db.findUserById(passengerId);
  if (!passenger) {
    return res.status(404).json({ error: "Passager non trouvé." });
  }

  if (carpool.conducteurId === passengerId) {
    return res.status(400).json({ error: "Le conducteur ne peut pas réserver une place dans son propre véhicule." });
  }

  if (carpool.passagers.includes(passengerId)) {
    return res.status(400).json({ error: "Vous avez déjà réservé une place dans ce covoiturage." });
  }

  if (carpool.placesDisponibles <= 0) {
    return res.status(400).json({ error: "Désolé, il n'y a plus de place disponible dans ce véhicule." });
  }

  carpool.placesDisponibles -= 1;
  carpool.passagers.push(passengerId);

  return res.status(200).json({
    message: "Place réservée avec succès.",
    placesRestantes: carpool.placesDisponibles,
    carpool
  });
};

// Annuler une réservation (DELETE /api/carpools/:id/passengers/:userId)
exports.cancelBooking = (req, res) => {
  const carpool = db.findCarpoolById(req.params.id);
  if (!carpool) {
    return res.status(404).json({ error: "Trajet non trouvé." });
  }

  const { userId } = req.params;
  const idx = carpool.passagers.indexOf(userId);
  if (idx === -1) {
    return res.status(404).json({ error: "Aucune réservation trouvée pour cet utilisateur." });
  }

  carpool.passagers.splice(idx, 1);
  carpool.placesDisponibles += 1;

  return res.status(200).json({
    message: "Réservation annulée. Place libérée.",
    placesDisponibles: carpool.placesDisponibles
  });
};
