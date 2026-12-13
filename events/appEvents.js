const EventEmitter = require('events');

/**
 * Central application EventEmitter for decoupled event-driven logging & workflows.
 */
class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

// Listener: Triggered when a new user registers
appEvents.on('userRegistered', ({ id, username, email, role }) => {
  console.log(
    `[event:userRegistered] New account created -> ID: ${id}, Username: ${username}, Email: ${email}, Role: ${role}`
  );
});

// Listener: Triggered when a user logs in successfully
appEvents.on('userLoggedIn', ({ id, username, email, role }) => {
  console.log(
    `[event:userLoggedIn] User authenticated -> ID: ${id}, Username: ${username}, Email: ${email}, Role: ${role}`
  );
});

// Listener: Triggered when a user creates a personal note
appEvents.on('noteCreated', ({ noteId, title, ownerId }) => {
  console.log(
    `[event:noteCreated] Note created -> NoteID: ${noteId}, Title: "${title}", OwnerID: ${ownerId}`
  );
});

// Listener: Triggered when a real-time chat message is sent over Socket.IO
appEvents.on('chatMessageSent', ({ room, sender, message, timestamp }) => {
  console.log(
    `[event:chatMessageSent] [${timestamp}] [${room}] ${sender}: ${message}`
  );
});

module.exports = appEvents;
