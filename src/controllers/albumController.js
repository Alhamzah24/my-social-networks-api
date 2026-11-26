/**
 * Contrôleur Albums Photo (2.5 du Cahier des Charges)
 * Règle : Associé à 1 événement. Photos et commentaires réservés aux participants.
 */

const db = require("../data/store");

// Helper : Vérifier si l'utilisateur est participant ou organisateur de l'événement associé
function isUserParticipantOrOrganizer(event, userId) {
  if (!event || !userId) return false;
  return event.participants.includes(userId) || event.organisateurs.includes(userId);
}

// Créer un album photo (POST /api/albums)
exports.createAlbum = (req, res) => {
  const { titre, description, evenementId } = req.body;

  if (!titre || !evenementId) {
    return res.status(400).json({ error: "Les champs 'titre' et 'evenementId' sont obligatoires." });
  }

  const event = db.findEventById(evenementId);
  if (!event) {
    return res.status(404).json({ error: "L'événement spécifié n'existe pas." });
  }

  const newAlbum = {
    id: db.generateId("album"),
    evenementId,
    titre: titre.trim(),
    description: description || "",
    photos: [],
    createdAt: new Date().toISOString()
  };

  db.albums.push(newAlbum);
  return res.status(201).json({
    message: "Album photo créé avec succès pour l'événement.",
    album: newAlbum
  });
};

// Récupérer tous les albums (GET /api/albums)
exports.getAllAlbums = (req, res) => {
  const { evenementId } = req.query;
  let results = [...db.albums];

  if (evenementId) {
    results = results.filter(a => a.evenementId === evenementId);
  }

  return res.status(200).json({
    total: results.length,
    albums: results
  });
};

// Récupérer un album par son ID (GET /api/albums/:id)
exports.getAlbumById = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) {
    return res.status(404).json({ error: "Album photo non trouvé." });
  }
  return res.status(200).json(album);
};

// Mettre à jour un album (PUT /api/albums/:id)
exports.updateAlbum = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) {
    return res.status(404).json({ error: "Album photo non trouvé." });
  }

  const { titre, description } = req.body;
  if (titre !== undefined) album.titre = titre.trim();
  if (description !== undefined) album.description = description;

  return res.status(200).json({
    message: "Album mis à jour avec succès.",
    album
  });
};

// Supprimer un album (DELETE /api/albums/:id)
exports.deleteAlbum = (req, res) => {
  const index = db.albums.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Album photo non trouvé." });
  }

  const deleted = db.albums.splice(index, 1)[0];
  return res.status(200).json({
    message: "Album supprimé avec succès.",
    album: deleted
  });
};

// Ajouter une photo à l'album (POST /api/albums/:id/photos)
exports.addPhoto = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) {
    return res.status(404).json({ error: "Album non trouvé." });
  }

  const event = db.findEventById(album.evenementId);
  if (!event) {
    return res.status(404).json({ error: "Événement associé introuvable." });
  }

  const { auteurId, url, legende } = req.body;
  if (!auteurId || !url) {
    return res.status(400).json({ error: "Les champs 'auteurId' et 'url' sont requis." });
  }

  // Règle 2.5 : La photo doit être postée par un participant de l'événement
  if (!isUserParticipantOrOrganizer(event, auteurId)) {
    return res.status(403).json({
      error: "Seuls les participants ou organisateurs de l'événement peuvent poster des photos dans cet album."
    });
  }

  const newPhoto = {
    id: db.generateId("photo"),
    auteurId,
    url,
    legende: legende || "",
    commentaires: [],
    dateAjout: new Date().toISOString()
  };

  album.photos.push(newPhoto);
  return res.status(201).json({
    message: "Photo ajoutée à l'album avec succès.",
    photo: newPhoto
  });
};

// Récupérer une photo spécifique (GET /api/albums/:id/photos/:photoId)
exports.getPhotoById = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) return res.status(404).json({ error: "Album non trouvé." });

  const photo = album.photos.find(p => p.id === req.params.photoId);
  if (!photo) return res.status(404).json({ error: "Photo non trouvée." });

  return res.status(200).json(photo);
};

// Supprimer une photo (DELETE /api/albums/:id/photos/:photoId)
exports.deletePhoto = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) return res.status(404).json({ error: "Album non trouvé." });

  const idx = album.photos.findIndex(p => p.id === req.params.photoId);
  if (idx === -1) return res.status(404).json({ error: "Photo non trouvée." });

  const deletedPhoto = album.photos.splice(idx, 1)[0];
  return res.status(200).json({
    message: "Photo supprimée avec succès.",
    deletedPhoto
  });
};

// Commenter une photo (POST /api/albums/:id/photos/:photoId/comments)
exports.addPhotoComment = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) return res.status(404).json({ error: "Album non trouvé." });

  const event = db.findEventById(album.evenementId);
  if (!event) return res.status(404).json({ error: "Événement associé non trouvé." });

  const photo = album.photos.find(p => p.id === req.params.photoId);
  if (!photo) return res.status(404).json({ error: "Photo non trouvée." });

  const { auteurId, contenu } = req.body;
  if (!auteurId || !contenu) {
    return res.status(400).json({ error: "Les champs 'auteurId' et 'contenu' sont requis." });
  }

  // Règle 2.5 : Ces photos peuvent être commentées par 0 ou plusieurs participants de l'événement
  if (!isUserParticipantOrOrganizer(event, auteurId)) {
    return res.status(403).json({
      error: "Seuls les participants ou organisateurs de l'événement peuvent commenter les photos."
    });
  }

  const newComment = {
    id: db.generateId("comm-p"),
    auteurId,
    contenu: contenu.trim(),
    dateCreation: new Date().toISOString()
  };

  photo.commentaires.push(newComment);
  return res.status(201).json({
    message: "Commentaire ajouté à la photo avec succès.",
    newComment
  });
};

// Supprimer un commentaire de photo (DELETE /api/albums/:id/photos/:photoId/comments/:commentId)
exports.deletePhotoComment = (req, res) => {
  const album = db.findAlbumById(req.params.id);
  if (!album) return res.status(404).json({ error: "Album non trouvé." });

  const photo = album.photos.find(p => p.id === req.params.photoId);
  if (!photo) return res.status(404).json({ error: "Photo non trouvée." });

  const idx = photo.commentaires.findIndex(c => c.id === req.params.commentId);
  if (idx === -1) return res.status(404).json({ error: "Commentaire non trouvé." });

  const deletedComment = photo.commentaires.splice(idx, 1)[0];
  return res.status(200).json({
    message: "Commentaire supprimé.",
    deletedComment
  });
};
