/**
 * Contrôleur Groupes (1.2 et 2.3 du Cahier des Charges)
 * Gère les groupes publics, privés, secrets et l'invitation automatique aux événements.
 */

const db = require("../data/store");

// Créer un groupe (POST /api/groups)
exports.createGroup = (req, res) => {
  const {
    nom,
    description,
    icone,
    photoCouverture,
    type,
    autoriserMembresPublier,
    autoriserMembresCreerEvenements,
    createurId
  } = req.body;

  if (!nom || !type || !createurId) {
    return res.status(400).json({
      error: "Les champs 'nom', 'type' (public/prive/secret) et 'createurId' sont requis."
    });
  }

  const validTypes = ["public", "prive", "secret"];
  if (!validTypes.includes(type)) {
    return res.status(400).json({
      error: "Le type de groupe doit être 'public', 'prive' ou 'secret'."
    });
  }

  const creator = db.findUserById(createurId);
  if (!creator) {
    return res.status(404).json({ error: "L'utilisateur créateur n'existe pas." });
  }

  const newGroup = {
    id: db.generateId("group"),
    nom: nom.trim(),
    description: description || "",
    icone: icone || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
    photoCouverture: photoCouverture || "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
    type,
    autoriserMembresPublier: autoriserMembresPublier !== undefined ? Boolean(autoriserMembresPublier) : true,
    autoriserMembresCreerEvenements: autoriserMembresCreerEvenements !== undefined ? Boolean(autoriserMembresCreerEvenements) : true,
    administrateurs: [creator.id], // Le créateur est admin initial
    membres: [creator.id],        // Le créateur est aussi membre
    createdAt: new Date().toISOString()
  };

  db.groups.push(newGroup);
  return res.status(201).json({
    message: "Groupe créé avec succès.",
    group: newGroup
  });
};

// Récupérer tous les groupes (GET /api/groups)
exports.getAllGroups = (req, res) => {
  const { type, search } = req.query;
  let results = [...db.groups];

  if (type) {
    results = results.filter(g => g.type === type);
  }

  if (search) {
    const term = search.toLowerCase();
    results = results.filter(g =>
      g.nom.toLowerCase().includes(term) ||
      (g.description && g.description.toLowerCase().includes(term))
    );
  }

  return res.status(200).json({
    total: results.length,
    groups: results
  });
};

// Récupérer un groupe par ID (GET /api/groups/:id)
exports.getGroupById = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  // Enrichir les administrateurs et membres avec leurs détails
  const adminsDetails = group.administrateurs.map(id => db.findUserById(id)).filter(Boolean);
  const membersDetails = group.membres.map(id => db.findUserById(id)).filter(Boolean);

  return res.status(200).json({
    ...group,
    administrateursDetails: adminsDetails,
    membresDetails: membersDetails
  });
};

// Mettre à jour un groupe (PUT /api/groups/:id)
exports.updateGroup = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const {
    nom,
    description,
    icone,
    photoCouverture,
    type,
    autoriserMembresPublier,
    autoriserMembresCreerEvenements
  } = req.body;

  if (type && !["public", "prive", "secret"].includes(type)) {
    return res.status(400).json({ error: "Type de groupe invalide ('public', 'prive', 'secret')." });
  }

  if (nom !== undefined) group.nom = nom.trim();
  if (description !== undefined) group.description = description;
  if (icone !== undefined) group.icone = icone;
  if (photoCouverture !== undefined) group.photoCouverture = photoCouverture;
  if (type !== undefined) group.type = type;
  if (autoriserMembresPublier !== undefined) group.autoriserMembresPublier = Boolean(autoriserMembresPublier);
  if (autoriserMembresCreerEvenements !== undefined) group.autoriserMembresCreerEvenements = Boolean(autoriserMembresCreerEvenements);

  return res.status(200).json({
    message: "Groupe mis à jour avec succès.",
    group
  });
};

// Supprimer un groupe (DELETE /api/groups/:id)
exports.deleteGroup = (req, res) => {
  const index = db.groups.findIndex(g => g.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const deleted = db.groups.splice(index, 1)[0];
  return res.status(200).json({
    message: "Groupe supprimé avec succès.",
    group: deleted
  });
};

// Ajouter un membre au groupe (POST /api/groups/:id/members)
exports.addMember = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const { userId } = req.body;
  const user = db.findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur introuvable." });
  }

  if (group.membres.includes(userId)) {
    return res.status(400).json({ error: "Cet utilisateur est déjà membre du groupe." });
  }

  group.membres.push(userId);
  return res.status(200).json({
    message: "Membre ajouté avec succès au groupe.",
    membres: group.membres
  });
};

// Retirer un membre du groupe (DELETE /api/groups/:id/members/:userId)
exports.removeMember = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const { userId } = req.params;
  const memberIndex = group.membres.indexOf(userId);
  if (memberIndex === -1) {
    return res.status(404).json({ error: "L'utilisateur n'est pas membre de ce groupe." });
  }

  group.membres.splice(memberIndex, 1);
  // S'il était admin, on le retire aussi des admins
  const adminIndex = group.administrateurs.indexOf(userId);
  if (adminIndex !== -1) {
    group.administrateurs.splice(adminIndex, 1);
  }

  return res.status(200).json({
    message: "Membre retiré du groupe.",
    membres: group.membres,
    administrateurs: group.administrateurs
  });
};

// Ajouter un administrateur au groupe (POST /api/groups/:id/admins)
exports.addAdmin = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const { userId } = req.body;
  if (!group.membres.includes(userId)) {
    return res.status(400).json({ error: "L'utilisateur doit d'abord être membre du groupe pour devenir administrateur." });
  }

  if (group.administrateurs.includes(userId)) {
    return res.status(400).json({ error: "Cet utilisateur est déjà administrateur du groupe." });
  }

  group.administrateurs.push(userId);
  return res.status(200).json({
    message: "Administrateur ajouté avec succès.",
    administrateurs: group.administrateurs
  });
};

// Spécification 1.2 : Création d'événement au sein d'un groupe avec invitation automatique de TOUS les membres
exports.createEventInGroup = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const {
    nom,
    description,
    dateDebut,
    dateFin,
    lieu,
    photoCouverture,
    visibilite,
    organisateurId,
    billetterieActivee,
    shoppingListActivee,
    covoiturageActive
  } = req.body;

  if (!nom || !dateDebut || !dateFin || !lieu || !organisateurId) {
    return res.status(400).json({
      error: "Informations essentielles requises: nom, dateDebut, dateFin, lieu, organisateurId."
    });
  }

  // Vérifier si l'utilisateur est membre du groupe
  if (!group.membres.includes(organisateurId)) {
    return res.status(403).json({
      error: "Vous devez être membre de ce groupe pour y organiser un événement."
    });
  }

  // Règle 1.2 : Choix d'autoriser les membres à créer des événements dans le groupe
  const isAdmin = group.administrateurs.includes(organisateurId);
  if (!isAdmin && !group.autoriserMembresCreerEvenements) {
    return res.status(403).json({
      error: "Les membres non-administrateurs ne sont pas autorisés à créer des événements dans ce groupe."
    });
  }

  // Règle 1.2 : "invitant automatiquement l'ensemble des membres en un clic"
  const invitedMembers = [...new Set([...group.membres, organisateurId])];

  const newEvent = {
    id: db.generateId("event"),
    nom: nom.trim(),
    description: description || "",
    dateDebut,
    dateFin,
    lieu: lieu.trim(),
    photoCouverture: photoCouverture || "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
    visibilite: visibilite || (group.type === "public" ? "public" : "prive"),
    groupeId: group.id,
    organisateurs: [organisateurId],
    participants: invitedMembers, // Invitation automatique de l'ensemble des membres !
    billetterieActivee: billetterieActivee !== undefined ? Boolean(billetterieActivee) : false,
    shoppingListActivee: shoppingListActivee !== undefined ? Boolean(shoppingListActivee) : true,
    covoiturageActive: covoiturageActive !== undefined ? Boolean(covoiturageActive) : true,
    createdAt: new Date().toISOString()
  };

  db.events.push(newEvent);

  return res.status(201).json({
    message: "Événement créé au sein du groupe avec succès. Tous les membres ont été invités automatiquement.",
    event: newEvent,
    nombreMembresInvites: invitedMembers.length
  });
};

// Endpoint spécifique : Dashboard complet du groupe
exports.getGroupDashboard = (req, res) => {
  const group = db.findGroupById(req.params.id);
  if (!group) {
    return res.status(404).json({ error: "Groupe non trouvé." });
  }

  const events = db.events.filter(e => e.groupeId === group.id);
  const discussions = db.discussions.filter(d => d.groupeId === group.id);

  return res.status(200).json({
    groupe: group,
    statistiques: {
      totalMembres: group.membres.length,
      totalAdmins: group.administrateurs.length,
      totalEvenements: events.length,
      totalFilsDiscussion: discussions.length
    },
    evenementsAssocies: events,
    discussionsAssociees: discussions
  });
};
