const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// CRUDS Utilisateurs (2.1)
router.post("/", userController.createUser);
router.get("/", userController.getAllUsers);
router.get("/:id", userController.getUserById);
router.put("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);

// Endpoints spécifiques
router.get("/:id/events", userController.getUserEvents);
router.get("/:id/groups", userController.getUserGroups);

module.exports = router;
