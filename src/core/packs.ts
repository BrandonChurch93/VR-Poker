// B2821 (3): Runtime reader for build-time content-hashed face + audio packs.
// In production (dist/), dist/packs/manifest.json points to:
//   - packs/faces.<hash>.json (all face rows + index + laugh-sound sidecars in 1 request)
//   - packs/audio-index.<hash>.json + packs/audio-<n>.<hash>.bin (both sets on the embedded page)
// In dev mode or unit tests without dist/packs/manifest.json, every function returns null
// so callers fall back seamlessly to individual file fetches.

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
  entries: Record<string, [number, number, number]>;
}

interface CheckedIndex extends AudioPackIndex {
  bytes: number[];
  counts: number[];
}

const normBase = (base: string): string => (base.endsWith("/") ? base : `${base}/`);

const manifestCache = new Map<string, Promise<PackManifest | null>>();
const facesRawCache = new Map<string, Promise<Uint8Array | null>>();
const facesPackCache = new Map<string, Promise<FacesPack | null>>();
const facesLaterPackCache = new Map<string, Promise<FacesLaterPack | null>>();
const audioIndexCache = new Map<string, Promise<CheckedIndex | null>>();
const audioPackBufCache = new Map<string, Promise<ArrayBuffer | null>>();
const audioRetryAt = new Map<string, number>();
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

const readResponseBytes = async (res: Response, generation = packGeneration): Promise<Uint8Array> => {
  if (!res.body || typeof res.body.getReader !== "function") {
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

const fetchJsonSafe = async <T>(url: string, trackBytes = false): Promise<T | null> => {
  try {
    const res = await fetch(url);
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
const usableManifest = (m: PackManifest | null): m is PackManifest =>
  m?.v === 1 && (!embedded() || (m.compact === true &&
    typeof m.faces === "string" && !!m.faces && typeof m.facesLater === "string" && !!m.facesLater &&
    typeof m.audioIndex === "string" && !!m.audioIndex && Array.isArray(m.audioPacks) && m.audioPacks.length > 0));

export const getPackManifest = (base = "./"): Promise<PackManifest | null> => {
  if (!packsAvailable()) return Promise.resolve(null);
  const b = normBase(base);
  const hit = manifestCache.get(b);
  if (hit) return hit;
  const url = `${b}packs/manifest.json`;
  const p = fetchJsonSafe<PackManifest>(url).then(async (first) => {
    const m = usableManifest(first) || !embedded() ? first : await fetchJsonSafe<PackManifest>(url);
    if (!usableManifest(m)) return null;
    noteExpectedTotal(m);
    return m;
  });
  manifestCache.set(b, p);
  return p;
};

// A failed manifest cannot turn the storage-free build into the loose-file
// build. Probe and discovery files are the only direct copies it keeps.
export const needsPacks = async (base: string): Promise<boolean> =>
  embedded() || !!(await getPackManifest(base))?.compact;

const fetchBytesSafe = async (url: string, reload = false): Promise<Uint8Array | null> => {
  const generation = packGeneration;
  try {
    const res = reload ? await fetch(url, { cache: "reload" }) : await fetch(url);
    if (!res.ok) return null;
    if ((res.headers.get("content-type") ?? "").toLowerCase().startsWith("text/html")) return null;
    return await readResponseBytes(res, generation);
  } catch {
    return null;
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
  const p = getPackManifest(b).then((m) => (m?.faces ? fetchBytesSafe(`${b}${m.faces}`) : null));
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
    return m?.compact && m.faces ? validFirstPack(await fetchJsonSafe<FacesPack>(`${b}${m.faces}`, true)) : null;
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
): Promise<T | null> => {
  const hit = cache.get(key);
  if (hit) return hit;
  const retryAt = audioRetryAt.get(key);
  if (retryAt !== undefined && performance.now() < retryAt) return Promise.resolve(null);
  const p: Promise<T | null> = load(retryAt !== undefined).then(async (first) => {
    if (cache.get(key) !== p) return null;
    const data = first ?? (retryAt === undefined ? await load(true) : null);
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
const checkedIndex = (raw: AudioPackIndex | null, m: PackManifest): CheckedIndex | null => {
  if (raw?.v !== 1 || !isRecord(raw.entries) || !Array.isArray(raw.packs) || !raw.packs.length ||
      !Array.isArray(m.audioPacks) || m.audioPacks.length !== raw.packs.length ||
      raw.packs.some((file, i) => typeof file !== "string" || !file || file !== m.audioPacks[i]) ||
      new Set(raw.packs).size !== raw.packs.length) return null;
  const n = raw.firstLoadPacks;
  if (n !== undefined && (!Number.isSafeInteger(n) || n < 0 || n > raw.packs.length)) return null;
  const rows = raw.packs.map(() => [] as [number, number, number][]);
  for (const entry of Object.values(raw.entries)) {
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
    const declared = m.sizes?.[raw.packs[i]];
    if (!end || (declared !== undefined && end !== declared)) return null;
    bytes.push(end);
  }
  return { ...raw, bytes, counts: rows.map(group => group.length) };
};

const getAudioIndex = (base: string): Promise<CheckedIndex | null> => {
  const b = normBase(base);
  const generation = packGeneration;
  return sharedAudio(audioIndexCache, b, async (reload) => {
    const m = await getPackManifest(b);
    if (!m?.audioIndex || generation !== packGeneration) return null;
    const bytes = await fetchBytesSafe(`${b}${m.audioIndex}`, reload);
    const declared = m.sizes?.[m.audioIndex];
    if (!bytes || (declared !== undefined && bytes.byteLength !== declared)) return null;
    try {
      return checkedIndex(JSON.parse(new TextDecoder().decode(bytes)), m);
    } catch {
      return null;
    }
  });
};

const getAudioPackBuf = (packUrl: string, expected: number): Promise<ArrayBuffer | null> =>
  sharedAudio(audioPackBufCache, packUrl, async (reload) => {
    const bytes = await fetchBytesSafe(packUrl, reload);
    if (!bytes || bytes.byteLength !== expected) return null;
    return bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
      ? (bytes.buffer as ArrayBuffer)
      : (bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  });

/** Returns the repo-relative key (e.g. "audio/opus/voice/C1.01.ogg") for a URL if it lives under audio/. */
export const audioRelKey = (url: string): string | null => {
  const clean = url.split("?")[0].split("#")[0];
  const idx = clean.indexOf("audio/");
  return idx >= 0 ? clean.slice(idx) : null;
};

// The manifest and decoder probes are always separate. A missing binary
// pack on the embedded page must not lead to hundreds of requests for
// individual files which only the standalone game serves.
export const canFetchLooseAudio = async (url: string): Promise<boolean> => {
  const key = audioRelKey(url);
  if (!key || key === "audio/manifest.json" || /^audio\/[^/]+\/decode-test\./.test(key)) return true;
  return !(await needsPacks(baseFromUrl(url)));
};

/** Fetches a single audio file's bytes from its binary pack if present; otherwise returns null. */
export const fetchPackedAudio = async (url: string): Promise<ArrayBuffer | null> => {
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
  const pending = getAudioPackBuf(packUrl, index.bytes[packIdx]);
  const buf = await pending;
  if (!buf || generation !== packGeneration) return null;
  const slice = buf.slice(offset, offset + length);
  if (releaseCompletedPacks && audioPackBufCache.get(packUrl) === pending) {
    let served = audioPackServedKeys.get(packUrl);
    if (!served) {
      served = new Set<string>();
      audioPackServedKeys.set(packUrl, served);
    }
    served.add(key);
    if (served.size >= index.counts[packIdx]) {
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

/**
 * B3131 (1): Begins fetching the raw faces pack and button-gate audio packs (audio-1..audio-3)
 * once first-frame network requests have finished, keeping the wire busy during first-frame
 * shader compile/draw while JSON parse and audio decode still wait until after firstDrawEnd.
 */
export const prefetchDeferredPacks = (base = "./", maxAudioPackIndex = 3): void => {
  if (!packsAvailable()) return;
  const b = normBase(base);
  if (!facesPackCache.has(b)) void getFacesRaw(b);
  const generation = packGeneration;
  void getAudioIndex(b).then((idx) => {
    if (!idx || generation !== packGeneration) return;
    const end = Math.min(idx.packs.length - 1, maxAudioPackIndex, (idx.firstLoadPacks ?? idx.packs.length) - 1);
    for (let i = 1; i <= end; i++) {
      const packRel = idx.packs[i];
      if (packRel) void getAudioPackBuf(`${b}${packRel}`, idx.bytes[i]);
    }
  });
};

/** Clears in-memory pack caches (for tests). */
export const resetPackCaches = (): void => {
  packGeneration++;
  manifestCache.clear();
  facesRawCache.clear();
  facesPackCache.clear();
  facesLaterPackCache.clear();
  audioIndexCache.clear();
  audioPackBufCache.clear();
  audioRetryAt.clear();
  audioPackServedKeys.clear();
  releaseCompletedPacks = true;
  progressReceived = 0;
  progressExpected = 0;
  progressRoomFrac = 0;
  progressDecodeFrac = 0;
  progressMaxPct = 0;
};
