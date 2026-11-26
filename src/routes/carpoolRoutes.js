const express = require("express");
const router = express.Router();
const carpoolController = require("../controllers/carpoolController");

// CRUDS Covoiturage (3 - Bonus)
router.get("/:id", carpoolController.getCarpoolById);
router.put("/:id", carpoolController.updateCarpool);
router.delete("/:id", carpoolController.deleteCarpool);

// Réservation et annulation de places
router.post("/:id/book", carpoolController.bookCarpool);
router.delete("/:id/passengers/:userId", carpoolController.cancelBooking);

module.exports = router;
