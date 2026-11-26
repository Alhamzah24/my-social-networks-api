const express = require("express");
const router = express.Router();
const ticketController = require("../controllers/ticketController");

// CRUDS Billetterie (2.7)

// Gestion des types de billets
router.get("/types/:id", ticketController.getTicketTypeById);
router.put("/types/:id", ticketController.updateTicketType);
router.delete("/types/:id", ticketController.deleteTicketType);

// Gestion des billets individuels
router.get("/:id", ticketController.getTicketById);
router.delete("/:id", ticketController.cancelTicket);

module.exports = router;
