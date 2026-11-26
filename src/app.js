/**
 * Application principale Express
 * TP Développement d'un Web Service - Refonte des API Facebook
 */

const express = require("express");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");

// Import des routes
const userRoutes = require("./routes/userRoutes");
const eventRoutes = require("./routes/eventRoutes");
const groupRoutes = require("./routes/groupRoutes");
const discussionRoutes = require("./routes/discussionRoutes");
const albumRoutes = require("./routes/albumRoutes");
const pollRoutes = require("./routes/pollRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const shoppingRoutes = require("./routes/shoppingRoutes");
const carpoolRoutes = require("./routes/carpoolRoutes");
const statsRoutes = require("./routes/statsRoutes");

const { notFoundHandler, globalErrorHandler } = require("./middlewares/errorHandler");

const app = express();

// Middlewares globaux
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Exposition des fichiers statiques : Documentation web et Fichiers Postman
app.use("/docs", express.static(path.join(__dirname, "../docs")));
app.use("/postman", express.static(path.join(__dirname, "../postman")));

// Route racine avec redirection automatique vers /docs pour navigateur ou JSON pour API
app.get("/", (req, res) => {
  if (req.accepts("html") && !req.accepts("json")) {
    return res.redirect("/docs");
  }

  res.status(200).json({
    nom: "My Social Networks API",
    projet: "Refonte des API Facebook - TP Web Service",
    statut: "En ligne et opérationnel",
    version: "1.0.0",
    documentationWeb: "/docs",
    documentationPostman: "/postman/My_Social_Networks_API.postman_collection.json",
    environnementPostman: "/postman/My_Social_Networks_API.postman_environment.json",
    endpointsPrincipaux: {
      utilisateurs: "/api/users",
      evenements: "/api/events",
      groupes: "/api/groups",
      filsDeDiscussion: "/api/discussions",
      albumsPhoto: "/api/albums",
      sondages: "/api/polls",
      billetterie: "/api/tickets",
      shoppingList: "/api/shopping-items",
      covoiturage: "/api/carpools",
      statistiquesGlobales: "/api/stats/overview"
    }
  });
});

// Montage des services API
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/discussions", discussionRoutes);
app.use("/api/albums", albumRoutes);
app.use("/api/polls", pollRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/shopping-items", shoppingRoutes);
app.use("/api/carpools", carpoolRoutes);
app.use("/api/stats", statsRoutes);

// Gestion des erreurs
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
