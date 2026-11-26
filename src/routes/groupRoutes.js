const express = require("express");
const router = express.Router();
const groupController = require("../controllers/groupController");

// CRUDS Groupes (1.2 et 2.3)
router.post("/", groupController.createGroup);
router.get("/", groupController.getAllGroups);
router.get("/:id", groupController.getGroupById);
router.put("/:id", groupController.updateGroup);
router.delete("/:id", groupController.deleteGroup);

// Gestion des membres et administrateurs
router.post("/:id/members", groupController.addMember);
router.delete("/:id/members/:userId", groupController.removeMember);
router.post("/:id/admins", groupController.addAdmin);

// Création d'un événement au sein du groupe avec invitation automatique de tous les membres
router.post("/:id/events", groupController.createEventInGroup);

// Endpoint spécifique : Dashboard du groupe
router.get("/:id/dashboard", groupController.getGroupDashboard);

module.exports = router;
