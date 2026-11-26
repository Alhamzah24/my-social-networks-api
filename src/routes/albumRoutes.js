const express = require("express");
const router = express.Router();
const albumController = require("../controllers/albumController");

// CRUDS Albums photo (2.5)
router.post("/", albumController.createAlbum);
router.get("/", albumController.getAllAlbums);
router.get("/:id", albumController.getAlbumById);
router.put("/:id", albumController.updateAlbum);
router.delete("/:id", albumController.deleteAlbum);

// Photos dans l'album
router.post("/:id/photos", albumController.addPhoto);
router.get("/:id/photos/:photoId", albumController.getPhotoById);
router.delete("/:id/photos/:photoId", albumController.deletePhoto);

// Commentaires sur les photos
router.post("/:id/photos/:photoId/comments", albumController.addPhotoComment);
router.delete("/:id/photos/:photoId/comments/:commentId", albumController.deletePhotoComment);

module.exports = router;
