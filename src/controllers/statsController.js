/**
 * Contrôleur Statistiques & Données Spécifiques (0.1 du Rendu attendu)
 * "Définir des endpoints spécifiques pour la mise à disposition de certaine données."
 */

const db = require("../data/store");

exports.getPlatformOverview = (req, res) => {
  const totalUsers = db.users.length;
  const totalGroups = db.groups.length;
  const publicGroups = db.groups.filter(g => g.type === "public").length;
  const privateGroups = db.groups.filter(g => g.type === "prive").length;
  const secretGroups = db.groups.filter(g => g.type === "secret").length;

  const totalEvents = db.events.length;
  const publicEvents = db.events.filter(e => e.visibilite === "public").length;
  const privateEvents = db.events.filter(e => e.visibilite === "prive").length;

  const totalDiscussions = db.discussions.length;
  let totalMessages = 0;
  let totalDiscussionComments = 0;
  db.discussions.forEach(d => {
    totalMessages += d.messages.length;
    d.messages.forEach(m => {
      totalDiscussionComments += (m.commentaires || []).length;
    });
  });

  const totalAlbums = db.albums.length;
  let totalPhotos = 0;
  let totalPhotoComments = 0;
  db.albums.forEach(a => {
    totalPhotos += a.photos.length;
    a.photos.forEach(p => {
      totalPhotoComments += (p.commentaires || []).length;
    });
  });

  const totalPolls = db.polls.length;
  let totalVotes = 0;
  db.polls.forEach(p => {
    totalVotes += p.votes.length;
  });

  const totalTickets = db.tickets.length;
  let totalRevenue = 0;
  db.tickets.forEach(tk => {
    const tt = db.findTicketTypeById(tk.typeBilletId);
    if (tt) totalRevenue += tt.montant;
  });

  const totalShoppingItems = db.shoppingItems.length;
  const totalCarpools = db.carpools.length;
  let totalCarpoolSeats = 0;
  let totalCarpoolPassengers = 0;
  db.carpools.forEach(c => {
    totalCarpoolSeats += c.placesDisponibles;
    totalCarpoolPassengers += c.passagers.length;
  });

  return res.status(200).json({
    plateforme: "My Social Networks API - Refonte des API Facebook",
    horodatage: new Date().toISOString(),
    statistiques: {
      utilisateurs: {
        total: totalUsers
      },
      groupes: {
        total: totalGroups,
        publics: publicGroups,
        prives: privateGroups,
        secrets: secretGroups
      },
      evenements: {
        total: totalEvents,
        publics: publicEvents,
        prives: privateEvents
      },
      discussions: {
        totalFils: totalDiscussions,
        totalMessages,
        totalCommentaires: totalDiscussionComments
      },
      albumsPhoto: {
        totalAlbums,
        totalPhotos,
        totalCommentaires: totalPhotoComments
      },
      sondages: {
        totalSondages: totalPolls,
        totalVotesExprimes: totalVotes
      },
      billetterie: {
        totalBilletsVendus: totalTickets,
        chiffreAffairesTotal: `${totalRevenue.toFixed(2)} €`
      },
      shoppingList: {
        totalArticlesApportes: totalShoppingItems
      },
      covoiturage: {
        totalTrajets: totalCarpools,
        placesDisponiblesRestantes: totalCarpoolSeats,
        passagersTransportes: totalCarpoolPassengers
      }
    }
  });
};
