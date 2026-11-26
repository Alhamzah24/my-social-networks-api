const express = require("express");
const router = express.Router();
const discussionController = require("../controllers/discussionController");

// CRUDS Fils de discussion (2.4)
router.post("/", discussionController.createDiscussion);
router.get("/", discussionController.getAllDiscussions);
router.get("/:id", discussionController.getDiscussionById);
router.put("/:id", discussionController.updateDiscussion);
router.delete("/:id", discussionController.deleteDiscussion);

// Messages dans le fil
router.post("/:id/messages", discussionController.addMessage);
router.get("/:id/messages/:messageId", discussionController.getMessageById);
router.put("/:id/messages/:messageId", discussionController.updateMessage);
router.delete("/:id/messages/:messageId", discussionController.deleteMessage);

// Commentaires sur un message
router.post("/:id/messages/:messageId/comments", discussionController.addComment);
router.delete("/:id/messages/:messageId/comments/:commentId", discussionController.deleteComment);

module.exports = router;
