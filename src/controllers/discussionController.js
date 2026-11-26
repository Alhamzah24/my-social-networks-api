/**
 * Contrôleur Fils de Discussions (2.4 du Cahier des Charges)
 * Règle stricte : Lié à 1 groupe OU 1 événement, mais PAS LES DEUX.
 * Messages et commentaires autorisés uniquement pour les membres/participants légitimes.
 */

const db = require("../data/store");

// Créer un fil de discussion (POST /api/discussions)
exports.createDiscussion = (req, res) => {
  const { titre, groupeId, evenementId } = req.body;

  if (!titre) {
    return res.status(400).json({ error: "Le titre du fil de discussion est requis." });
  }

  // Règle 2.4 : Lié à 1 groupe OU 1 événement mais pas les deux
  const hasGroup = Boolean(groupeId);
  const hasEvent = Boolean(evenementId);

  if ((hasGroup && hasEvent) || (!hasGroup && !hasEvent)) {
    return res.status(400).json({
      error: "Règle métier 2.4 violée : Un fil de discussion peut être lié à 1 groupe ou 1 événement, mais pas les deux."
    });
  }

  if (hasGroup) {
    const group = db.findGroupById(groupeId);
    if (!group) return res.status(404).json({ error: "Groupe spécifié non trouvé." });
  }

  if (hasEvent) {
    const event = db.findEventById(evenementId);
    if (!event) return res.status(404).json({ error: "Événement spécifié non trouvé." });
  }

  const newDiscussion = {
    id: db.generateId("disc"),
    titre: titre.trim(),
    groupeId: hasGroup ? groupeId : null,
    evenementId: hasEvent ? evenementId : null,
    messages: [],
    createdAt: new Date().toISOString()
  };

  db.discussions.push(newDiscussion);
  return res.status(201).json({
    message: "Fil de discussion créé avec succès.",
    discussion: newDiscussion
  });
};

// Récupérer les fils de discussion (GET /api/discussions)
exports.getAllDiscussions = (req, res) => {
  const { groupeId, evenementId } = req.query;
  let results = [...db.discussions];

  if (groupeId) {
    results = results.filter(d => d.groupeId === groupeId);
  }

  if (evenementId) {
    results = results.filter(d => d.evenementId === evenementId);
  }

  return res.status(200).json({
    total: results.length,
    discussions: results
  });
};

// Récupérer un fil par ID (GET /api/discussions/:id)
exports.getDiscussionById = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ error: "Fil de discussion non trouvé." });
  }
  return res.status(200).json(discussion);
};

// Mettre à jour le titre d'un fil (PUT /api/discussions/:id)
exports.updateDiscussion = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ error: "Fil de discussion non trouvé." });
  }

  const { titre } = req.body;
  if (titre !== undefined) discussion.titre = titre.trim();

  return res.status(200).json({
    message: "Fil de discussion mis à jour.",
    discussion
  });
};

// Supprimer un fil de discussion (DELETE /api/discussions/:id)
exports.deleteDiscussion = (req, res) => {
  const index = db.discussions.findIndex(d => d.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Fil de discussion non trouvé." });
  }

  const deleted = db.discussions.splice(index, 1)[0];
  return res.status(200).json({
    message: "Fil de discussion supprimé avec succès.",
    discussion: deleted
  });
};

// Helper pour vérifier l'appartenance de l'utilisateur
function checkUserPermission(discussion, auteurId) {
  const user = db.findUserById(auteurId);
  if (!user) return { allowed: false, status: 404, error: "Auteur introuvable." };

  if (discussion.groupeId) {
    const group = db.findGroupById(discussion.groupeId);
    if (!group) return { allowed: false, status: 404, error: "Groupe associé introuvable." };

    const isMember = group.membres.includes(auteurId);
    const isAdmin = group.administrateurs.includes(auteurId);

    if (!isMember && !isAdmin) {
      return { allowed: false, status: 403, error: "Seuls les membres ou administrateurs du groupe peuvent intervenir dans ce fil." };
    }

    return { allowed: true, isGroup: true, group, isAdmin, isMember };
  }

  if (discussion.evenementId) {
    const event = db.findEventById(discussion.evenementId);
    if (!event) return { allowed: false, status: 404, error: "Événement associé introuvable." };

    const isParticipant = event.participants.includes(auteurId);
    const isOrganizer = event.organisateurs.includes(auteurId);

    if (!isParticipant && !isOrganizer) {
      return { allowed: false, status: 403, error: "Seuls les participants ou organisateurs de l'événement peuvent intervenir dans ce fil." };
    }

    return { allowed: true, isGroup: false, event, isOrganizer, isParticipant };
  }

  return { allowed: false, status: 400, error: "Fil de discussion non lié." };
}

// Ajouter un message au fil (POST /api/discussions/:id/messages)
exports.addMessage = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) {
    return res.status(404).json({ error: "Fil de discussion non trouvé." });
  }

  const { auteurId, contenu } = req.body;
  if (!auteurId || !contenu) {
    return res.status(400).json({ error: "Les champs 'auteurId' et 'contenu' sont requis." });
  }

  const perm = checkUserPermission(discussion, auteurId);
  if (!perm.allowed) {
    return res.status(perm.status).json({ error: perm.error });
  }

  // Règle 1.2 : Choix d'autoriser les membres à publier dans le groupe
  if (perm.isGroup && !perm.isAdmin && !perm.group.autoriserMembresPublier) {
    return res.status(403).json({
      error: "La publication de messages par les membres ordinaires est désactivée dans ce groupe."
    });
  }

  const newMessage = {
    id: db.generateId("msg"),
    auteurId,
    contenu: contenu.trim(),
    commentaires: [],
    dateCreation: new Date().toISOString()
  };

  discussion.messages.push(newMessage);
  return res.status(201).json({
    message: "Message publié avec succès dans le fil de discussion.",
    newMessage
  });
};

// Récupérer un message spécifique (GET /api/discussions/:id/messages/:messageId)
exports.getMessageById = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) return res.status(404).json({ error: "Fil non trouvé." });

  const msg = discussion.messages.find(m => m.id === req.params.messageId);
  if (!msg) return res.status(404).json({ error: "Message non trouvé." });

  return res.status(200).json(msg);
};

// Mettre à jour un message (PUT /api/discussions/:id/messages/:messageId)
exports.updateMessage = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) return res.status(404).json({ error: "Fil non trouvé." });

  const msg = discussion.messages.find(m => m.id === req.params.messageId);
  if (!msg) return res.status(404).json({ error: "Message non trouvé." });

  const { contenu } = req.body;
  if (contenu) msg.contenu = contenu.trim();

  return res.status(200).json({
    message: "Message modifié.",
    msg
  });
};

// Supprimer un message (DELETE /api/discussions/:id/messages/:messageId)
exports.deleteMessage = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) return res.status(404).json({ error: "Fil non trouvé." });

  const idx = discussion.messages.findIndex(m => m.id === req.params.messageId);
  if (idx === -1) return res.status(404).json({ error: "Message non trouvé." });

  const deletedMsg = discussion.messages.splice(idx, 1)[0];
  return res.status(200).json({
    message: "Message supprimé avec succès.",
    deletedMsg
  });
};

// Commenter un message (POST /api/discussions/:id/messages/:messageId/comments)
exports.addComment = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) return res.status(404).json({ error: "Fil non trouvé." });

  const msg = discussion.messages.find(m => m.id === req.params.messageId);
  if (!msg) return res.status(404).json({ error: "Message non trouvé." });

  const { auteurId, contenu } = req.body;
  if (!auteurId || !contenu) {
    return res.status(400).json({ error: "Les champs 'auteurId' et 'contenu' sont requis." });
  }

  // Règle 2.4 : Chaque membre/participant peut commenter un message
  const perm = checkUserPermission(discussion, auteurId);
  if (!perm.allowed) {
    return res.status(perm.status).json({ error: perm.error });
  }

  const newComment = {
    id: db.generateId("comm"),
    auteurId,
    contenu: contenu.trim(),
    dateCreation: new Date().toISOString()
  };

  msg.commentaires.push(newComment);
  return res.status(201).json({
    message: "Commentaire ajouté avec succès.",
    newComment
  });
};

// Supprimer un commentaire (DELETE /api/discussions/:id/messages/:messageId/comments/:commentId)
exports.deleteComment = (req, res) => {
  const discussion = db.findDiscussionById(req.params.id);
  if (!discussion) return res.status(404).json({ error: "Fil non trouvé." });

  const msg = discussion.messages.find(m => m.id === req.params.messageId);
  if (!msg) return res.status(404).json({ error: "Message non trouvé." });

  const idx = msg.commentaires.findIndex(c => c.id === req.params.commentId);
  if (idx === -1) return res.status(404).json({ error: "Commentaire non trouvé." });

  const deletedComm = msg.commentaires.splice(idx, 1)[0];
  return res.status(200).json({
    message: "Commentaire supprimé.",
    deletedComm
  });
};
