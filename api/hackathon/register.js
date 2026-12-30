const { makeRegisterParticipant } = require("../_lib/hackathon/register-participant");
const { RegistrationError } = require("../_lib/hackathon/registration");
const { createNotionRegistrationStore } = require("../_lib/hackathon/notion-registration-store");

const HONEYPOT_FIELD = "hp_k7";

function looksAutomated(body) {
  return Boolean(body && typeof body === "object" && body[HONEYPOT_FIELD]);
}

function buildRegisterParticipant() {
  const store = createNotionRegistrationStore({
    token: process.env.NOTION_TOKEN,
    dataSourceId: process.env.NOTION_HACKATHON_DATA_SOURCE_ID,
  });
  return makeRegisterParticipant(store);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (looksAutomated(req.body)) {
    console.warn("hackathon registration dropped: hidden anti-bot field was filled");
    return res.status(201).json({ ok: true });
  }

  try {
    await buildRegisterParticipant()(req.body);
    return res.status(201).json({ ok: true });
  } catch (error) {
    if (error instanceof RegistrationError) return res.status(400).json({ error: error.message });
    console.error("hackathon registration failed:", error.message);
    return res.status(502).json({ error: "We could not save your registration." });
  }
};
