const NOTION_PAGES_URL = "https://api.notion.com/v1/pages";
const NOTION_VERSION = "2025-09-03";
const INITIAL_STATUS = "New";

const TRACK_OPTION_NAMES = {
  "Smart Glasses, AR and VR": "Smart Glasses AR and VR",
};

class StoreUnavailableError extends Error {}

function richText(value) {
  return { rich_text: value ? [{ type: "text", text: { content: value } }] : [] };
}

function toNotionProperties(registration) {
  return {
    Name: { title: [{ type: "text", text: { content: registration.name } }] },
    Email: { email: registration.email },
    "Organization or school": richText(registration.organization),
    Role: { select: { name: registration.role } },
    Team: { select: { name: registration.team } },
    "Team name and members": richText(registration.teamDetails),
    Tracks: {
      multi_select: registration.tracks.map((track) => ({ name: TRACK_OPTION_NAMES[track] || track })),
    },
    Skills: richText(registration.skills),
    "18 or older": { checkbox: registration.over18 },
    "Accepted terms": { checkbox: registration.acceptedTerms },
    "Wants job opportunities": { checkbox: registration.wantsJobs },
    Status: { status: { name: INITIAL_STATUS } },
  };
}

async function notionErrorReason(response) {
  try {
    const body = await response.json();
    return `${body.code}: ${body.message}`;
  } catch {
    return "no error details";
  }
}

function createNotionRegistrationStore({ token, dataSourceId, fetchImpl = fetch }) {
  if (!token || !dataSourceId) throw new StoreUnavailableError("Notion store is not configured.");

  return {
    async save(registration) {
      const response = await fetchImpl(NOTION_PAGES_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Notion-Version": NOTION_VERSION,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parent: { type: "data_source_id", data_source_id: dataSourceId },
          properties: toNotionProperties(registration),
        }),
      });
      if (!response.ok) {
        const reason = await notionErrorReason(response);
        throw new StoreUnavailableError(`Notion rejected the registration with status ${response.status}: ${reason}`);
      }
    },
  };
}

module.exports = { createNotionRegistrationStore, toNotionProperties, StoreUnavailableError };
