const ROLES = [
  "Student",
  "Developer or data scientist",
  "Technology expert",
  "Construction professional",
  "Other",
];

const TEAM_CHOICES = ["I have a team", "Match me with a team"];

const TRACKS = [
  "Eyes on Site",
  "Machines That Talk",
  "Drawings to Intelligence",
  "Project Agents",
  "Digital Twins",
  "BIM Intelligence",
  "Procurement and Supply Chain",
  "Smart Glasses, AR and VR",
  "Open Challenge",
];

const SHORT_TEXT_LIMIT = 200;
const LONG_TEXT_LIMIT = 2000;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

class RegistrationError extends Error {}

function text(value, limit) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new RegistrationError("Text fields must be strings.");
  const trimmed = value.trim();
  if (trimmed.length > limit) throw new RegistrationError(`A field is longer than ${limit} characters.`);
  return trimmed;
}

function oneOf(value, allowed, label) {
  if (!allowed.includes(value)) throw new RegistrationError(`Choose a valid ${label}.`);
  return value;
}

function tracksFrom(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new RegistrationError("Tracks must be a list.");
  return [...new Set(value.map((track) => oneOf(track, TRACKS, "track")))];
}

function parseRegistration(input) {
  if (!input || typeof input !== "object") throw new RegistrationError("Send the registration as JSON.");

  const name = text(input.name, SHORT_TEXT_LIMIT);
  if (!name) throw new RegistrationError("Enter your full name.");

  const email = text(input.email, SHORT_TEXT_LIMIT);
  if (!EMAIL_PATTERN.test(email)) throw new RegistrationError("Enter a valid email address.");

  if (input.over18 !== true || input.acceptedTerms !== true) {
    throw new RegistrationError("Confirm you are 18 or older and accept the terms.");
  }

  const team = oneOf(input.team, TEAM_CHOICES, "team option");

  return {
    name,
    email,
    organization: text(input.organization, SHORT_TEXT_LIMIT),
    role: oneOf(input.role, ROLES, "role"),
    team,
    teamDetails: team === "I have a team" ? text(input.teamDetails, LONG_TEXT_LIMIT) : "",
    tracks: tracksFrom(input.tracks),
    skills: text(input.skills, LONG_TEXT_LIMIT),
    over18: true,
    acceptedTerms: true,
    wantsJobs: input.jobs === true,
  };
}

module.exports = { parseRegistration, RegistrationError };
