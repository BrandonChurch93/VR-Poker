// B2821 (3): Cache Storage Service Worker for static + content-hashed VR Poker assets.
const CACHE_NAME = "vr-poker-07307998c";
const CACHE_PREFIX = "vr-poker-";
// B3573 (2): the script this build's index.html names. When an index.html fetched here does not name it, the
// folder on the host is a later one and this worker is still in charge of that load. It then empties its own
// bucket, reads the later bucket's name out of the later sw.js, and for as long as it is in charge answers
// from the server alone, writing each answer into the later bucket: no file of the older folder reaches the
// later page, and the later worker finds its bucket filled. If the later name cannot be read it answers
// nothing itself (the browser asks the server). An index.html that names this script again ends it.
const ENTRY = "assets/index-COc4IE9L.js";
const ASIDE = "-";
let later = "";
const isDocument = (url) => url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
const bucket = () => caches.open(later || CACHE_NAME);
// B3579 (1): on a first visit the document fetches the script before any worker is in charge, so the script
// is in no bucket and the second visit would ask the server for it again. Once this worker is in charge (its
// first fetch event, never the install's or the activation's wait) it asks for its own script one time, if
// its bucket does not hold it, and keeps the answer. The ask is a plain one (the browser's own HTTP cache may
// answer it where the host allows). A failed ask changes nothing and shows the visitor nothing.
let askedForOwnScript = false;
const ownScript = async () => {
  try {
    if (!isCurrent()) return;
    const url = new URL("./" + ENTRY, self.location.href).href;
    const cache = await caches.open(CACHE_NAME);
    if (await cache.match(url)) return;
    const res = await fetch(url);
    if (res && res.ok && isCurrent()) await cache.put(url, res);
  } catch (e) {
    // as it was before: the second visit asks the server for the script
  }
};
const laterName = async () => {
  try {
    const res = await fetch(new URL("./sw.js", self.location.href), { cache: "no-store" });
    const found = res.ok ? (await res.text()).match(/const CACHE_NAME = "([^"]+)";/) : null;
    if (found && found[1].startsWith(CACHE_PREFIX) && found[1] !== CACHE_NAME) return found[1];
  } catch (e) {
    // no later sw.js to be read now
  }
  return ASIDE;
};

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    self.clients.claim().then(() =>
      caches.keys().then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
    )
  );
});

const isNetworkFirst = (url) => {
  const p = url.pathname;
  return (
    p.endsWith("/") ||
    p.endsWith("/index.html") ||
    p.endsWith("/packs/manifest.json") ||
    p.endsWith("/lobby-still.json") ||
    p.endsWith("/lobby-still.png")
  );
};

const isCurrent = () => !self.serviceWorker || self.serviceWorker.state !== "redundant";

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (later === ASIDE && !isDocument(url)) return;
  // B3850 (2): the worker no longer asks for its own script (that brought the script over the wire a second
  // time on a first visit: the host answers no-store). The built index.html asks for the script only once a
  // worker is in charge, so the page's one ask passes through here and is kept. ownScript above is left
  // unreached, not taken out, so that this change lays over the upper line's 2f9f4683 without a hand edit.

  if (isNetworkFirst(url)) {
    event.respondWith(
      fetch(req)
        .then(async (res) => {
          if (res && res.ok && isCurrent()) {
            if (ENTRY && isDocument(url)) {
              if ((await res.clone().text()).includes(ENTRY)) {
                later = "";
              } else {
                await caches.delete(CACHE_NAME);
                later = await laterName();
                if (later === ASIDE) return res;
              }
            }
            const copy = res.clone();
            event.waitUntil(
              isCurrent() ? bucket().then((c) => (isCurrent() ? c.put(req, copy) : undefined)) : Promise.resolve()
            );
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    (async () => {
      if (!isCurrent()) return fetch(req);
      const cache = await bucket();
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok && isCurrent()) {
        event.waitUntil(cache.put(req, res.clone()));
      }
      return res;
    })()
  );
});
