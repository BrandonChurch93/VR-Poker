// B2821 (3): Runtime reader for build-time content-hashed face + audio packs.
// In production (dist/), dist/packs/manifest.json points to:
//   - packs/faces.<hash>.json (all face rows + index + laugh-sound sidecars in 1 request)
//   - packs/audio-index.<hash>.json + packs/audio-<n>.<hash>.bin (both sets on the embedded page)
// In dev mode or unit tests without dist/packs/manifest.json, every function returns null
// so callers fall back seamlessly to individual file fetches.

import type { SetName } from "../sound/manifest";

export interface PackManifest {
  v: 1;
  commit: string;
  faces: string | null;
  facesLater?: string | null;
  audioIndex: string | null;
  audioPacks: string[];
  sizes?: Record<string, number>;
  totalBytes?: number;
  compact?: boolean;
}

export interface PackProgress {
  received: number;
  expected: number;
  pct: number;
}

export interface FacesPack {
  v: 1;
  index: unknown;
  rows: Record<string, unknown>;
  sidecars: Record<string, unknown>;
}

export interface FacesLaterPack {
  v: 1;
  rows: Record<string, unknown>;
  sidecars: Record<string, unknown>;
}

interface AudioPackIndex {
  v: 1;
  packs: string[];
  firstLoadPacks?: number;
  /** Primary packs for the room and greetings, including the probe. */
  openingPacks?: number;
  /** Voice-only groups in either set, excluding anything marked firstLoad: false. */
  laterVoicePacks?: number[];
  /** A subset of laterVoicePacks: at most one small first-reply group per codec. */
  purchaseVoicePacks?: number[];
  entries: Record<string, [number, number, number]>;
}

interface CheckedIndex extends AudioPackIndex {
  bytes: number[];
  counts: number[];
  purchaseKeys: Map<number, string[]>;
}

const normBase = (base: string): string => (base.endsWith("/") ? base : `${base}/`);

const manifestCache = new Map<string, Promise<PackManifest | null>>();
const facesRawCache = new Map<string, Promise<Uint8Array | null>>();
const facesPackCache = new Map<string, Promise<FacesPack | null>>();
const facesLaterPackCache = new Map<string, Promise<FacesLaterPack | null>>();
const audioIndexCache = new Map<string, Promise<CheckedIndex | null>>();
const audioPackBufCache = new Map<string, Promise<ArrayBuffer | null>>();
// Only an entry still in the cache can be looked up. The weak key does not
// retain its bytes on release, reset or replacement; the value is metadata.
const completeAudio = new WeakMap<Promise<ArrayBuffer | null>, CheckedIndex>();
// Names only. The normal pack cache remains the sole owner of the bytes.
const residentPurchases = new Set<string>();
const audioRetryAt = new Map<string, number>();
const manifestRetryAt = new Map<string, number>();
const manifestAsks = new Map<string, number>();
/**
 * B11498/B11509 (trial). The pack manifest answers that are kept as none because every ask of the page's budget
 * FAILED (thrown, 5xx, a body cut short), with no word of the site's own among them: the only answers a pageshow
 * (persisted) forgets. See watchPageShutdown.
 */
const manifestLost = new Map<string, Promise<PackManifest | null>>();
/** B11579 (trial). The first faces packs kept as none because their own file failed of the line alone (getFacesPack, B). */
const facesLost = new Map<string, Promise<FacesPack | null>>();
/** The bases whose manifest the site itself answered for (not ok and below 500, its own page, not JSON, not taken): never asked afresh. */
const manifestSaidNo = new Set<string>();
let packGeneration = 0;
// B2939 (i): Track how many entries belong to each pack and which keys have been handed out,
// so a pack's ArrayBuffer is released once all of its files have been handed out.
const audioPackServedKeys = new Map<string, Set<string>>();
let releaseCompletedPacks = true;

// B2881 (2) + B2907 (2a): Monotonic whole-wait progress (0..50 bytes/models, 50..100 clips decoded).
let progressReceived = 0;
let progressExpected = 0;
let progressRoomFrac = 0;
let progressDecodeFrac = 0;
let progressMaxPct = 0;
const progressListeners = new Set<(p: PackProgress) => void>();

const emitProgress = (): void => {
  const expected = Math.max(progressExpected, progressReceived);
  const packFrac = expected > 0 ? Math.min(1, progressReceived / expected) : 0;
  // 0..50 from room models + pack bytes; 50..100 from audio clip decode.
  const bytesPart = progressRoomFrac * 25 + packFrac * 25;
  const decodePart = progressDecodeFrac * 50;
  const rawPct = Math.min(100, Math.floor(bytesPart + decodePart));
  progressMaxPct = Math.max(progressMaxPct, rawPct);
  const snap: PackProgress = { received: progressReceived, expected, pct: progressMaxPct };
  for (const cb of progressListeners) cb(snap);
};

export const noteRoomProgress = (fraction: number): void => {
  const clamped = Math.max(0, Math.min(1, fraction));
  if (clamped > progressRoomFrac) {
    progressRoomFrac = clamped;
    emitProgress();
  }
};

export const noteDecodeProgress = (fraction: number): void => {
  const clamped = Math.max(0, Math.min(1, fraction));
  if (clamped > progressDecodeFrac) {
    progressDecodeFrac = clamped;
    emitProgress();
  }
};

const noteExpectedTotal = (m: PackManifest | null): void => {
  if (!m) return;
  const total =
    typeof m.totalBytes === "number" && m.totalBytes > 0
      ? m.totalBytes
      : m.sizes
        ? Object.values(m.sizes).reduce((s, n) => s + (typeof n === "number" ? n : 0), 0)
        : 0;
  if (total > progressExpected) {
    progressExpected = total;
    emitProgress();
  }
};

export const getPackProgress = (): PackProgress => ({
  received: progressReceived,
  expected: Math.max(progressExpected, progressReceived),
  pct: progressMaxPct,
});

export const onPackProgress = (listener: (p: PackProgress) => void): (() => void) => {
  progressListeners.add(listener);
  listener(getPackProgress());
  return () => {
    progressListeners.delete(listener);
  };
};

/**
 * B12624 (a trial, not landed): a sound pack on its way whose transfer STANDS STILL is stopped, and from there it is
 * a failed ask like any other: asked again by the rules that are already here (once at once, then after 1 s and
 * 4 s, only when asked, the loader's count of asks over all), so that it no longer holds what waits behind it.
 *
 * What is measured is NOT how long the transfer takes. It is the time during which NOT ONE BYTE of it arrived,
 * counted only while the page draws: `watchAudioPackStalls(now)` is called by the sound once a frame, and each
 * call counts at most STALL_STEP_SECONDS. So a slow transfer that keeps moving is never stopped; a page in the
 * background, a paused clock or a long frame count as one step and no more; and there is no alarm of its own here.
 * Only the packs of sound are watched: not the list of packs, not the manifest, not the faces.
 */
interface Transfer {
  stop: AbortController;
  /** A byte (or the answer's head) arrived since the last look. */
  moved: boolean;
  /** Seconds of drawing during which nothing arrived. */
  still: number;
}
const audioTransfers = new Set<Transfer>();
/** THE NUMBER IS THE TRIAL'S OWN (config/showcase.json holds none): for the lead to set. */
const AUDIO_PACK_STALL_SECONDS = 30;
const STALL_STEP_SECONDS = 0.25;
let stallLookedAt: number | null = null;
/** Sound packs on their way and watched now (for tests). */
export const getWatchedAudioTransfers = (): number => audioTransfers.size;
/** Once a frame, with the sound's clock in seconds. Returns how many transfers it stopped. It asks for nothing. */
export const watchAudioPackStalls = (now: number): number => {
  const step = stallLookedAt === null ? 0 : Math.min(Math.max(now - stallLookedAt, 0), STALL_STEP_SECONDS);
  stallLookedAt = now;
  if (pageShut) return 0;
  let stopped = 0;
  for (const t of [...audioTransfers]) {
    if (t.moved) {
      t.moved = false;
      t.still = 0;
      continue;
    }
    t.still += step;
    if (t.still < AUDIO_PACK_STALL_SECONDS) continue;
    audioTransfers.delete(t);
    stopped++;
    try {
      t.stop.abort();
    } catch {
      /* already over */
    }
  }
  return stopped;
};

/**
 * B12760 (trial). The two lists read before any sound pack (the list of packs, and the list of what is in the
 * packs), once their HEAD is in: a body that stands still is let go of (the reader's cancel, which closes the
 * request), what came of it is thrown away, and the ask is a failed ask, asked again by the rules already here. A
 * body that keeps moving, however slowly, is never let go of. Counted apart from the packs of sound (which stay
 * the only ones `watchAudioPackStalls` looks at), by the same seconds and the same small step, and only when the
 * sound looks (`watchListStalls`). A list is asked with NO signal, as before: while its head has not come there is
 * nothing here to let go of, and nothing is counted here. A body the browser gives in one piece is not counted.
 */
interface ListTransfer {
  moved: boolean;
  still: number;
  stop: () => void;
}
const listTransfers = new Set<ListTransfer>();
let listsLookedAt: number | null = null;
/**
 * B12840 (trial). True while the LAST ask begun for a list of the packs (the list of packs, or the list of what
 * is in the packs) was let go of for standing still. Every new ask of a list, and a clearing of the packs, puts
 * it back to false: so it is not true for a list that was refused, is not there, cannot be read, or broke.
 */
let listStoodStill = false;
/** B12851 (trial). The list last asked for, and how many times each list was asked for since the packs were cleared. */
let listLastAsked = "";
const listAsksMade = new Map<string, number>();
const noteListAsk = (url: string): void => {
  listStoodStill = false;
  listLastAsked = url;
  listAsksMade.set(url, (listAsksMade.get(url) ?? 0) + 1);
};
/** B12851 (trial). How many bodies of lists were let go of for standing still, in all: it only grows. */
let listStills = 0;
/** B12851 (trial). A mark for one start of the sound to count from: what stood still before it is not its own. */
export const packListStills = (): number => listStills;
/**
 * B12840, B12851 (trial). 0, or, when the last ask begun for a list of the packs was let go of for standing
 * still, how many times that list was asked for since the packs were cleared (the real count). It asks nothing.
 */
export const packListStoodStill = (): number => (listStoodStill ? listAsksMade.get(listLastAsked) ?? 0 : 0);
/** Bodies of lists on their way and counted now. */
export const getWatchedListTransfers = (): number => listTransfers.size;
/** With the sound's clock in seconds, at each look. Returns how many bodies it let go of. It asks for nothing. */
export const watchListStalls = (now: number): number => {
  const step = listsLookedAt === null ? 0 : Math.min(Math.max(now - listsLookedAt, 0), STALL_STEP_SECONDS);
  listsLookedAt = now;
  if (pageShut) return 0;
  let stopped = 0;
  for (const t of [...listTransfers]) {
    if (t.moved) {
      t.moved = false;
      t.still = 0;
      continue;
    }
    t.still += step;
    if (t.still < AUDIO_PACK_STALL_SECONDS) continue;
    listTransfers.delete(t);
    stopped++;
    t.stop();
    listStoodStill = true;
    listStills++;
  }
  return stopped;
};
const listStreams = (res: Response): boolean => !!res.body && typeof res.body.getReader === "function";
/** The body of a list that comes piece by piece (listStreams). Throws when it was let go of, or when it broke. */
const readListBytes = async (res: Response, came?: (bytes: number) => void): Promise<Uint8Array> => {
  const reader = res.body!.getReader();
  let cut = false;
  const list: ListTransfer = {
    moved: true,
    still: 0,
    stop: () => {
      cut = true;
      try {
        void reader.cancel().catch(() => {});
      } catch {
        /* already over */
      }
    },
  };
  listTransfers.add(list);
  try {
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (cut) throw new Error("the list stood still: let go of, a failed ask");
      if (done) break;
      if (value && value.byteLength > 0) {
        list.moved = true;
        chunks.push(value);
        total += value.byteLength;
        came?.(value.byteLength);
      }
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      out.set(c, off);
      off += c.byteLength;
    }
    return out;
  } finally {
    listTransfers.delete(list);
  }
};

const readResponseBytes = async (res: Response, generation = packGeneration, watched?: Transfer): Promise<Uint8Array> => {
  if (!res.body || typeof res.body.getReader !== "function") {
    // Read in one piece: nothing is seen of it on its way, so it cannot be told from one that stands still. Not watched.
    if (watched) audioTransfers.delete(watched);
    const ab = await res.arrayBuffer();
    if (ab.byteLength > 0 && generation === packGeneration) {
      progressReceived += ab.byteLength;
      emitProgress();
    }
    return new Uint8Array(ab);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength > 0) {
      if (watched) watched.moved = true;
      chunks.push(value);
      total += value.byteLength;
      if (generation === packGeneration) {
        progressReceived += value.byteLength;
        emitProgress();
      }
    }
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
};

const baseFromUrl = (url: string): string => {
  if (typeof window === "undefined") return "./";
  const envBase = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL;
  if (envBase) return normBase(envBase);
  try {
    const u = new URL(url, window.location.href);
    const idx = u.pathname.indexOf("/audio/");
    if (idx >= 0) return u.pathname.slice(0, idx + 1);
    const fidx = u.pathname.indexOf("/faces");
    if (fidx >= 0) return u.pathname.slice(0, fidx + 1);
  } catch {
    // ignore
  }
  return "./";
};

/**
 * B11616 (trial). How the asks of ONE request for the first faces file went: `word` is set at the first ask at
 * which the site itself answered (any status under 500, with a body that is a pack or not). One note is made per
 * request (getFacesRaw) and is reached only through that request's own promise and the closure of getFacesPack:
 * no other request, file, generation or reset can read or write it. Audio and every other ask pass none.
 */
type AskNote = { word: boolean };
const facesAskNotes = new WeakMap<Promise<Uint8Array | null>, AskNote>();

const fetchJsonSafe = async <T>(url: string, trackBytes = false, note?: AskNote): Promise<T | null> => {
  // B11697: a page that shut down for good starts no download, a first one or one asked again.
  if (pageShut) return null;
  try {
    const res = await fetch(url);
    if (note && res.status < 500) note.word = true;
    if (!res.ok) return null;
    if ((res.headers.get("content-type") ?? "").startsWith("text/html")) return null;
    if (!trackBytes) return (await res.json()) as T;
    const bytes = await readResponseBytes(res);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
};

const packsAvailable = (): boolean =>
  typeof document !== "undefined" && Boolean(document.querySelector('meta[name="vr-poker-packs"]'));

declare const __VR_POKER_EMBEDDED__: boolean;
const embedded = (): boolean => typeof __VR_POKER_EMBEDDED__ !== "undefined" && __VR_POKER_EMBEDDED__;
// Only the compact build packs the second set as well. A loose set keeps
// its original fetch order, with the table's effects ahead of the replies.
export const hasPackedOpening = (set: SetName): boolean => packsAvailable() && (set === "first" || embedded());
const usableManifest = (m: PackManifest | null): m is PackManifest =>
  m?.v === 1 && (!embedded() || (m.compact === true &&
    typeof m.faces === "string" && !!m.faces && typeof m.facesLater === "string" && !!m.facesLater &&
    typeof m.audioIndex === "string" && !!m.audioIndex && Array.isArray(m.audioPacks) && m.audioPacks.length > 0));

/**
 * B11417/B11455. How often the storage-free build asks for its pack manifest, in all, until the caches are
 * cleared: twice at once (as it always did), and once more, no sooner than MANIFEST_ASK_AGAIN_MS after, ONLY where
 * the last ask FAILED. The count is one for the page, whoever asks and however many ask at once.
 */
const MANIFEST_ASKS = 3;
const MANIFEST_ASK_AGAIN_MS = 4000;

/**
 * One ask for the pack manifest. `failed` is true only where the request itself failed and asking again may mend
 * it: the fetch threw (the network, a request the browser interrupted), the body was cut short, or the site
 * answered 5xx. What the site SAYS is not a failed ask and is never asked again for: 404, 410 and any other
 * answer that is not ok, the site's own page in the file's place, a body that is not JSON. (A manifest that reads
 * and that the build does not take, usableManifest, is the caller's to tell: it is not a failed ask either.)
 */
const askManifest = async (url: string): Promise<{ m: PackManifest | null; failed: boolean }> => {
  let res: Response;
  noteListAsk(url);
  try {
    res = await fetch(url);
  } catch {
    return { m: null, failed: true };
  }
  if (!res.ok) return { m: null, failed: res.status >= 500 };
  if ((res.headers.get("content-type") ?? "").startsWith("text/html")) return { m: null, failed: false };
  try {
    // B12760 (trial): read piece by piece where the browser gives it so, and let go of if it stands still.
    if (listStreams(res)) return { m: JSON.parse(new TextDecoder().decode(await readListBytes(res))) as PackManifest, failed: false };
    return { m: (await res.json()) as PackManifest, failed: false };
  } catch (e) {
    return { m: null, failed: !(e instanceof SyntaxError) };
  }
};

/** The count of the times the pack caches were cleared: work begun under an older count is let go (B11463). */
export const packsGeneration = (): number => packGeneration;

/**
 * B11463. The page shut down for good: a pagehide that does not keep the page (not `persisted`). From then on no
 * ask is made AGAIN for anything: not the manifest's second or third, not the sound start's (src/sound/index.ts).
 * A request the browser interrupts while the page lives is not this (it is a failed ask, asked again), and
 * neither is a pagehide of a page the browser keeps to bring back.
 */
let pageShut = false;
let shutHeardOn: unknown;
const shutdownListeners = new Set<() => void>();
export const watchPageShutdown = (): void => {
  const add = (globalThis as { addEventListener?: (type: string, heard: (e: { persisted?: boolean }) => void) => void }).addEventListener;
  if (typeof add !== "function" || add === shutHeardOn) return;
  shutHeardOn = add;
  add.call(globalThis, "pagehide", (e) => {
    if (e.persisted === true || pageShut) return;
    pageShut = true;
    const listeners = [...shutdownListeners];
    shutdownListeners.clear();
    for (const heard of listeners) heard();
  });
  // B11498/B11509 (trial). A page the browser kept and brings back whole (pageshow, persisted) after the manifest's
  // asks were all spent on a failure of the line: that failed answer is forgotten with its count and its wait, and
  // the NEXT request by a caller asks afresh, with the page's one budget once over (MANIFEST_ASKS). The pageshow
  // itself asks nothing and starts nothing. Never forgotten: a manifest that came; an ask on its way or a budget
  // not yet spent (a failure that lands after the pageshow waits for the next one); an answer the site itself
  // gave; an answer of a cleared generation. A page that shut down for good is not asked for again whatever is
  // told after. Two pageshows with no new spent failure between them give one fresh budget.
  add.call(globalThis, "pageshow", (e) => {
    if (e.persisted !== true || pageShut) return;
    for (const [b, p] of manifestLost) {
      if (manifestCache.get(b) !== p) continue;
      manifestCache.delete(b);
      manifestAsks.delete(b);
      manifestRetryAt.delete(b);
    }
    manifestLost.clear();
    // B11579 (trial): the same for a first faces pack lost to the line alone. Nothing is asked here.
    for (const [b, p] of facesLost) if (facesPackCache.get(b) === p) facesPackCache.delete(b);
    facesLost.clear();
    // B11524 (trial): the sound's loader is told too; it asks nothing here either (src/sound/loader.ts, broughtBack).
    for (const heard of [...broughtBackHeard]) heard();
  });
};
export const pageShutDown = (): boolean => pageShut;
/** A permanent exit can arrive while the first draw or a deferred download is still pending. */
export const onPageShutdown = (heard: () => void): (() => void) => {
  watchPageShutdown();
  if (pageShut) heard();
  else shutdownListeners.add(heard);
  return () => shutdownListeners.delete(heard);
};
/**
 * B11524 (trial). Who is told when a page the browser kept is brought back whole (pageshow, persisted) and has not
 * shut down for good. Told after the manifest's own forgetting, never on a pageshow that is no bringing back.
 * Cleared with the caches: what was told of a cleared generation is told no more.
 */
const broughtBackHeard = new Set<() => void>();
export const onPageBroughtBack = (heard: () => void): void => {
  watchPageShutdown();
  broughtBackHeard.add(heard);
};

export const getPackManifest = (base = "./"): Promise<PackManifest | null> => {
  if (!packsAvailable()) return Promise.resolve(null);
  const b = normBase(base);
  const hit = manifestCache.get(b);
  if (hit) return hit;
  const retryAt = manifestRetryAt.get(b);
  // B11697: the manifest's first ask too is not made by a page that shut down for good.
  if (pageShut || (retryAt !== undefined && performance.now() < retryAt)) return Promise.resolve(null);
  watchPageShutdown();
  const url = `${b}packs/manifest.json`;
  const ask = () => {
    manifestAsks.set(b, (manifestAsks.get(b) ?? 0) + 1);
    return askManifest(url);
  };
  const p: Promise<PackManifest | null> = ask().then(async (first) => {
    // An answer that comes after the caches were cleared is of a page that is gone: its work stops here. It asks
    // no more, it gives nothing, and it touches neither the count nor the wait of the asks made since.
    const stale = () => manifestCache.get(b) !== p;
    // The storage-free build asks once more at once for a manifest it cannot use (as it always did), whatever the
    // reason; the ask after the wait is one request.
    const last = usableManifest(first.m) || !embedded() || stale() || pageShut || retryAt !== undefined ? first : await ask();
    if (stale()) return null;
    // B11498/B11509 (trial): the site's own word, at any ask of this budget, is final for a pageshow too.
    if (!usableManifest(first.m) && !first.failed) manifestSaidNo.add(b);
    if (!usableManifest(last.m) && !last.failed) manifestSaidNo.add(b);
    if (!usableManifest(last.m)) {
      // Only a FAILED ask is asked again, and only until MANIFEST_ASKS: the storage-free build has no other way
      // to its sound and faces, so a manifest that did not COME is not kept as "no packs" for the page's life. A
      // manifest the site says it has not, or one that is not taken, is kept as none, as it always was. The
      // standalone site is as it was.
      if (embedded() && last.failed && (manifestAsks.get(b) ?? 0) < MANIFEST_ASKS) {
        manifestCache.delete(b);
        manifestRetryAt.set(b, performance.now() + MANIFEST_ASK_AGAIN_MS);
      } else if (last.failed && !manifestSaidNo.has(b)) {
        // B11498/B11509 (trial): the budget is spent on failures of the line alone. Kept as none, and marked.
        manifestLost.set(b, p);
      }
      return null;
    }
    manifestRetryAt.delete(b);
    noteExpectedTotal(last.m);
    return last.m;
  });
  manifestCache.set(b, p);
  return p;
};

// A failed manifest cannot turn the storage-free build into the loose-file
// build. Probe and discovery files are the only direct copies it keeps.
export const needsPacks = async (base: string): Promise<boolean> =>
  embedded() || !!(await getPackManifest(base))?.compact;

const fetchBytesSafe = async (url: string, reload = false, note?: AskNote, watch: boolean | "list" = false): Promise<Uint8Array | null> => {
  // B11697: a page that shut down for good starts no download, a first one or one asked again.
  if (pageShut) return null;
  const generation = packGeneration;
  // B12624 (trial): a sound pack's transfer can be stopped when it stands still (watchAudioPackStalls).
  const watched: Transfer | undefined = watch === true && typeof AbortController === "function" ? { stop: new AbortController(), moved: true, still: 0 } : undefined;
  if (watched) audioTransfers.add(watched);
  if (watch === "list") noteListAsk(url);
  try {
    const res = watched
      ? await fetch(url, reload ? { cache: "reload", signal: watched.stop.signal } : { signal: watched.stop.signal })
      : reload ? await fetch(url, { cache: "reload" }) : await fetch(url);
    if (watched) watched.moved = true;
    if (note && res.status < 500) note.word = true;
    if (!res.ok) return null;
    if ((res.headers.get("content-type") ?? "").toLowerCase().startsWith("text/html")) return null;
    // B12760 (trial): the list of what is in the packs, counted as the pack manifest is (readListBytes).
    if (watch === "list" && listStreams(res)) {
      return await readListBytes(res, (bytes) => {
        if (generation !== packGeneration) return;
        progressReceived += bytes;
        emitProgress();
      });
    }
    return await readResponseBytes(res, generation, watched);
  } catch {
    return null;
  } finally {
    if (watched) audioTransfers.delete(watched);
  }
};

const isRecord = (o: unknown): o is Record<string, unknown> =>
  !!o && typeof o === "object" && !Array.isArray(o);
const faceRowsValid = (p: FacesLaterPack | null): p is FacesLaterPack =>
  p?.v === 1 && isRecord(p.rows) && isRecord(p.sidecars);
const validFirstPack = (p: FacesPack | null): FacesPack | null =>
  faceRowsValid(p) && isRecord(p.index) && isRecord(p.index.rows) ? p : null;

const getFacesRaw = (base = "./"): Promise<Uint8Array | null> => {
  const b = normBase(base);
  const hit = facesRawCache.get(b);
  if (hit) return hit;
  const note: AskNote = { word: false };
  const p = getPackManifest(b).then((m) => (m?.faces ? fetchBytesSafe(`${b}${m.faces}`, false, note) : null));
  facesAskNotes.set(p, note);
  facesRawCache.set(b, p);
  return p;
};

export const getFacesPack = (base = "./"): Promise<FacesPack | null> => {
  const b = normBase(base);
  const hit = facesPackCache.get(b);
  if (hit) return hit;
  const raw = getFacesRaw(b);
  const p: Promise<FacesPack | null> = raw.then(async (bytes) => {
    if (facesRawCache.get(b) === raw) facesRawCache.delete(b);
    try {
      const first = bytes && validFirstPack(JSON.parse(new TextDecoder().decode(bytes)));
      if (first) return first;
    } catch {
      // A truncated response is retryable too.
    }
    // One shared retry, not one request per character or per line.
    if (facesPackCache.get(b) !== p) return null;
    const m = await getPackManifest(b);
    const note = facesAskNotes.get(raw);
    const pack = m?.compact && m.faces ? validFirstPack(await fetchJsonSafe<FacesPack>(`${b}${m.faces}`, true, note)) : null;
    if (!pack && facesPackCache.get(b) === p) {
      // B11579 (trial) A. Made with NO MANIFEST: this none is not kept. The next request of a caller goes to the
      // manifest again, which answers from its own keeping (a manifest the site says it has not is none for
      // good, there) and asks only what its own budget allows; no faces file is asked for with no manifest.
      if (!m) facesPackCache.delete(b);
      // B. The manifest whole, and no ask of THIS request for the pack's own file was answered by the site (each
      // one thrown or a 5xx): kept as none, as it always was, and marked for a pageshow (persisted) to forget.
      else if (m.compact && m.faces && note && !note.word) facesLost.set(b, p);
    }
    return pack;
  });
  facesPackCache.set(b, p);
  return p;
};

export const getFacesLaterPack = (base = "./"): Promise<FacesLaterPack | null> => {
  const b = normBase(base);
  const hit = facesLaterPackCache.get(b);
  if (hit) return hit;
  const p: Promise<FacesLaterPack | null> = getPackManifest(b).then(async (m) => {
    if (!m?.facesLater) return null;
    const data = await fetchJsonSafe<FacesLaterPack>(`${b}${m.facesLater}`);
    if (!faceRowsValid(data)) {
      // Evict failed fetch so a subsequent request tries again (B3191 (b)).
      if (facesLaterPackCache.get(b) === p) facesLaterPackCache.delete(b);
      return null;
    }
    return data;
  });
  facesLaterPackCache.set(b, p);
  return p;
};

// A compact build has no loose copy. Retry one interruption immediately, then
// at most once after 1 s and once per 4 s, only when asked. The sound loader
// limits the number of asks per file. Prefetch and every file in this pack
// share one promise and one cooldown; never cache a failed response as data.
const sharedAudio = <T>(
  cache: Map<string, Promise<T | null>>,
  key: string,
  load: (reload: boolean) => Promise<T | null>,
  told?: { noRequest?: boolean },
): Promise<T | null> => {
  const hit = cache.get(key);
  if (hit) return hit;
  const retryAt = audioRetryAt.get(key);
  // B11692: a page that shut down for good asks for no pack or index AGAIN (B11463's rule, as the
  // manifest's asks keep it): not at once after an interruption, and not when a wait is over.
  if (retryAt !== undefined && (pageShut || performance.now() < retryAt)) {
    // B13032 (trial): this ask, and no other, is told that nothing was asked of the site for it: its wait was
    // not over. A page that shut down is not such a wait.
    if (told && !pageShut) told.noRequest = true;
    return Promise.resolve(null);
  }
  const p: Promise<T | null> = load(retryAt !== undefined).then(async (first) => {
    if (cache.get(key) !== p) return null;
    const data = first ?? (retryAt === undefined && !pageShut ? await load(true) : null);
    if (cache.get(key) !== p) return null;
    if (data !== null) audioRetryAt.delete(key);
    else {
      cache.delete(key);
      audioRetryAt.set(key, performance.now() + (retryAt === undefined ? 1000 : 4000));
    }
    return data;
  });
  cache.set(key, p);
  return p;
};

// pack-assets writes consecutive, non-overlapping slices, without padding.
// Check the whole directory once, before prefetch or the first slice. A 200
// with just the first file is not a successful download of the pack.
const checkedIndex = (audioIndex: AudioPackIndex | null, m: PackManifest): CheckedIndex | null => {
  if (audioIndex?.v !== 1 || !isRecord(audioIndex.entries) || !Array.isArray(audioIndex.packs) || !audioIndex.packs.length ||
      !Array.isArray(m.audioPacks) || m.audioPacks.length !== audioIndex.packs.length ||
      audioIndex.packs.some((file, i) => typeof file !== "string" || !file || file !== m.audioPacks[i]) ||
      new Set(audioIndex.packs).size !== audioIndex.packs.length) return null;
  const n = audioIndex.firstLoadPacks;
  if (n !== undefined && (!Number.isSafeInteger(n) || n < 0 || n > audioIndex.packs.length)) return null;
  const opening = audioIndex.openingPacks;
  if (opening !== undefined && (!Number.isSafeInteger(opening) || opening < 0 || opening > (n ?? audioIndex.packs.length))) return null;
  const rows = audioIndex.packs.map(() => [] as [number, number, number][]);
  for (const entry of Object.values(audioIndex.entries)) {
    if (!Array.isArray(entry) || entry.length !== 3 || !entry.every(Number.isSafeInteger)) return null;
    const [i, offset, length] = entry;
    if (!rows[i] || offset < 0 || length <= 0 || !Number.isSafeInteger(offset + length)) return null;
    rows[i].push(entry);
  }
  const bytes = [];
  for (const [i, group] of rows.entries()) {
    let end = 0;
    for (const [, offset, length] of group.sort((a, b) => a[1] - b[1])) {
      if (offset !== end) return null;
      end += length;
    }
    const declared = m.sizes?.[audioIndex.packs[i]];
    if (!end || (declared !== undefined && end !== declared)) return null;
    bytes.push(end);
  }
  const checked: CheckedIndex = { ...audioIndex, bytes, counts: rows.map(group => group.length), purchaseKeys: new Map() };
  const hints = audioIndex.purchaseVoicePacks;
  if (Array.isArray(hints) && hints.length <= 2) {
    // Reuse the later-voice checks for the first-load boundary and for every
    // member's path and codec. A stale hint must never warm a music pack.
    for (const set of ["first", "second"] as const) {
      const groups = laterVoices(checked, set).filter(i => hints.includes(i));
      if (groups.length !== 1 || bytes[groups[0]] > 1024 * 1024) continue;
      const [i] = groups;
      checked.purchaseKeys.set(i, Object.keys(checked.entries).filter(key => checked.entries[key][0] === i));
    }
  }
  return checked;
};

const getAudioIndex = (base: string): Promise<CheckedIndex | null> => {
  const b = normBase(base);
  const generation = packGeneration;
  return sharedAudio(audioIndexCache, b, async (reload) => {
    const m = await getPackManifest(b);
    if (!m?.audioIndex || generation !== packGeneration) return null;
    const bytes = await fetchBytesSafe(`${b}${m.audioIndex}`, reload, undefined, "list");
    const declared = m.sizes?.[m.audioIndex];
    if (!bytes || (declared !== undefined && bytes.byteLength !== declared)) return null;
    try {
      return checkedIndex(JSON.parse(new TextDecoder().decode(bytes)), m);
    } catch {
      return null;
    }
  });
};

const getAudioPackBuf = (base: string, index: CheckedIndex, i: number, told?: { noRequest?: boolean }): Promise<ArrayBuffer | null> => {
  const packUrl = base + index.packs[i];
  const generation = packGeneration;
  return sharedAudio(audioPackBufCache, packUrl, async (reload) => {
    const bytes = await fetchBytesSafe(packUrl, reload, undefined, true);
    if (!bytes || bytes.byteLength !== index.bytes[i]) return null;
    if (!pageShut && generation === packGeneration) {
      const pending = audioPackBufCache.get(packUrl);
      if (pending) completeAudio.set(pending, index);
      for (const key of index.purchaseKeys.get(i) ?? []) residentPurchases.add(base + key);
    }
    return bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? (bytes.buffer as ArrayBuffer)
      : (bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  }, told);
};

/** Returns the repo-relative key (e.g. "audio/opus/voice/C1.01.ogg") for a URL if it lives under audio/. */
export const audioRelKey = (url: string): string | null => {
  const clean = url.split("?")[0].split("#")[0];
  const idx = clean.indexOf("audio/");
  return idx >= 0 ? clean.slice(idx) : null;
};

/** No acquisition, retries or decoding. Take the usual slice with fetchPackedAudio. */
export const isPurchaseAudioReady = (url: string): boolean => {
  if (pageShut || !residentPurchases.size || !packsAvailable()) return false;
  const key = audioRelKey(url);
  return !!key && residentPurchases.has(normBase(baseFromUrl(url)) + key);
};

/** Only a complete checked pack, never a transfer, retry or loose file. No acquisition. */
export const isPackedAudioReady = (url: string): boolean => {
  if (pageShut || !packsAvailable()) return false;
  const key = audioRelKey(url);
  if (!key) return false;
  const base = normBase(baseFromUrl(url));
  for (const [packUrl, pending] of audioPackBufCache) {
    const index = completeAudio.get(pending);
    const entry = index?.entries[key];
    if (index && Array.isArray(entry) && packUrl === base + index.packs[entry[0]]) return true;
  }
  return false;
};

/** B12362: only a distinct, known pack can cover a failed one. Consult the
 * verified directory already used by the failed request. Never start an
 * index fetch or another retry just to find out. */
export const hasSeparateAudioPack = async (url: string, other: string): Promise<boolean> => {
  const base = normBase(baseFromUrl(url));
  const key = audioRelKey(url);
  const alt = audioRelKey(other);
  if (!key || !alt || base !== normBase(baseFromUrl(other))) return false;
  const cached = audioIndexCache.get(base);
  if (!cached) return false;
  const index = await cached;
  if (!index || audioIndexCache.get(base) !== cached) return false;
  const a = index.entries[key], b = index.entries[alt];
  return Array.isArray(a) && Array.isArray(b) && a[0] !== b[0];
};

// The manifest and decoder probes are always separate. A missing binary
// pack on the embedded page must not lead to hundreds of requests for
// individual files which only the standalone game serves.
export const canFetchLooseAudio = async (url: string): Promise<boolean> => {
  const key = audioRelKey(url);
  if (!key || key === "audio/manifest.json" || /^audio\/[^/]+\/decode-test\./.test(key)) return true;
  return !(await needsPacks(baseFromUrl(url)));
};

/**
 * B12801 (trial). A probe file is always on the site as a file of its own, also where every other sound is in
 * packs only (the storage-free build, or a list of packs that says "compact": tools/build.mjs). There the loose
 * probe may stand in for a PACK that did not come, and for nothing else: when the list of what is in the packs is
 * not in hand (it failed, it is not there, it cannot be read, or the list of packs is so), no pack can be asked
 * for and no other loose file is on the site, so a start made on the loose probe would be a night with no sound
 * file at all. True in that case, for a probe file only. A page that names no packs, and a page whose packs are an
 * extra beside its loose files (not compact), answer false: they are as they were. It asks for no list of what is
 * in the packs: it reads what the ask just made left.
 */
export const probeStandsForNoPacks = async (url: string): Promise<boolean> => {
  const key = audioRelKey(url);
  if (!key || !/^audio\/[^/]+\/decode-test\./.test(key) || !packsAvailable()) return false;
  const base = baseFromUrl(url);
  if (!(await needsPacks(base))) return false;
  const asked = audioIndexCache.get(normBase(base));
  return !asked || !(await asked);
};

/** Facts about this ask only. A failed transfer starts a wait even for callers sharing that transfer. */
export interface AudioPackNotice {
  /** Only true when sharedAudio declined the ask without starting a request. */
  noRequest?: boolean;
  /** Earliest next request for this pack, in performance.now() milliseconds. */
  retryAtMs?: number;
}

/** Fetches a single audio file's bytes from its binary pack if present; otherwise returns null. */
export const fetchPackedAudio = async (url: string, told?: AudioPackNotice): Promise<ArrayBuffer | null> => {
  const key = audioRelKey(url);
  if (!key || key === "audio/manifest.json" || !packsAvailable()) return null;
  const base = baseFromUrl(url);
  const generation = packGeneration;
  const index = await getAudioIndex(base);
  if (!index || generation !== packGeneration) return null;
  const entry = index.entries[key];
  if (!Array.isArray(entry)) return null;
  const [packIdx, offset, length] = entry;
  const packRel = index.packs[packIdx];
  const packUrl = `${base}${packRel}`;
  const pending = getAudioPackBuf(base, index, packIdx, told);
  const buf = await pending;
  if (generation !== packGeneration) return null;
  if (!buf) {
    const retryAt = audioRetryAt.get(packUrl);
    if (told && !pageShut && retryAt !== undefined) told.retryAtMs = retryAt;
    return null;
  }
  const slice = buf.slice(offset, offset + length);
  if (releaseCompletedPacks && audioPackBufCache.get(packUrl) === pending) {
    let served = audioPackServedKeys.get(packUrl);
    if (!served) {
      served = new Set<string>();
      audioPackServedKeys.set(packUrl, served);
    }
    served.add(key);
    if (served.size >= index.counts[packIdx]) {
      for (const name of index.purchaseKeys.get(packIdx) ?? []) residentPurchases.delete(base + name);
      audioPackBufCache.delete(packUrl);
      audioPackServedKeys.delete(packUrl);
    }
  }
  return slice;
};

/** Number of audio pack ArrayBuffers currently retained in memory (for tests / B2939 (i)). */
export const getRetainedAudioPackCount = (): number => audioPackBufCache.size;

/** Enables or disables releasing completed audio pack buffers (for tests / A/B measurement). */
export const setReleaseCompletedPacks = (enabled: boolean): void => {
  releaseCompletedPacks = enabled;
};

// B12346: firstLoadPacks describes the primary set, not a position in the
// fallback set. A tier can split at a different file (or into more packs)
// in MP3. Match by the packed clip name, never by an offset into the list.
const deferredAudio = (idx: CheckedIndex, limit: number | undefined, set: SetName): number[] => {
  // The decoder already asked for pack zero. Do not race the opening with
  // later voices and effects. Older indexes have one room pack and one welcome.
  const last = limit ?? (idx.openingPacks ?? 2) - 1;
  const end = Math.min(idx.packs.length - 1, last, (idx.firstLoadPacks ?? idx.packs.length) - 1);
  if (set === "first") return Array.from({ length: end }, (_, i) => i + 1);
  const selected = new Set<number>();
  for (const [key, [i]] of Object.entries(idx.entries)) {
    if (!(i >= 1 && i <= end) || !key.startsWith("audio/opus/") || !key.endsWith(".ogg")) continue;
    const other = idx.entries[key.replace(/^audio\/opus\//, "audio/mp3/").replace(/\.ogg$/, ".mp3")];
    if (other) selected.add(other[0]);
  }
  return [...selected].sort((a, b) => a - b);
};

// A later voice can also be explicitly deferred, even in a pack of its
// own. Only the packer knows that distinction. Never guess on older builds,
// or trust a hint that would fetch music, a sidecar or the other decoder.
const laterVoices = (idx: CheckedIndex, set: SetName): number[] => {
  const start = idx.firstLoadPacks;
  if (start === undefined || !Array.isArray(idx.laterVoicePacks)) return [];
  const selected = new Set(idx.laterVoicePacks.filter(i =>
    Number.isSafeInteger(i) && i >= Math.max(1, start) && i < idx.packs.length));
  const voice = set === "first" ? /^audio\/opus\/voice\/.+\.ogg$/ : /^audio\/mp3\/voice\/.+\.mp3$/;
  for (const [key, [i]] of Object.entries(idx.entries)) {
    if (selected.has(i) && !voice.test(key)) selected.delete(i);
  }
  return [...selected].sort((a, b) => a - b);
};

/**
 * B3131 (1): Fetch raw faces and the selected decoder's opening audio.
 * "first-night" continues into the first-load packs, then the voice groups
 * that the live sound queue will request anyway once the first frame draws.
 * Face JSON parse and audio decode still wait until after firstDrawEnd.
 * The returned promise observes completion. The page never waits for it to draw.
 */
export const prefetchDeferredPacks = async (base = "./", maxAudioPackIndex?: number | "first-night", set: SetName | null = "first"): Promise<void> => {
  if (!packsAvailable()) return;
  const b = normBase(base);
  const faces = facesPackCache.has(b) ? undefined : getFacesRaw(b).then(() => {});
  const generation = packGeneration;
  const audio = set && getAudioIndex(b).then(async (idx) => {
    if (!idx || pageShut || generation !== packGeneration) return;
    const warm = (indices: number[]) => Promise.all(indices.map(i => getAudioPackBuf(b, idx, i)));
    // The biggest transfer must not compete with the welcome. The count
    // bounds the primary set; use the same clip mapping for split MP3 packs
    // and never start the same group twice. Old indexes without the count
    // keep their opening-only default rather than warming the whole night.
    if (maxAudioPackIndex === "first-night") {
      const opening = deferredAudio(idx, undefined, set);
      const welcomeReady = (await warm(opening)).every(Boolean);
      if (idx.firstLoadPacks === undefined || pageShut || generation !== packGeneration) return;
      // Start one selected group alongside the larger transfers, never ahead
      // of the welcome. A slow shop group cannot hold the other stories.
      const later = laterVoices(idx, set);
      const early = opening.length && welcomeReady ? later.filter(i => idx.purchaseKeys.has(i)) : [];
      const replies = warm(early).then(() => {});
      const rest = deferredAudio(idx, idx.firstLoadPacks - 1, set);
      await warm(rest.filter(i => !opening.includes(i)));
      if (pageShut || generation !== packGeneration) return;
      await Promise.all([replies, warm(later.filter(i => !rest.includes(i) && !early.includes(i)))]);
    } else {
      await warm(deferredAudio(idx, maxAudioPackIndex, set));
    }
  });
  await Promise.all([faces, audio]);
};

/** Clears in-memory pack caches (for tests). */
export const resetPackCaches = (): void => {
  packGeneration++;
  pageShut = false;
  manifestCache.clear();
  facesRawCache.clear();
  facesPackCache.clear();
  facesLaterPackCache.clear();
  audioIndexCache.clear();
  audioPackBufCache.clear();
  residentPurchases.clear();
  audioRetryAt.clear();
  manifestRetryAt.clear();
  manifestAsks.clear();
  manifestLost.clear();
  facesLost.clear();
  manifestSaidNo.clear();
  shutdownListeners.clear();
  broughtBackHeard.clear();
  audioPackServedKeys.clear();
  // B12760 (trial): the body of a list still on its way is let go of with what was cleared, as a pack is (below).
  for (const t of [...listTransfers]) {
    listTransfers.delete(t);
    t.stop();
  }
  listsLookedAt = null;
  listStoodStill = false;
  listLastAsked = "";
  listAsksMade.clear();
  // B12633 (the tester's finding): a pack still on its way belongs to what was cleared: let go of, not left open.
  // Its answer is dropped as before (the generation moved on), and nothing is asked again for it.
  for (const t of audioTransfers) {
    try {
      t.stop.abort();
    } catch {
      /* already over */
    }
  }
  audioTransfers.clear();
  stallLookedAt = null;
  releaseCompletedPacks = true;
  progressReceived = 0;
  progressExpected = 0;
  progressRoomFrac = 0;
  progressDecodeFrac = 0;
  progressMaxPct = 0;
};
