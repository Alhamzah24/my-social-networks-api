/**
 * Contrôleur Sondages (2.6 du Cahier des Charges)
 * Règles :
 * - Créé obligatoirement par un organisateur de l'événement.
 * - 1 ou plusieurs questions, plusieurs options par question, 1 seul choix possible par question.
 * - Vote réservé aux participants de l'événement.
 */

const db = require("../data/store");

// Créer un sondage (POST /api/polls)
exports.createPoll = (req, res) => {
  const { evenementId, organisateurId, titre, questions } = req.body;

  if (!evenementId || !organisateurId || !titre || !questions) {
    return res.status(400).json({
      error: "Les champs 'evenementId', 'organisateurId', 'titre' et 'questions' sont requis."
    });
  }

  const event = db.findEventById(evenementId);
  if (!event) {
    return res.status(404).json({ error: "Événement non trouvé." });
  }

  // Règle 2.6 : Créé par un organisateur de l'événement
  if (!event.organisateurs.includes(organisateurId)) {
    return res.status(403).json({
      error: "Seul un organisateur de cet événement est autorisé à créer un sondage."
    });
  }

  // Règle 2.6 : Un sondage comporte 1 ou plusieurs questions
  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({
      error: "Le sondage doit comporter au moins une question."
    });
  }

  // Structurer et valider chaque question et ses options
  const formattedQuestions = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.texte || !Array.isArray(q.options) || q.options.length < 2) {
      return res.status(400).json({
        error: `Chaque question doit avoir un 'texte' et au moins 2 'options' (erreur sur la question ${i + 1}).`
      });
    }

    const qId = q.id || `q-${i + 1}-${Date.now().toString(36)}`;
    const formattedOptions = q.options.map((opt, optIdx) => {
      if (typeof opt === "string") {
        return { id: `opt-${i + 1}-${optIdx + 1}`, texte: opt };
      }
      return {
        id: opt.id || `opt-${i + 1}-${optIdx + 1}`,
        texte: opt.texte || opt.label || ""
      };
    });

    formattedQuestions.push({
      id: qId,
      texte: q.texte.trim(),
      options: formattedOptions
    });
  }

  const newPoll = {
    id: db.generateId("poll"),
    evenementId,
    organisateurId,
    titre: titre.trim(),
    questions: formattedQuestions,
    votes: [],
    createdAt: new Date().toISOString()
  };

  db.polls.push(newPoll);
  return res.status(201).json({
    message: "Sondage créé avec succès pour l'événement.",
    poll: newPoll
  });
};

// Récupérer tous les sondages (GET /api/polls)
exports.getAllPolls = (req, res) => {
  const { evenementId } = req.query;
  let results = [...db.polls];

  if (evenementId) {
    results = results.filter(p => p.evenementId === evenementId);
  }

  return res.status(200).json({
    total: results.length,
    polls: results
  });
};

// Récupérer un sondage par son ID (GET /api/polls/:id)
exports.getPollById = (req, res) => {
  const poll = db.findPollById(req.params.id);
  if (!poll) {
    return res.status(404).json({ error: "Sondage non trouvé." });
  }

  return res.status(200).json(poll);
};

// Mettre à jour un sondage (PUT /api/polls/:id)
exports.updatePoll = (req, res) => {
  const poll = db.findPollById(req.params.id);
  if (!poll) {
    return res.status(404).json({ error: "Sondage non trouvé." });
  }

  const { titre } = req.body;
  if (titre !== undefined) poll.titre = titre.trim();

  return res.status(200).json({
    message: "Sondage mis à jour avec succès.",
    poll
  });
};

// Supprimer un sondage (DELETE /api/polls/:id)
exports.deletePoll = (req, res) => {
  const index = db.polls.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Sondage non trouvé." });
  }

  const deleted = db.polls.splice(index, 1)[0];
  return res.status(200).json({
    message: "Sondage supprimé avec succès.",
    poll: deleted
  });
};

// Voter à un sondage (POST /api/polls/:id/vote)
exports.votePoll = (req, res) => {
  const poll = db.findPollById(req.params.id);
  if (!poll) {
    return res.status(404).json({ error: "Sondage non trouvé." });
  }

  const event = db.findEventById(poll.evenementId);
  if (!event) {
    return res.status(404).json({ error: "Événement associé non trouvé." });
  }

  const { participantId, reponses } = req.body;
  if (!participantId || !reponses || !Array.isArray(reponses)) {
    return res.status(400).json({
      error: "Les champs 'participantId' et 'reponses' (tableau) sont requis."
    });
  }

  // Règle 2.6 : Chaque participant de l'événement peut répondre aux différents sondages
  const isParticipant = event.participants.includes(participantId) || event.organisateurs.includes(participantId);
  if (!isParticipant) {
    return res.status(403).json({
      error: "Seuls les participants ou organisateurs de l'événement peuvent voter."
    });
  }

  // Règle 2.6 : "Pour chaque question, il existe plusieurs réponses possibles mais uniquement 1 peut être choisie"
  const formattedReponses = [];
  for (const rep of reponses) {
    const question = poll.questions.find(q => q.id === rep.questionId);
    if (!question) {
      return res.status(400).json({ error: `Question ID '${rep.questionId}' introuvable dans ce sondage.` });
    }

    const option = question.options.find(o => o.id === rep.optionId);
    if (!option) {
      return res.status(400).json({ error: `Option ID '${rep.optionId}' invalide pour la question '${question.texte}'.` });
    }

    // Vérifier qu'on n'a pas plusieurs options pour la même question
    const alreadyAnswered = formattedReponses.some(r => r.questionId === rep.questionId);
    if (alreadyAnswered) {
      return res.status(400).json({
        error: `Une seule réponse possible par question (conflit sur question '${question.id}').`
      });
    }

    formattedReponses.push({
      questionId: rep.questionId,
      optionId: rep.optionId
    });
  }

  // Enregistrer ou mettre à jour le vote du participant
  const existingVoteIdx = poll.votes.findIndex(v => v.participantId === participantId);
  const voteRecord = {
    participantId,
    reponses: formattedReponses,
    dateVote: new Date().toISOString()
  };

  if (existingVoteIdx !== -1) {
    poll.votes[existingVoteIdx] = voteRecord;
  } else {
    poll.votes.push(voteRecord);
  }

  return res.status(200).json({
    message: "Vote enregistré avec succès.",
    vote: voteRecord
  });
};

// Endpoint spécifique : Résultats détaillés du sondage avec pourcentages
exports.getPollResults = (req, res) => {
  const poll = db.findPollById(req.params.id);
  if (!poll) {
    return res.status(404).json({ error: "Sondage non trouvé." });
  }

  const totalVotes = poll.votes.length;

  const resultsByQuestion = poll.questions.map(q => {
    const optionsCounts = q.options.map(opt => {
      const count = poll.votes.filter(v =>
        v.reponses.some(r => r.questionId === q.id && r.optionId === opt.id)
      ).length;

      const percentage = totalVotes > 0 ? Number(((count / totalVotes) * 100).toFixed(1)) : 0;

      return {
        optionId: opt.id,
        texte: opt.texte,
        totalVotes: count,
        pourcentage: `${percentage}%`
      };
    });

    return {
      questionId: q.id,
      texte: q.texte,
      options: optionsCounts
    };
  });

  return res.status(200).json({
    sondageId: poll.id,
    titre: poll.titre,
    totalVotants: totalVotes,
    resultats: resultsByQuestion
  });
};
