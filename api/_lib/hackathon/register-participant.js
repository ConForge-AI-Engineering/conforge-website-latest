const { parseRegistration } = require("./registration");

function makeRegisterParticipant(store) {
  return async function registerParticipant(input) {
    const registration = parseRegistration(input);
    await store.save(registration);
  };
}

module.exports = { makeRegisterParticipant };
