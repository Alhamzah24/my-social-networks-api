/**
 * Point d'entrée du serveur HTTP
 */

const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  My Social Networks API démarrée avec succès !`);
  console.log(`  Serveur accessible sur : http://localhost:${PORT}`);
  console.log(`  Statistiques : http://localhost:${PORT}/api/stats/overview`);
  console.log(`=======================================================`);
});
