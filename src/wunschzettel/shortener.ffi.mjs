// Short links at link.semmeltv.ch, for devices that have its key. The key arrives once
// through `#schluessel=<key>` and stays in localStorage.

const STORAGE = "wunschzettel-kurzlink-schluessel";
const PAUSE_MS = 700;

export function key() {
  try {
    return localStorage.getItem(STORAGE) || "";
  } catch {
    return "";
  }
}

export function save_key(value) {
  try {
    localStorage.setItem(STORAGE, value);
  } catch {}
}

let pending = null;

function send({ api, target, done }) {
  fetch(api, {
    method: "PUT",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url: target }),
    keepalive: true,
  }).then(
    (response) => done(response.ok),
    () => done(false),
  );
}

function flush() {
  if (!pending) return;
  clearTimeout(pending.timer);
  const request = pending;
  pending = null;
  send(request);
}

/** Point the short link at `target` once edits have paused; a newer call replaces an
 * older one still waiting. Leaving the page sends what is waiting right away. */
export function point(api, target, done) {
  if (pending) clearTimeout(pending.timer);
  pending = { api, target, done, timer: setTimeout(flush, PAUSE_MS) };
}

addEventListener("pagehide", flush);
