const express = require("express");
const router = express.Router();
const pollController = require("../controllers/pollController");

// CRUDS Sondages (2.6)
router.post("/", pollController.createPoll);
router.get("/", pollController.getAllPolls);
router.get("/:id", pollController.getPollById);
router.put("/:id", pollController.updatePoll);
router.delete("/:id", pollController.deletePoll);

// Vote et résultats
router.post("/:id/vote", pollController.votePoll);
router.get("/:id/results", pollController.getPollResults);

module.exports = router;
