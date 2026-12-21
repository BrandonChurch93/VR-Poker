#!/usr/bin/env node
// Split face performances and sounds by first need. Only the embedded build
// also packs the second codec and the original timing files.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const MAX_AUDIO_PACK_BYTES = 8 * 1024 * 1024; // 8 MB (< 10 MB budgets.site.largestFileMb)
// Keep this in step with loadRank in src/sound/loader.ts. A first sound
// can have several takes and need not be a loop or have a bed.* file name.
const roomSounds = new Set(JSON.parse(readFileSync(new URL("../sound/sounds.json", import.meta.url), "utf8"))
  .sounds.filter(row => row.order <= 1 && row.group !== "shop").map(row => row.id));
// First responses only. A catch is a separate play, not the second line of a sale.
const leads = new Map(JSON.parse(readFileSync(new URL("../script/moments.json", import.meta.url), "utf8"))
  .moments.map(m => [m.id, m.entries[0]?.id]));
const purchaseReplies = new Set(JSON.parse(readFileSync(new URL("../script/shop_events.json", import.meta.url), "utf8"))
  .events.filter(row => row.moment && /^(?:buy\.|use\.[^.]+\.catch\.)/.test(row.event))
  .map(row => leads.get(row.moment)).filter(Boolean));

const sha8 = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 8);
const posix = (p) => p.split(sep).join("/");

const walkFiles = (dir, pred) => {
  const out = [];
  if (!existsSync(dir)) return out;
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      const s = statSync(p);
      if (s.isDirectory()) walk(p);
      else if (pred(p)) out.push(p);
    }
  };
  walk(dir);
  return out;
};

// B3850 (2): how long the built page holds its main script for a worker to take charge before asking directly.
const HELD_MS = 4000;

const swSource = (cacheName, entry) => `// B2821 (3): Cache Storage Service Worker for static + content-hashed VR Poker assets.
const CACHE_NAME = ${JSON.stringify(cacheName)};
const CACHE_PREFIX = "vr-poker-";
// B3573 (2): the script this build's index.html names. When an index.html fetched here does not name it, the
// folder on the host is a later one and this worker is still in charge of that load. It then empties its own
// bucket, reads the later bucket's name out of the later sw.js, and for as long as it is in charge answers
// from the server alone, writing each answer into the later bucket: no file of the older folder reaches the
// later page, and the later worker finds its bucket filled. If the later name cannot be read it answers
// nothing itself (the browser asks the server). An index.html that names this script again ends it.
const ENTRY = ${JSON.stringify(entry)};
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
      // The pack reader rejected a short response or an invalid directory.
      // Cache Storage, unlike the HTTP cache, does not honor reload by itself.
      const refreshPack = req.cache === "reload" && url.pathname.includes("/packs/");
      const hit = refreshPack ? undefined : await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok && res.status !== 206 && isCurrent()) {
        event.waitUntil(cache.put(req, res.clone()));
      }
      return res;
    })()
  );
});
`;

export const packDistAssets = ({ distDir, commitSha, compact = false, holdForWorker = true }) => {
  const packsDir = join(distDir, "packs");
  mkdirSync(packsDir, { recursive: true });

  const FIRST_NIGHT_PARTS = new Set(["A", "B", "C"]);
  const FIRST_NIGHT_BLOCKS = new Set(["D1", "D4", "D5", "E1", "E2", "E9"]);
  // A cold visit may start with a saved night. Do not make the welcome
  // wait for the later stories, or move all of B12 forward for one line.
  // E1 can cue the Lou replies as soon as the table goes quiet. Neither
  // these nor the remainder of the introduction hold the Sit down button.
  const OPENING_VOICE_BLOCKS = new Set(["A1", "E1", "E2", "E3", "D4", "D5"]);
  const isOpeningVoiceId = (id) => id === "B12.22" || OPENING_VOICE_BLOCKS.has(id.split(".")[0]);
  const isFirstNightId = (id) => {
    const block = id.split(".")[0];
    return FIRST_NIGHT_PARTS.has(block[0]) || FIRST_NIGHT_BLOCKS.has(block);
  };

  // 1. Pack faces/*.json + audio/opus/**/*.json laugh-sound sidecars into two content-hashed JSON packs:
  //    - packs/faces.<hash>.json: index, openings, first-night voices, silent acts and laugh sidecars
  //    - packs/faces-later.<hash>.json: the remaining voice performances
  //    Strips non-laugh sidecars and unused provenance fields (readPerformance / readLaughSound parity preserved).
  const facesDir = join(distDir, "faces");
  const indexPath = join(facesDir, "index.json");
  let facesRel = null;
  let facesLaterRel = null;
  let packedFaceCount = 0;
  let packedSidecarCount = 0;
  if (existsSync(indexPath)) {
    const index = JSON.parse(readFileSync(indexPath, "utf8"));
    const trimRow = (raw) => {
      if (!raw || typeof raw !== "object") return raw;
      const out = { ...raw };
      delete out.made;
      if (out.timing && typeof out.timing === "object") {
        out.timing = {
          from: out.timing.from,
          checked: out.timing.checked,
        };
      }
      return out;
    };
    const firstRows = {};
    const laterRows = {};
    for (const file of walkFiles(facesDir, (p) => p.endsWith(".json"))) {
      const base = relative(facesDir, file);
      if (base === "index.json") continue;
      const id = base.replace(/\.json$/, "");
      const raw = JSON.parse(readFileSync(file, "utf8"));
      // On the embedded page the pack is the only copy. Keep every field.
      // An approved gesture's pulse can be visible on the first deal, even
      // offline. Keep its source-cut and timing-path binding in both builds.
      const pulse = /^F1\.\d{2}\.[0-9a-f]{64}$/.test(id);
      const row = compact || pulse ? raw : trimRow(raw);
      // A silent act can be triggered by the first deal, independently of the voice schedule.
      if (pulse || isOpeningVoiceId(id) || isFirstNightId(id) || index.rows[id]?.silent === true) firstRows[id] = row;
      else laterRows[id] = row;
      packedFaceCount++;
    }
    const sidecars = {};
    const opusDir = join(distDir, "audio", "opus");
    const faceSoundDirs = compact ? [opusDir, join(distDir, "audio", "mp3")] : [opusDir];
    for (const file of faceSoundDirs.flatMap((dir) => walkFiles(dir, (p) => p.endsWith(".json")))) {
      const raw = JSON.parse(readFileSync(file, "utf8"));
      if (
        !raw ||
        typeof raw !== "object" ||
        !Array.isArray(raw.bursts) ||
        raw.bursts.length === 0 ||
        !Array.isArray(raw.level30) ||
        raw.level30.length === 0
      ) {
        continue;
      }
      const trimmed = { bursts: raw.bursts, level30: raw.level30 };
      if (compact && typeof raw.text_sent === "string") trimmed.text_sent = raw.text_sent;
      if (typeof raw.seconds === "number" && raw.seconds > 0) trimmed.seconds = raw.seconds;
      const key = posix(relative(distDir, file)); // e.g. "audio/opus/voice/F1.01.json"
      sidecars[key] = trimmed;
      packedSidecarCount++;
    }
    const firstBuf = Buffer.from(JSON.stringify({ v: 1, index, rows: firstRows, sidecars }));
    facesRel = `packs/faces.${sha8(firstBuf)}.json`;
    writeFileSync(join(distDir, facesRel), firstBuf);

    const laterBuf = Buffer.from(JSON.stringify({ v: 1, rows: laterRows, sidecars: {} }));
    facesLaterRel = `packs/faces-later.${sha8(laterBuf)}.json`;
    writeFileSync(join(distDir, facesLaterRel), laterBuf);

    // B3687 (2): in the standalone game the single files stay beside the packs (faces/*.json, faces/index.json and the
    // audio/opus/**/*.json sidecars), as the .ogg files do below: the page before the packs asks for them by
    // those paths, and a visitor may have it open across a publish. This page reads them from the packs.
  }

  // 2. Pack audio/opus/**/*.ogg into <= 8 MB content-hashed binary packs ordered by first need (B2939 (ii)):
  //    Tier 0: decode-test.ogg + the room's rank-zero sounds, including the fan's three ticks
  //    Tier 1: opening voices (A1.*, E1.*, E2.*, E3.*, D4.*, D5.* and B12.22)
  //    Tier 2: remaining first-night voice lines (parts A, B, C; blocks D1, E9)
  //    Tier 3: remaining game sfx (sfx/*)
  //    Tier 3.5: one small group after the opening, outside the button's share
  //    Tier 4: later-night voice lines
  //    Tier 5: music (firstLoad: false) -> isolated packs at the end, never pulled on cold load
  const opusDir = join(distDir, "audio", "opus");
  const oggFiles = walkFiles(opusDir, (p) => p.endsWith(".ogg"));
  const secondDir = join(distDir, "audio", "mp3");
  const mp3Files = compact ? walkFiles(secondDir, (p) => p.endsWith(".mp3")) : [];
  // The manifest also names the complete timing sidecars. The game's small
  // performance subset is in the face packs. Archive the originals separately;
  // a visitor never needs the whole timing archive to start a hand.
  const sidecarFiles = compact
    ? [opusDir, secondDir].flatMap((dir) => walkFiles(dir, (p) => p.endsWith(".json")))
    : [];
  let audioIndexRel = null;
  const audioPacks = [];
  const firstLoadAudioPacks = new Set();
  // Separate from the loading bar. Only these later groups can be fetched
  // in the background, after the chosen decoder's first-night transfers.
  const laterVoicePacks = [];
  const purchaseVoicePacks = [];
  let openingPacks = 0;
  if (oggFiles.length) {
    // Also respect firstLoad: false from audio/manifest.json if present.
    const deferredFiles = new Set();
    const roomFiles = new Set();
    const audioManifestPath = join(distDir, "audio", "manifest.json");
    if (existsSync(audioManifestPath)) {
      try {
        const am = JSON.parse(readFileSync(audioManifestPath, "utf8"));
        for (const [id, item] of Object.entries(am.items || {})) {
          if (!item || !Array.isArray(item.pieces)) continue;
          const files = item.firstLoad === false ? deferredFiles : roomSounds.has(id) ? roomFiles : null;
          if (!files) continue;
          for (const p of item.pieces) {
            if (p && typeof p.file === "string") files.add(`${p.file}.ogg`);
          }
        }
      } catch {
        // ignore malformed manifest
      }
    }
    const tierOf = (rel) => {
      if (rel === "decode-test.ogg") return 0;
      if (rel.startsWith("music/") || deferredFiles.has(rel)) return 5;
      if (roomFiles.has(rel) || rel.startsWith("sfx/bed.")) return 0;
      if (rel.startsWith("voice/")) {
        // tierFor normalizes both formats to the same relative .ogg name.
        const id = rel.slice("voice/".length, -".ogg".length);
        // Leave is available before the first hand. Keep E9.m02's three
        // voices with the welcome, not E9.01 (leaving ahead) or any faces.
        if (isOpeningVoiceId(id) || id === "E9.03" || id === "E9.04" || id === "E9.05") return 1;
        if (isFirstNightId(id)) return 2;
        if (purchaseReplies.has(id)) return 3.5;
        return 4;
      }
      if (rel.startsWith("sfx/")) return 3;
      return 4;
    };
    const tierFor = (file) => {
      if (file.endsWith(".json")) return 12;
      if (file.endsWith(".mp3")) return 6 + tierOf(posix(relative(secondDir, file)).replace(/\.mp3$/, ".ogg"));
      return tierOf(posix(relative(opusDir, file)));
    };
    // No MP3 file shares a pack with Opus. The order and hashes of the
    // primary set remain stable, and only the chosen decoder loads its set.
    const byNeed = (a, b) => tierFor(a) - tierFor(b) || a.localeCompare(b);
    oggFiles.sort(byNeed);
    mp3Files.sort(byNeed);
    const entries = {};
    let curChunks = [];
    let curBytes = 0;
    let curTier = null;
    let voicesOnly = true;
    const flush = () => {
      if (!curChunks.length) return;
      const buf = Buffer.concat(curChunks);
      const hash = sha8(buf);
      const rel = `packs/audio-${audioPacks.length}.${hash}.bin`;
      writeFileSync(join(distDir, rel), buf);
      const purchase = curTier === 3.5 || curTier === 9.5;
      if (purchase) {
        if (!voicesOnly || buf.length > 1024 * 1024) throw new Error("Invalid first purchase voice group");
        purchaseVoicePacks.push(audioPacks.length);
      }
      if (voicesOnly && (purchase || curTier === 4 || curTier === 10)) laterVoicePacks.push(audioPacks.length);
      audioPacks.push(rel);
      if (curTier !== null && curTier <= 1) openingPacks++;
      if (curTier !== null && curTier <= 3) firstLoadAudioPacks.add(rel);
      curChunks = [];
      curBytes = 0;
      voicesOnly = true;
    };
    for (const file of [...oggFiles, ...mp3Files, ...sidecarFiles]) {
      const tier = tierFor(file);
      const data = readFileSync(file);
      if (data.length === 0 || data.length > MAX_AUDIO_PACK_BYTES) throw new Error(`Invalid pack member size: ${file}`);
      // Flush at tier boundaries so fast opening packs (0: beds, 1: opening voice) and music (5) stay isolated.
      if (curChunks.length > 0 && (tier !== curTier || curBytes + data.length > MAX_AUDIO_PACK_BYTES)) {
        flush();
      }
      curTier = tier;
      const packIdx = audioPacks.length;
      const key = posix(relative(distDir, file)); // e.g. "audio/opus/voice/C1.01.ogg"
      if (!key.startsWith("audio/opus/voice/") && !key.startsWith("audio/mp3/voice/")) voicesOnly = false;
      entries[key] = [packIdx, curBytes, data.length];
      curChunks.push(data);
      curBytes += data.length;
    }
    flush();
    const indexBuf = Buffer.from(JSON.stringify({
      v: 1, packs: audioPacks, entries, openingPacks,
      firstLoadPacks: firstLoadAudioPacks.size, laterVoicePacks,
      ...(purchaseVoicePacks.length ? { purchaseVoicePacks } : {}),
    }));
    const indexHash = sha8(indexBuf);
    audioIndexRel = `packs/audio-index.${indexHash}.json`;
    writeFileSync(join(distDir, audioIndexRel), indexBuf);
    // B3663 (2): the .ogg files stay where they are, as single files beside the packs. The page before the
    // packs asks for every sound singly under audio/opus/, and a visitor may have it open across a publish;
    // this page reads a sound from its pack and asks for the single file only when the pack does not give it.
  }

  const sizes = {};
  if (facesRel) sizes[facesRel] = statSync(join(distDir, facesRel)).size;
  if (facesLaterRel) sizes[facesLaterRel] = statSync(join(distDir, facesLaterRel)).size;
  if (audioIndexRel) sizes[audioIndexRel] = statSync(join(distDir, audioIndexRel)).size;
  for (const rel of audioPacks) sizes[rel] = statSync(join(distDir, rel)).size;
  // Expected cold-load bytes for the loading bar: first-night faces + audioIndex + first-load audio packs (excluding deferred music/later-night).
  const totalBytes =
    (facesRel ? sizes[facesRel] : 0) +
    (audioIndexRel ? sizes[audioIndexRel] : 0) +
    [...firstLoadAudioPacks].reduce((sum, rel) => sum + (sizes[rel] || 0), 0);

  const manifest = {
    v: 1,
    commit: commitSha,
    faces: facesRel,
    facesLater: facesLaterRel,
    audioIndex: audioIndexRel,
    audioPacks,
    sizes,
    totalBytes,
    ...(compact ? { compact: true } : {}),
  };
  writeFileSync(join(packsDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  // Mark built dist/index.html as having packs so src/core/packs.ts only fetches packs/manifest.json
  // when packs were actually built (zero 404 requests in dev mode or unit tests without packs).
  const indexHtmlPath = join(distDir, "index.html");
  if (existsSync(indexHtmlPath)) {
    const html = readFileSync(indexHtmlPath, "utf8");
    if (!html.includes('name="vr-poker-packs"')) {
      writeFileSync(
        indexHtmlPath,
        html.replace("</head>", '    <meta name="vr-poker-packs" content="1" />\n  </head>'),
      );
    }
  }

  // B3850 (2): the main script is asked for once. A first visit used to fetch it before any worker was in
  // charge, so it reached no bucket; the worker then asked for it again (f0750ca1), and behind the host's
  // no-store that is the whole script over the wire twice. Now the script tag is held (a type the browser does
  // not fetch; its src stays in the file as written, for the budget in tools/build.mjs and for ENTRY below) and
  // a few lines at the end of the body add the real tag: at once when a worker is already in charge, with
  // ?sw=0 or another mode, or where there are no workers; otherwise after sw.js is registered and its worker
  // has taken charge (controllerchange), or after HELD_MS if none does (the script is then asked for directly,
  // once, as before f0750ca1). The mode and sw=0 test is src/ui/boot.ts's own (its lines 13-14). Nothing in src
  // changes.
  // B3881 (1), the cold-load time of a first visit before (b470f6c0) and after (dc63e900), MEASURED Dec 8, 2026,
  // 11:13 to 11:15 AM MT outside the repo, one machine, software drawing, rough tier, a new browser each time,
  // the folders served no-store, read in turn (before, after, before, ...), seconds from the address to Sit down
  // being offered: before 11.56, 11.67, 10.99 (middle 11.56); after 11.54, 10.96, 11.40 (middle 11.40).
  if (holdForWorker && existsSync(indexHtmlPath)) {
    const html = readFileSync(indexHtmlPath, "utf8");
    const tag = html.match(/<script type="module" crossorigin src="(\.\/assets\/index-[^"]+\.js)"><\/script>/);
    if (tag && !html.includes('id="vr-poker-main"') && html.includes("</body>")) {
      const held = `<script type="vr-poker/held" id="vr-poker-main" crossorigin src="${tag[1]}"></script>`;
      const loader = `    <script>(function(){var h=document.getElementById("vr-poker-main"),go=function(){if(!h)return;var s=document.createElement("script");s.type="module";s.crossOrigin="anonymous";s.src=h.getAttribute("src");h=null;document.head.appendChild(s)};try{var p=new URLSearchParams(location.search),m=p.get("mode"),w=navigator.serviceWorker;if((m!==null&&m!=="live")||p.get("sw")==="0"||!w||w.controller)return go();w.addEventListener("controllerchange",go);w.register("./sw.js").catch(go);setTimeout(go,${HELD_MS})}catch(e){go()}})();</script>\n`;
      writeFileSync(indexHtmlPath, html.replace(tag[0], held).replace("</body>", `${loader}  </body>`));
    }
  }

  // 3. Write dist/sw.js with commit-scoped cache name.
  const cacheName = `vr-poker-${(commitSha || "dev").slice(0, 12)}`;
  // B3573 (2): the script's name as index.html writes it ("" if there is none: the worker then never looks).
  const entry = existsSync(indexHtmlPath) ? (readFileSync(indexHtmlPath, "utf8").match(/src="\.\/(assets\/index-[^"]+\.js)"/)?.[1] ?? "") : "";
  writeFileSync(join(distDir, "sw.js"), swSource(cacheName, entry));

  return {
    facesRel,
    packedFaceCount,
    packedSidecarCount,
    audioIndexRel,
    audioPackCount: audioPacks.length,
    packedOggCount: oggFiles.length,
    packedMp3Count: mp3Files.length,
    packedTimingCount: sidecarFiles.length,
    cacheName,
  };
};
