/**
 * Middlewares de gestion des erreurs et routes non trouvées (404)
 */

exports.notFoundHandler = (req, res, next) => {
  res.status(404).json({
    error: "Ressource non trouvée.",
    path: req.originalUrl,
    method: req.method
  });
};

exports.globalErrorHandler = (err, req, res, next) => {
  console.error("Erreur serveur :", err);
  res.status(err.status || 500).json({
    error: err.message || "Une erreur interne du serveur est survenue."
  });
};
