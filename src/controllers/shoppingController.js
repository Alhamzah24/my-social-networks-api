/**
 * Contrôleur Shopping List (2.8 du Cahier des Charges)
 * Règles :
 * - Active uniquement si shoppingListActivee est activée sur l'événement.
 * - Indique : nom, quantité, heure d'arrivée.
 * - Chaque chose apportée doit être UNIQUE par événement.
 */

const db = require("../data/store");

// Ajouter un article à la shopping list (POST /api/events/:eventId/shopping-items)
exports.addShoppingItem = (req, res) => {
  const { eventId } = req.params;
  const { userId, nom, quantite, heureArrivee } = req.body;

  const event = db.findEventById(eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  // Règle 2.8 : Si la shopping list est activée
  if (!event.shoppingListActivee) {
    return res.status(400).json({
      error: "La shopping list n'est pas activée pour cet événement."
    });
  }

  if (!userId || !nom || !quantite || !heureArrivee) {
    return res.status(400).json({
      error: "Les champs 'userId', 'nom', 'quantite' et 'heureArrivee' sont requis."
    });
  }

  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }

  // Règle 2.8 : "Chaque chose apporté doit être unique par événement"
  const formattedNom = nom.trim().toLowerCase();
  const existingItem = db.shoppingItems.find(s =>
    s.evenementId === event.id &&
    s.nom.trim().toLowerCase() === formattedNom
  );

  if (existingItem) {
    return res.status(400).json({
      error: `Règle shopping list violée : Chaque chose apportée doit être unique par événement. L'article '${nom}' est déjà pris en charge.`
    });
  }

  const newItem = {
    id: db.generateId("shop"),
    evenementId: event.id,
    userId,
    nom: nom.trim(),
    quantite: quantite.trim(),
    heureArrivee: heureArrivee.trim(),
    dateAjout: new Date().toISOString()
  };

  db.shoppingItems.push(newItem);
  return res.status(201).json({
    message: "Article ajouté à la shopping list avec succès.",
    item: newItem
  });
};

// Récupérer la shopping list d'un événement (GET /api/events/:eventId/shopping-items)
exports.getShoppingItemsByEvent = (req, res) => {
  const event = db.findEventById(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  const items = db.shoppingItems.filter(s => s.evenementId === event.id);

  // Enrichir avec le nom de l'utilisateur qui apporte chaque item
  const enrichedItems = items.map(it => {
    const user = db.findUserById(it.userId);
    return {
      ...it,
      apportePar: user ? `${user.prenom} ${user.nom}` : "Inconnu"
    };
  });

  return res.status(200).json({
    evenementId: event.id,
    shoppingListActivee: event.shoppingListActivee,
    totalArticles: items.length,
    articles: enrichedItems
  });
};

// Récupérer un article par ID (GET /api/shopping-items/:id)
exports.getShoppingItemById = (req, res) => {
  const item = db.findShoppingItemById(req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Article non trouvé dans la shopping list." });
  }

  const user = db.findUserById(item.userId);
  return res.status(200).json({
    ...item,
    apportePar: user ? `${user.prenom} ${user.nom}` : "Inconnu"
  });
};

// Mettre à jour un article (PUT /api/shopping-items/:id)
exports.updateShoppingItem = (req, res) => {
  const item = db.findShoppingItemById(req.params.id);
  if (!item) {
    return res.status(404).json({ error: "Article non trouvé." });
  }

  const { nom, quantite, heureArrivee } = req.body;

  // Si le nom change, vérifier l'unicité
  if (nom && nom.trim().toLowerCase() !== item.nom.toLowerCase()) {
    const formattedNom = nom.trim().toLowerCase();
    const duplicate = db.shoppingItems.find(s =>
      s.evenementId === item.evenementId &&
      s.id !== item.id &&
      s.nom.trim().toLowerCase() === formattedNom
    );
    if (duplicate) {
      return res.status(400).json({
        error: `Règle d'unicité violée : Un autre article '${nom}' existe déjà pour cet événement.`
      });
    }
    item.nom = nom.trim();
  }

  if (quantite !== undefined) item.quantite = quantite.trim();
  if (heureArrivee !== undefined) item.heureArrivee = heureArrivee.trim();

  return res.status(200).json({
    message: "Article mis à jour avec succès.",
    item
  });
};

// Supprimer un article de la shopping list (DELETE /api/shopping-items/:id)
exports.deleteShoppingItem = (req, res) => {
  const index = db.shoppingItems.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Article non trouvé." });
  }

  const deleted = db.shoppingItems.splice(index, 1)[0];
  return res.status(200).json({
    message: "Article retiré de la shopping list.",
    item: deleted
  });
};
