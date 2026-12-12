import { MAX_PAGES_PER_SOURCE } from "../const";
import { fetchJSON, toHandle } from "../utils";

const nextLink = (header, host) => {
  const m = header?.match(/<([^>]+)>;\s*rel="next"/);
  if (!m) return null;
  const next = new URL(m[1]);
  return next.hostname === host ? next.toString() : null;
};

const collectAccounts = async (host, id, endpoint) => {
  const users = [];
  let url = `https://${host}/api/v1/statuses/${encodeURIComponent(id)}/${endpoint}?limit=80`;
  let pages = 0;

  while (url && pages < MAX_PAGES_PER_SOURCE) {
    const { res, data } = await fetchJSON(url);
    pages++;
    for (const acct of data) {
      const [username, acctHost] = acct.acct.split("@");
      users.push(toHandle(username, acctHost, host));
    }
    url = data.length ? nextLink(res.headers.get("Link"), host) : null;
  }

  return { users, truncated: Boolean(url) };
};

export const boostsFromMastodon = (host, id) => collectAccounts(host, id, "reblogged_by");
export const favouritesFromMastodon = (host, id) => collectAccounts(host, id, "favourited_by");
