export const SoftwareType = {
  MASTODON: "mastodon",
  MISSKEY: "misskey",
};

export const PollType = {
  ONLY_REACTION: "reaction",
  ONLY_RENOTE: "renote",
  BOTH: "both",
};

export const SOFTWARE_FAMILY = {
  misskey: SoftwareType.MISSKEY,
  cherrypick: SoftwareType.MISSKEY,
  firefish: SoftwareType.MISSKEY,
  calckey: SoftwareType.MISSKEY,
  sharkey: SoftwareType.MISSKEY,
  iceshrimp: SoftwareType.MISSKEY,
  catodon: SoftwareType.MISSKEY,
  foundkey: SoftwareType.MISSKEY,
  meisskey: SoftwareType.MISSKEY,

  mastodon: SoftwareType.MASTODON,
  fedibird: SoftwareType.MASTODON,
  hometown: SoftwareType.MASTODON,
  pleroma: SoftwareType.MASTODON,
  akkoma: SoftwareType.MASTODON,
  gotosocial: SoftwareType.MASTODON,
};

export const MAX_PAGES_PER_SOURCE = 20;
export const FETCH_TIMEOUT_MS = 10_000;
export const USER_AGENT = "fedpoll/1.0";
