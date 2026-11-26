const express = require("express");
const router = express.Router();
const statsController = require("../controllers/statsController");

// Endpoint spécifique plateforme (0.1 du Rendu)
router.get("/overview", statsController.getPlatformOverview);

module.exports = router;
