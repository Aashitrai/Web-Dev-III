const EventEmitter = require("events");

const appEvents = new EventEmitter();

appEvents.on("user:registered", ({ username, email }) => {
  console.log(`[event] new user registered: ${username} (${email})`);
});

appEvents.on("note:created", ({ ownerId, title }) => {
  console.log(`[event] note created by ${ownerId}: ${title}`);
});

appEvents.on("chat:message", ({ username, room }) => {
  console.log(`[event] ${username} sent a message in ${room}`);
});

module.exports = appEvents;
