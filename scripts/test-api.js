/**
 * Script de test automatisé des règles métier du TP
 * Exécute l'application Express en mémoire et teste chaque point du sujet.
 * Lancement : node scripts/test-api.js
 */

const http = require("http");
const app = require("../src/app");
const db = require("../src/data/store");

let server;
const PORT = 3999;
const BASE_URL = `http://localhost:${PORT}`;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        "Content-Type": "application/json"
      }
    };

    const req = http.request(options, res => {
      let data = "";
      res.on("data", chunk => (data += chunk));
      res.on("end", () => {
        let parsed = null;
        try {
          parsed = data ? JSON.parse(data) : null;
        } catch (e) {
          parsed = data;
        }
        resolve({ status: res.statusCode, body: parsed });
      });
    });

    req.on("error", reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log("====================================================================");
  console.log("   LANCEMENT DE LA SUITE DE TESTS - MY SOCIAL NETWORKS API (TP)    ");
  console.log("====================================================================\n");

  db.reset(); // Réinitialisation de la base

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [OK] ${message}`);
      passed++;
    } else {
      console.error(`  [ECHEC] ${message}`);
      failed++;
    }
  }

  try {
    // 0. Racine de l'API
    console.log("--- 0. Racine et État du Service ---");
    const rootRes = await request("GET", "/");
    assert(rootRes.status === 200, "GET / renvoie un statut 200");
    assert(rootRes.body.statut === "En ligne et opérationnel", "Le service est opérationnel");

    // 2.1 Utilisateurs (CRUDS & unicité email)
    console.log("\n--- 2.1 Utilisateurs (CRUDS & Unicité Email) ---");
    const userRes = await request("POST", "/api/users", {
      nom: "Bernard",
      prenom: "Julien",
      email: "julien.bernard@example.com",
      bio: "Développeur passionné"
    });
    assert(userRes.status === 201, "POST /api/users crée un utilisateur (201)");
    const createdUserId = userRes.body.user.id;

    // Test unicité email
    const duplicateEmailRes = await request("POST", "/api/users", {
      nom: "Bernard",
      prenom: "Autre",
      email: "julien.bernard@example.com"
    });
    assert(duplicateEmailRes.status === 409, "POST /api/users refuse un email en doublon (409 Conflict)");

    const getAllUsersRes = await request("GET", "/api/users");
    assert(getAllUsersRes.status === 200 && getAllUsersRes.body.total >= 6, "GET /api/users liste les utilisateurs");

    // 1.2 & 2.3 Groupes
    console.log("\n--- 1.2 & 2.3 Groupes (CRUDS & Invitation Automatique) ---");
    const groupRes = await request("POST", "/api/groups", {
      nom: "Club DevOps & Cloud Paris",
      type: "public",
      createurId: createdUserId,
      autoriserMembresPublier: true,
      autoriserMembresCreerEvenements: true
    });
    assert(groupRes.status === 201, "POST /api/groups crée un groupe (201)");
    const createdGroupId = groupRes.body.group.id;

    // Ajouter un membre
    const addMemRes = await request("POST", `/api/groups/${createdGroupId}/members`, { userId: "user-2" });
    assert(addMemRes.status === 200, "POST /api/groups/:id/members ajoute un membre");

    // Création d'événement dans le groupe avec invitation auto
    const groupEventRes = await request("POST", `/api/groups/${createdGroupId}/events`, {
      nom: "Workshop Docker au sein du groupe",
      dateDebut: "2026-12-22T10:00:00.000Z",
      dateFin: "2026-12-22T12:00:00.000Z",
      lieu: "Salle B204",
      organisateurId: createdUserId
    });
    assert(groupEventRes.status === 201, "POST /api/groups/:id/events crée un événement");
    assert(groupEventRes.body.event.participants.includes("user-2"), "Les membres du groupe sont invités automatiquement");

    // 1.1 & 2.2 Événements
    console.log("\n--- 1.1 & 2.2 Événements (Configuration en 3 étapes & CRUDS) ---");
    const eventRes = await request("POST", "/api/events", {
      nom: "Conférence Cybersécurité 2026",
      description: "Une journée d'échanges sur la sécurité des API REST.",
      dateDebut: "2026-12-28T09:00:00.000Z",
      dateFin: "2026-12-28T17:00:00.000Z",
      lieu: "Amphithéâtre Turing",
      visibilite: "public",
      organisateurs: [createdUserId],
      billetterieActivee: true,
      shoppingListActivee: true,
      covoiturageActive: true
    });
    assert(eventRes.status === 201, "POST /api/events crée un événement (201)");
    const createdEventId = eventRes.body.event.id;

    // Test cohérence des dates
    const badDateRes = await request("POST", "/api/events", {
      nom: "Événement Erreur Date",
      dateDebut: "2026-12-30T10:00:00.000Z",
      dateFin: "2026-12-30T08:00:00.000Z",
      lieu: "Paris",
      organisateurs: [createdUserId]
    });
    assert(badDateRes.status === 400, "POST /api/events refuse dateDebut >= dateFin (400)");

    // 2.4 Fils de discussion
    console.log("\n--- 2.4 Fils de Discussion (Règle Groupe OU Événement mais pas les deux) ---");
    // Test règle stricte : les deux spécifiés
    const badDiscRes1 = await request("POST", "/api/discussions", {
      titre: "Fil Invalide",
      groupeId: createdGroupId,
      evenementId: createdEventId
    });
    assert(badDiscRes1.status === 400, "POST /api/discussions refuse groupeId ET evenementId (400)");

    // Test règle stricte : aucun spécifié
    const badDiscRes2 = await request("POST", "/api/discussions", {
      titre: "Fil Sans Lien"
    });
    assert(badDiscRes2.status === 400, "POST /api/discussions refuse l'absence de lien (400)");

    // Fil valide pour l'événement
    const discRes = await request("POST", "/api/discussions", {
      titre: "Questions sur la conférence",
      evenementId: createdEventId
    });
    assert(discRes.status === 201, "POST /api/discussions crée un fil pour l'événement (201)");
    const createdDiscId = discRes.body.discussion.id;

    // Message posté par l'organisateur
    const msgRes = await request("POST", `/api/discussions/${createdDiscId}/messages`, {
      auteurId: createdUserId,
      contenu: "Bienvenue à tous les participants !"
    });
    assert(msgRes.status === 201, "POST /api/discussions/:id/messages publie un message (201)");
    const createdMsgId = msgRes.body.newMessage.id;

    // 2.5 Albums photo
    console.log("\n--- 2.5 Albums Photo (Réservé aux participants) ---");
    const albumRes = await request("POST", "/api/albums", {
      titre: "Photos de la conférence",
      evenementId: createdEventId
    });
    assert(albumRes.status === 201, "POST /api/albums crée un album lié à l'événement (201)");
    const createdAlbumId = albumRes.body.album.id;

    // Photo postée par un participant/organisateur
    const photoRes = await request("POST", `/api/albums/${createdAlbumId}/photos`, {
      auteurId: createdUserId,
      url: "https://example.com/photo.jpg",
      legende: "Présentation de la keynote"
    });
    assert(photoRes.status === 201, "POST /api/albums/:id/photos ajoute une photo (201)");

    // 2.6 Sondages
    console.log("\n--- 2.6 Sondages (Créé par organisateur, 1 choix par question) ---");
    const pollRes = await request("POST", "/api/polls", {
      evenementId: createdEventId,
      organisateurId: createdUserId,
      titre: "Choix du sujet d'atelier",
      questions: [
        {
          id: "q-test-1",
          texte: "Quel atelier préférez-vous ?",
          options: ["Sécurité JWT & OAuth2", "Audit de code & Pentest", "DevSecOps"]
        }
      ]
    });
    assert(pollRes.status === 201, "POST /api/polls crée un sondage par l'organisateur (201)");
    const createdPollId = pollRes.body.poll.id;
    const questionId = pollRes.body.poll.questions[0].id;
    const optionId = pollRes.body.poll.questions[0].options[0].id;

    // Vote du participant
    const voteRes = await request("POST", `/api/polls/${createdPollId}/vote`, {
      participantId: createdUserId,
      reponses: [{ questionId, optionId }]
    });
    assert(voteRes.status === 200, "POST /api/polls/:id/vote enregistre le vote (200)");

    // 2.7 Billetterie
    console.log("\n--- 2.7 Billetterie (Stock limité & 1 billet max par personne extérieure) ---");
    // Créer un type de billet avec stock = 1
    const ticketTypeRes = await request("POST", `/api/events/${createdEventId}/ticket-types`, {
      organisateurId: createdUserId,
      nom: "Pass VIP Exclusif",
      montant: 50.0,
      quantiteLimite: 1
    });
    assert(ticketTypeRes.status === 201, "POST /api/events/:id/ticket-types crée le type de billet");
    const ticketTypeId = ticketTypeRes.body.ticketType.id;

    // 1er achat par une personne extérieure
    const buyRes1 = await request("POST", `/api/events/${createdEventId}/tickets/buy`, {
      typeBilletId: ticketTypeId,
      nom: "Valentin",
      prenom: "Hugo",
      adresseComplete: "5 Avenue Victor Hugo, 75016 Paris"
    });
    assert(buyRes1.status === 201, "1er achat de billet réussi pour personne extérieure (201)");

    // Règle 2.7 : La même personne extérieure tente d'acheter un 2ème billet
    const buyResDuplicate = await request("POST", `/api/events/${createdEventId}/tickets/buy`, {
      typeBilletId: ticketTypeId,
      nom: "Valentin",
      prenom: "Hugo",
      adresseComplete: "5 Avenue Victor Hugo, 75016 Paris"
    });
    assert(buyResDuplicate.status === 400, "Refus du 2ème billet pour la même personne extérieure (400)");

    // Tentative d'achat alors que le stock est épuisé (limite = 1)
    const buyResExhausted = await request("POST", `/api/events/${createdEventId}/tickets/buy`, {
      typeBilletId: ticketTypeId,
      nom: "Autre",
      prenom: "Personne",
      adresseComplete: "Autre adresse"
    });
    assert(buyResExhausted.status === 400, "Refus d'achat quand la quantité limitée est épuisée (400)");

    // 2.8 Shopping list
    console.log("\n--- 2.8 Shopping List (Chaque chose apportée unique par événement) ---");
    const shopRes1 = await request("POST", `/api/events/${createdEventId}/shopping-items`, {
      userId: createdUserId,
      nom: "Croissants et viennoiseries",
      quantite: "30 pièces",
      heureArrivee: "08h15"
    });
    assert(shopRes1.status === 201, "POST shopping item réussi (201)");

    // Tentative d'apporter le même article (doublon)
    const shopResDuplicate = await request("POST", `/api/events/${createdEventId}/shopping-items`, {
      userId: "user-2",
      nom: "Croissants et viennoiseries",
      quantite: "10 pièces",
      heureArrivee: "08h45"
    });
    assert(shopResDuplicate.status === 400, "Refus d'un article en doublon dans la shopping list (400)");

    // 3 Covoiturage (Bonus)
    console.log("\n--- 3 Covoiturage (CRUDS Bonus & Réservation) ---");
    const carpoolRes = await request("POST", `/api/events/${createdEventId}/carpools`, {
      conducteurId: createdUserId,
      lieuDepart: "Porte de Versailles",
      heureDepart: "08h00",
      prixPropose: 4.5,
      placesDisponibles: 3,
      tempsMaxEcart: "20 minutes (trajet 35 min, max 55 min)"
    });
    assert(carpoolRes.status === 201, "POST covoiturage proposé avec succès (201)");
    const carpoolId = carpoolRes.body.carpool.id;

    // Réservation d'une place
    const bookRes = await request("POST", `/api/carpools/${carpoolId}/book`, {
      passengerId: "user-2"
    });
    assert(bookRes.status === 200, "Réservation d'une place de covoiturage réussie");
    assert(bookRes.body.placesRestantes === 2, "Décrémentation correcte des places disponibles (2 restantes)");

    // 0.1 Endpoints spécifiques
    console.log("\n--- 0.1 Endpoints Spécifiques (Summary & Stats Overview) ---");
    const summaryRes = await request("GET", `/api/events/${createdEventId}/summary`);
    assert(summaryRes.status === 200, "GET /api/events/:id/summary renvoie le récapitulatif consolidé");

    const statsRes = await request("GET", "/api/stats/overview");
    assert(statsRes.status === 200, "GET /api/stats/overview renvoie les statistiques de la plateforme");

    console.log("\n====================================================================");
    console.log(`   RÉSULTATS DES TESTS : ${passed} passés, ${failed} échoués        `);
    console.log("====================================================================");
  } catch (err) {
    console.error("Erreur critique durant les tests :", err);
    failed++;
  } finally {
    server.close();
  }
}

server = app.listen(PORT, async () => {
  await runTests();
});
