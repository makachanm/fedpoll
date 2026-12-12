import { StatusError } from "itty-router";
import { FETCH_TIMEOUT_MS, SOFTWARE_FAMILY, USER_AGENT } from "./const";

export const fetchJSON = async (url, init = {}) => {
  let res;
  try {
    res = await fetch(url, {
      ...init,
      headers: { Accept: "application/json", "User-Agent": USER_AGENT, ...init.headers },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch (e) {
    throw new StatusError(502, `failed to reach ${new URL(url).hostname}: ${e.message}`);
  }
  if (!res.ok) {
    throw new StatusError(502, `${new URL(url).hostname} responded ${res.status} for ${new URL(url).pathname}`);
  }
  return { res, data: await res.json() };
};

export const parsePostURL = (raw) => {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new StatusError(400, "url is not a valid URL");
  }
  if (url.protocol !== "https:") throw new StatusError(400, "url must use https");

  const id = url.pathname.split("/").filter(Boolean).pop();
  if (!id) throw new StatusError(400, "could not find a post id in url");

  return { host: url.hostname, id };
};

export const resolveSoftware = async (host) => {
  let nodeinfoURL = `https://${host}/nodeinfo/2.0`;
  try {
    const { data } = await fetchJSON(`https://${host}/.well-known/nodeinfo`);
    const link = (data.links ?? [])
      .filter((l) => /nodeinfo\.diaspora\.software\/ns\/schema\/2\.\d/.test(l.rel))
      .sort((a, b) => b.rel.localeCompare(a.rel))[0];
    if (link?.href) nodeinfoURL = link.href;
  } catch {
  }

  const { data } = await fetchJSON(nodeinfoURL);
  const name = String(data?.software?.name ?? "").toLowerCase();
  const family = SOFTWARE_FAMILY[name];
  if (!family) throw new StatusError(400, `unsupported server software: ${name || "unknown"}`);
  return { name, family };
};

const randomInt = (max) => {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
};

export const shuffle = (input) => {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const unique = (...lists) => [...new Set(lists.flat())];

export const toHandle = (username, host, fallbackHost) => `@${username}@${host ?? fallbackHost}`;
