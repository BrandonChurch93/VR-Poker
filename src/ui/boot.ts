// index.html loads this before src/main.ts, so the page stands (the picture, the button, the words)
// before the game's code has run, and still stands if that code fails to start.
import facts from "virtual:vr-poker-facts";
import { siteWorker } from "../core/release";
import { buildPage } from "./page/page";

// B2821 (3): On the first (cold) load, the Service Worker is not yet controlling the page when
// early fetches (GLBs, baked textures, packs) start. Register sw.js right away and tee those
// already-fetched responses into the same commit-scoped Cache Storage bucket with 0 extra requests,
// so the second load serves >= 90% of bytes from cache even behind Cache-Control: no-store.
(() => {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode") ?? "live";
  if (mode !== "live" || params.get("sw") === "0") return;
  if (import.meta.hot) return;
  const worker = siteWorker();
  if (!worker) return;
  try {
    worker.register("./sw.js").catch(() => {});
    if (worker.controller || !window.caches) return;
  } catch {
    return;
  }
  const cacheName = `vr-poker-${String((facts as { commit?: string }).commit || "dev").slice(0, 12)}`;
  const origFetch = window.fetch.bind(window);
  let cachePromise: Promise<Cache> | null = null;
  const openCache = async () => (cachePromise ??= caches.open(cacheName));
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const p = origFetch(input, init);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    if (method !== "GET") return p;
    let url: URL;
    try {
      url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    } catch {
      return p;
    }
    if (url.origin !== window.location.origin) return p;
    const path = url.pathname;
    if (path.endsWith("/") || path.endsWith("/index.html") || path.endsWith("/packs/manifest.json") || path.endsWith("/lobby-still.json")) {
      return p;
    }
    return p.then((res) => {
      if (res && res.ok) {
        const clone = res.clone();
        openCache()
          .then((c) => c.put(url.href, clone))
          .catch(() => {});
      }
      return res;
    });
  };
})();

buildPage();
