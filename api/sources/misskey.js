import { MAX_PAGES_PER_SOURCE } from "../const";
import { fetchJSON, toHandle } from "../utils";

const LIMIT = 100;

const collect = async (host, noteId, endpoint) => {
  const users = [];
  let untilId;
  let pages = 0;
  let more = true;

  while (more && pages < MAX_PAGES_PER_SOURCE) {
    const { data } = await fetchJSON(`https://${host}/api/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noteId, limit: LIMIT, ...(untilId && { untilId }) }),
    });
    pages++;
    for (const item of data) {
      users.push(toHandle(item.user.username, item.user.host, host));
    }
    more = data.length === LIMIT;
    untilId = data.at(-1)?.id;
  }

  return { users, truncated: more };
};

export const renotesFromMisskey = (host, id) => collect(host, id, "notes/renotes");
export const reactionsFromMisskey = (host, id) => collect(host, id, "notes/reactions");
