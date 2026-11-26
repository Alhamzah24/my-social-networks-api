/**
 * Contrôleur Utilisateurs (2.1 du Cahier des Charges)
 * Règle : Unicité stricte de l'email
 */

const db = require("../data/store");

// Créer un utilisateur (POST /api/users)
exports.createUser = (req, res) => {
  const { nom, prenom, email, avatar, bio } = req.body;

  if (!nom || !prenom || !email) {
    return res.status(400).json({
      error: "Les champs 'nom', 'prenom' et 'email' sont obligatoires."
    });
  }

  // Règle 2.1 : Il ne peut pas y avoir deux utilisateurs avec le même email
  const existingUser = db.findUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({
      error: "Un utilisateur avec cet email existe déjà."
    });
  }

  const newUser = {
    id: db.generateId("user"),
    nom: nom.trim(),
    prenom: prenom.trim(),
    email: email.trim().toLowerCase(),
    avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde",
    bio: bio || "",
    dateInscription: new Date().toISOString()
  };

  db.users.push(newUser);
  return res.status(201).json({
    message: "Utilisateur créé avec succès.",
    user: newUser
  });
};

// Récupérer tous les utilisateurs (GET /api/users)
exports.getAllUsers = (req, res) => {
  const { search, email } = req.query;
  let results = [...db.users];

  if (email) {
    results = results.filter(u => u.email.toLowerCase() === email.toLowerCase());
  }

  if (search) {
    const term = search.toLowerCase();
    results = results.filter(u =>
      u.nom.toLowerCase().includes(term) ||
      u.prenom.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  }

  return res.status(200).json({
    total: results.length,
    users: results
  });
};

// Récupérer un utilisateur par son ID (GET /api/users/:id)
exports.getUserById = (req, res) => {
  const user = db.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }
  return res.status(200).json(user);
};

// Mettre à jour un utilisateur (PUT /api/users/:id)
exports.updateUser = (req, res) => {
  const user = db.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }

  const { nom, prenom, email, avatar, bio } = req.body;

  // Si l'email est modifié, vérifier qu'il n'est pas déjà pris par un autre
  if (email && email.toLowerCase() !== user.email.toLowerCase()) {
    const existing = db.findUserByEmail(email);
    if (existing && existing.id !== user.id) {
      return res.status(409).json({
        error: "Un autre utilisateur possède déjà cet email."
      });
    }
    user.email = email.trim().toLowerCase();
  }

  if (nom !== undefined) user.nom = nom.trim();
  if (prenom !== undefined) user.prenom = prenom.trim();
  if (avatar !== undefined) user.avatar = avatar;
  if (bio !== undefined) user.bio = bio;

  return res.status(200).json({
    message: "Utilisateur mis à jour avec succès.",
    user
  });
};

// Supprimer un utilisateur (DELETE /api/users/:id)
exports.deleteUser = (req, res) => {
  const index = db.users.findIndex(u => u.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }

  const deletedUser = db.users.splice(index, 1)[0];
  return res.status(200).json({
    message: "Utilisateur supprimé avec succès.",
    user: deletedUser
  });
};

// Endpoint spécifique : Événements liés à l'utilisateur (organisateur ou participant)
exports.getUserEvents = (req, res) => {
  const user = db.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }

  const organized = db.events.filter(e => e.organisateurs.includes(user.id));
  const participating = db.events.filter(e => e.participants.includes(user.id) && !e.organisateurs.includes(user.id));

  return res.status(200).json({
    userId: user.id,
    evenementsOrganises: organized,
    evenementsParticipants: participating
  });
};

// Endpoint spécifique : Groupes de l'utilisateur (admin ou membre)
exports.getUserGroups = (req, res) => {
  const user = db.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "Utilisateur non trouvé." });
  }

  const adminOf = db.groups.filter(g => g.administrateurs.includes(user.id));
  const memberOf = db.groups.filter(g => g.membres.includes(user.id));

  return res.status(200).json({
    userId: user.id,
    groupesAdministres: adminOf,
    groupesMembre: memberOf
  });
};
