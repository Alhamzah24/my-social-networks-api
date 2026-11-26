const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController");
const ticketController = require("../controllers/ticketController");
const shoppingController = require("../controllers/shoppingController");
const carpoolController = require("../controllers/carpoolController");

// CRUDS Événements (1.1 et 2.2)
router.post("/", eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.put("/:id", eventController.updateEvent);
router.delete("/:id", eventController.deleteEvent);

// Gestion des participants et organisateurs
router.post("/:id/participants", eventController.addParticipant);
router.delete("/:id/participants/:userId", eventController.removeParticipant);
router.post("/:id/organisateurs", eventController.addOrganizer);

// Endpoint spécifique (0.1 du Rendu) : Récapitulatif global
router.get("/:id/summary", eventController.getEventSummary);

// --- Sous-services liés à l'événement ---

// 2.7 Billetterie
router.post("/:eventId/ticket-types", ticketController.createTicketType);
router.get("/:eventId/ticket-types", ticketController.getTicketTypesByEvent);
router.post("/:eventId/tickets/buy", ticketController.buyTicket);
router.get("/:eventId/tickets", ticketController.getTicketsByEvent);

// 2.8 Shopping List
router.post("/:eventId/shopping-items", shoppingController.addShoppingItem);
router.get("/:eventId/shopping-items", shoppingController.getShoppingItemsByEvent);

// 3 Covoiturage (Bonus)
router.post("/:eventId/carpools", carpoolController.createCarpool);
router.get("/:eventId/carpools", carpoolController.getCarpoolsByEvent);

module.exports = router;
