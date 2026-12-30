const { makeRegisterParticipant } = require("../_lib/hackathon/register-participant");
const { RegistrationError } = require("../_lib/hackathon/registration");
const { createNotionRegistrationStore } = require("../_lib/hackathon/notion-registration-store");

const HONEYPOT_FIELD = "hp_k7";
// conforge.si is a static site with its own copy of the hackathon page; it posts here from another origin.
const ALLOWED_ORIGIN = "https://conforge.si";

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

function allowCrossOrigin(req, res) {
  res.setHeader("Vary", "Origin");
  if (req.headers.origin !== ALLOWED_ORIGIN) return;
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async function handler(req, res) {
  allowCrossOrigin(req, res);
  // Browsers send this preflight before a cross-origin JSON POST.
  if (req.method === "OPTIONS") return res.status(204).end();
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
