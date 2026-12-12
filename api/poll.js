import { StatusError } from "itty-router";
import { PollType, SoftwareType } from "./const";
import { boostsFromMastodon, favouritesFromMastodon } from "./sources/mastodon";
import { reactionsFromMisskey, renotesFromMisskey } from "./sources/misskey";
import { parsePostURL, resolveSoftware, shuffle, unique } from "./utils";

const SOURCES = {
  [SoftwareType.MASTODON]: {
    [PollType.ONLY_RENOTE]: [boostsFromMastodon],
    [PollType.ONLY_REACTION]: [favouritesFromMastodon],
    [PollType.BOTH]: [boostsFromMastodon, favouritesFromMastodon],
  },
  [SoftwareType.MISSKEY]: {
    [PollType.ONLY_RENOTE]: [renotesFromMisskey],
    [PollType.ONLY_REACTION]: [reactionsFromMisskey],
    [PollType.BOTH]: [renotesFromMisskey, reactionsFromMisskey],
  },
};

export const doPoll = async (req) => {
  if (!req.headers.get("Content-Type")?.includes("application/json")) {
    throw new StatusError(415, "Content-Type must be application/json");
  }

  let body;
  try {
    body = await req.json();
  } catch {
    throw new StatusError(400, "request body is not valid JSON");
  }

  const { url, max_number = 1, poll_type = PollType.ONLY_RENOTE, exclude = [] } = body ?? {};
  if (!url) throw new StatusError(400, "url is required");

  const count = Number(max_number);
  if (!Number.isInteger(count) || count < 1) {
    throw new StatusError(400, "max_number must be a positive integer");
  }
  if (!Object.values(PollType).includes(poll_type)) {
    throw new StatusError(400, `poll_type must be one of: ${Object.values(PollType).join(", ")}`);
  }

  const { host, id } = parsePostURL(url);
  const software = await resolveSoftware(host);

  const results = await Promise.all(SOURCES[software.family][poll_type].map((fn) => fn(host, id)));
  const excluded = new Set((Array.isArray(exclude) ? exclude : []).map((h) => String(h).toLowerCase()));
  const candidates = unique(...results.map((r) => r.users)).filter((h) => !excluded.has(h.toLowerCase()));

  return {
    polled: shuffle(candidates).slice(0, count),
    candidate_nums: candidates.length,
    software: software.name,
    truncated: results.some((r) => r.truncated),
  };
};
