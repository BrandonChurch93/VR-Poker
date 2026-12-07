// B2821 (3): Runtime reader for build-time content-hashed face + audio packs.
// In production (dist/), dist/packs/manifest.json points to:
//   - packs/faces.<hash>.json (all face rows + index + laugh-sound sidecars in 1 request)
//   - packs/audio-index.<hash>.json + packs/audio-<n>.<hash>.bin (all .ogg audio in ~5 packs)
// In dev mode or unit tests without dist/packs/manifest.json, every function returns null
// so callers fall back seamlessly to individual file fetches.

export interface PackManifest {
  v: 1;
  commit: string;
  faces: string | null;
  audioIndex: string | null;
  audioPacks: string[];
}

export interface FacesPack {
  v: 1;
  index: unknown;
  rows: Record<string, unknown>;
  sidecars: Record<string, unknown>;
}

interface AudioPackIndex {
  v: 1;
  packs: string[];
  entries: Record<string, [number, number, number]>;
}

const normBase = (base: string): string => (base.endsWith("/") ? base : `${base}/`);

const manifestCache = new Map<string, Promise<PackManifest | null>>();
const facesPackCache = new Map<string, Promise<FacesPack | null>>();
const audioIndexCache = new Map<string, Promise<AudioPackIndex | null>>();
const audioPackBufCache = new Map<string, Promise<ArrayBuffer | null>>();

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

const fetchJsonSafe = async <T>(url: string): Promise<T | null> => {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    if ((res.headers.get("content-type") ?? "").startsWith("text/html")) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
};

const packsAvailable = (): boolean =>
  typeof document !== "undefined" && Boolean(document.querySelector('meta[name="vr-poker-packs"]'));

export const getPackManifest = (base = "./"): Promise<PackManifest | null> => {
  if (!packsAvailable()) return Promise.resolve(null);
  const b = normBase(base);
  const hit = manifestCache.get(b);
  if (hit) return hit;
  const p = fetchJsonSafe<PackManifest>(`${b}packs/manifest.json`).then((m) => (m && m.v === 1 ? m : null));
  manifestCache.set(b, p);
  return p;
};

export const getFacesPack = (base = "./"): Promise<FacesPack | null> => {
  const b = normBase(base);
  const hit = facesPackCache.get(b);
  if (hit) return hit;
  const p = getPackManifest(b).then((m) => (m?.faces ? fetchJsonSafe<FacesPack>(`${b}${m.faces}`) : null));
  facesPackCache.set(b, p);
  return p;
};

const getAudioIndex = (base: string): Promise<AudioPackIndex | null> => {
  const b = normBase(base);
  const hit = audioIndexCache.get(b);
  if (hit) return hit;
  const p = getPackManifest(b).then((m) => (m?.audioIndex ? fetchJsonSafe<AudioPackIndex>(`${b}${m.audioIndex}`) : null));
  audioIndexCache.set(b, p);
  return p;
};

const getAudioPackBuf = (packUrl: string): Promise<ArrayBuffer | null> => {
  const hit = audioPackBufCache.get(packUrl);
  if (hit) return hit;
  const p = fetch(packUrl)
    .then((res) => (res.ok && !(res.headers.get("content-type") ?? "").startsWith("text/html") ? res.arrayBuffer() : null))
    .catch(() => null);
  audioPackBufCache.set(packUrl, p);
  return p;
};

/** Returns the repo-relative key (e.g. "audio/opus/voice/C1.01.ogg") for a URL if it lives under audio/. */
export const audioRelKey = (url: string): string | null => {
  const clean = url.split("?")[0].split("#")[0];
  const idx = clean.indexOf("audio/");
  return idx >= 0 ? clean.slice(idx) : null;
};

/** Fetches a single audio file's bytes from its binary pack if present; otherwise returns null. */
export const fetchPackedAudio = async (url: string): Promise<ArrayBuffer | null> => {
  const key = audioRelKey(url);
  if (!key) return null;
  const base = baseFromUrl(url);
  const index = await getAudioIndex(base);
  if (!index) return null;
  const entry = index.entries[key];
  if (!entry) return null;
  const [packIdx, offset, length] = entry;
  const packRel = index.packs[packIdx];
  if (!packRel) return null;
  const buf = await getAudioPackBuf(`${base}${packRel}`);
  if (!buf || offset + length > buf.byteLength) return null;
  return buf.slice(offset, offset + length);
};

/** Clears in-memory pack caches (for tests). */
export const resetPackCaches = (): void => {
  manifestCache.clear();
  facesPackCache.clear();
  audioIndexCache.clear();
  audioPackBufCache.clear();
};
