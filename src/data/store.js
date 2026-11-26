/**
 * Magasin de données en mémoire (In-Memory Store)
 * Initialisé avec les données de test du seed.js
 * Offre des méthodes simples pour effectuer les opérations CRUD.
 */

const {
  initialUsers,
  initialGroups,
  initialEvents,
  initialDiscussions,
  initialAlbums,
  initialPolls,
  initialTicketTypes,
  initialTickets,
  initialShoppingItems,
  initialCarpools
} = require("./seed");

class DataStore {
  constructor() {
    this.reset();
  }

  reset() {
    this.users = JSON.parse(JSON.stringify(initialUsers));
    this.groups = JSON.parse(JSON.stringify(initialGroups));
    this.events = JSON.parse(JSON.stringify(initialEvents));
    this.discussions = JSON.parse(JSON.stringify(initialDiscussions));
    this.albums = JSON.parse(JSON.stringify(initialAlbums));
    this.polls = JSON.parse(JSON.stringify(initialPolls));
    this.ticketTypes = JSON.parse(JSON.stringify(initialTicketTypes));
    this.tickets = JSON.parse(JSON.stringify(initialTickets));
    this.shoppingItems = JSON.parse(JSON.stringify(initialShoppingItems));
    this.carpools = JSON.parse(JSON.stringify(initialCarpools));
  }

  // Utilitaires de génération d'ID
  generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`;
  }

  // USERS
  findUserById(id) {
    return this.users.find(u => u.id === id);
  }

  findUserByEmail(email) {
    if (!email) return null;
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  // GROUPS
  findGroupById(id) {
    return this.groups.find(g => g.id === id);
  }

  // EVENTS
  findEventById(id) {
    return this.events.find(e => e.id === id);
  }

  // DISCUSSIONS
  findDiscussionById(id) {
    return this.discussions.find(d => d.id === id);
  }

  // ALBUMS
  findAlbumById(id) {
    return this.albums.find(a => a.id === id);
  }

  // POLLS
  findPollById(id) {
    return this.polls.find(p => p.id === id);
  }

  // TICKET TYPES
  findTicketTypeById(id) {
    return this.ticketTypes.find(t => t.id === id);
  }

  // TICKETS
  findTicketById(id) {
    return this.tickets.find(t => t.id === id);
  }

  // SHOPPING
  findShoppingItemById(id) {
    return this.shoppingItems.find(s => s.id === id);
  }

  // CARPOOLS
  findCarpoolById(id) {
    return this.carpools.find(c => c.id === id);
  }
}

const db = new DataStore();
module.exports = db;
