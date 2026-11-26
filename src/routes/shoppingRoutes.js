const express = require("express");
const router = express.Router();
const shoppingController = require("../controllers/shoppingController");

// CRUDS Shopping List (2.8)
router.get("/:id", shoppingController.getShoppingItemById);
router.put("/:id", shoppingController.updateShoppingItem);
router.delete("/:id", shoppingController.deleteShoppingItem);

module.exports = router;
