// FETCHING PERFORMANCE FILES (browser). public/faces/<row id>.json and public/faces/index.json are
// the pipeline's (pipeline/faces/FORMAT.md). A row with no file, or with a file this player cannot
// read, is kept as null: it then plays with a resting mouth (CONTRACT, section 5).
import { giveActFile } from "./acts";
import { gestureOwners } from "./gesture-cue";
import { installGesturePairs, rememberPulse } from "./gesture-pulse";
import { bindPrivateList, exactPulse, privateFaces, privateList } from "../sound/gesture-private";
import { sound } from "../sound";
import { speechReserved } from "../sound/wordless-reservation";
import { sirenStartTick } from "../talk/system";
import { loadRank } from "../sound/loader";
import { getFacesLaterPack, getFacesPack, needsPacks } from "../core/packs";
import { readManifest, setFolder, type Manifest, type SetName } from "../sound/manifest";
import { BREATH_EXHALE_ROW_IDS, isBreathSidecar, readLaughSound } from "./laugh-sound";
import { readPerformance } from "./performance";
import type { Performance } from "./types";

export interface FaceIndex {
  v: number;
  hz: number;
  stepHz: number;
  rows: Record<string, { man: string; silent: boolean; seconds: number; bytes: number; checked: boolean }>;
}

export interface Performances {
  /** The performance of a row, or null when the row has none (or the id is null). */
  get(id: string | null | undefined): Performance | null;
  /** The rows asked for that have no file that can be played. */
  missing: string[];
}

export interface LoadPerformanceOptions {
  /** Shipped sound manifest; defaults to the page sound's loaded manifest or one cached fetch of `<base>/audio/manifest.json`. */
  manifest?: Manifest | null;
  /** Active sound set played by the page (`"first"` or `"second"`); defaults to `sound.started()?.set` then the manifest's first available set. */
  set?: SetName | null;
}

const join = (url: string, file: string) => `${url.replace(/\/$/, "")}/${file}`;
const pulseId = /^(F1\.\d{2})\.([0-9a-f]{64})$/;

const baseOf = (facesUrl: string): string => {
  const base = facesUrl.replace(/\/?faces\/?$/, "");
  if (base) return `${base.replace(/\/$/, "")}/`;
  return facesUrl.startsWith("/") ? "/" : "./";
};

const manifestUrlFor = (facesUrl: string): string => `${baseOf(facesUrl)}audio/manifest.json`;

const manifestCache = new Map<string, Promise<Manifest | null>>();

const fetchManifestOnce = (manifestUrl: string): Promise<Manifest | null> => {
  const hit = manifestCache.get(manifestUrl);
  if (hit) return hit;
  const p = (async () => {
    try {
      const res = await fetch(manifestUrl);
      if (!res.ok) return null;
      const raw = await res.json();
      const { manifest } = readManifest(raw);
      bindPrivateList(manifest, raw);
      return manifest;
    } catch {
      return null;
    }
  })();
  manifestCache.set(manifestUrl, p);
  return p;
};

/** Clears the cached manifest fetch map (for tests). */
export const clearManifestCache = (): void => {
  manifestCache.clear();
};

const resolveManifestAndSet = async (
  facesUrl: string,
  options?: LoadPerformanceOptions,
): Promise<{ manifest: Manifest | null; setName: SetName | null; manifestUrl: string }> => {
  const manifestUrl = manifestUrlFor(facesUrl);
  let manifest: Manifest | null = options && "manifest" in options ? (options.manifest ?? null) : null;
  if (!(options && "manifest" in options)) {
    const loaderManifest = sound.parts().loader?.manifest();
    if (loaderManifest && Object.keys(loaderManifest.items).length > 0) {
      manifest = loaderManifest;
    } else {
      manifest = await fetchManifestOnce(manifestUrl);
    }
  }
  const requestedSet = options && "set" in options ? (options.set ?? null) : sound.started()?.set ?? null;
  const setName: SetName | null =
    requestedSet && manifest?.sets[requestedSet]
      ? requestedSet
      : manifest?.sets.first
        ? "first"
        : manifest?.sets.second
          ? "second"
          : null;
  return { manifest, setName, manifestUrl };
};

/**
 * Live-page deferral (B2200 (2)): when enabled before the first drawn frame, `loadFaceIndex` and
 * `loadPerformances` return immediately without fetching `faces/index.json` or `faces/*.json`.
 * `beginDeferredFaces()` starts those fetches after the first frame is drawn; `isFaceLineReady`
 * stays false for every row whose face file is not yet in so no speaking row starts ahead of its face.
 */
let facesDeferred = false;
let deferredUrl: string | null = null;
let deferredIndex: FaceIndex | null = null;
let deferredIndexDone = false;
let deferredHeld = new Map<string, Performance | null>();
let deferredRun: Promise<void> | null = null;
let deferredButtonReady: Promise<void> = Promise.resolve();
let resolveDeferredButton: (() => void) | null = null;
let rejectDeferredButton: ((error: Error) => void) | null = null;
let deferredNightIds = new Set<string>();
let deferredNightRetryFn: (() => Promise<void>) | null = null;
let deferredNightRetryInFlight: Promise<void> | null = null;

export const deferFaces = (on: boolean): void => {
  installGesturePairs();
  facesDeferred = on;
  deferredUrl = null;
  deferredIndex = null;
  deferredIndexDone = false;
  deferredHeld = new Map<string, Performance | null>();
  deferredRun = null;
  deferredNightIds = new Set<string>();
  deferredNightRetryFn = null;
  deferredNightRetryInFlight = null;
  resolveDeferredButton?.();
  resolveDeferredButton = null;
  rejectDeferredButton = null;
  if (on) {
    deferredButtonReady = new Promise<void>((resolve, reject) => {
      resolveDeferredButton = resolve;
      rejectDeferredButton = reject;
    });
    // The first draw may finish before the page subscribes.
    void deferredButtonReady.catch(() => {});
  } else {
    deferredButtonReady = Promise.resolve();
  }
};

/** Resolves when the button's share of deferred face files is in (B2250 (3)). Immediately resolved when deferral is off. */
export const facesButtonReady = (): Promise<void> => (facesDeferred ? deferredButtonReady : Promise.resolve());

const loadNightOnce = (load: () => Promise<void>): Promise<void> => {
  const flight = load().finally(() => {
    // A previous scene can still have a request in the air after deferFaces resets it.
    if (deferredNightRetryInFlight === flight) deferredNightRetryInFlight = null;
  });
  deferredNightRetryInFlight = flight;
  return flight;
};

/** True when a line's face file is ready (or the line has no face file, or deferral is off). */
export const isFaceLineReady = (lineId: string): boolean => {
  if (!facesDeferred) return true;
  if (!deferredIndexDone) return false;
  if (!deferredIndex || !(lineId in deferredIndex.rows)) return true;
  if (deferredHeld.has(lineId)) return true;
  if (deferredNightRetryFn && !deferredNightRetryInFlight && deferredNightIds.has(lineId)) {
    void loadNightOnce(deferredNightRetryFn);
  }
  return false;
};

/** Begins fetching `faces/index.json` and all listed `faces/*.json` in night order (button's share first, B2250 (3)). */
export const beginDeferredFaces = (): Promise<void> => {
  if (!facesDeferred || !deferredUrl) {
    resolveDeferredButton?.();
    resolveDeferredButton = null;
    rejectDeferredButton = null;
    return Promise.resolve();
  }
  if (deferredRun) return deferredRun;
  const url = deferredUrl;
  const held = deferredHeld;
  const finishButton = () => {
    if (held !== deferredHeld) return;
    resolveDeferredButton?.();
    resolveDeferredButton = null;
    rejectDeferredButton = null;
  };
  const failButton = () => {
    if (held !== deferredHeld) return;
    rejectDeferredButton?.(new Error("The first set of character performances could not be loaded."));
    rejectDeferredButton = null;
    resolveDeferredButton = null;
  };
  const fetchBatch = async (ids: readonly string[]) => {
    const workers = Math.min(8, ids.length);
    let cursor = 0;
    await Promise.all(
      Array.from({ length: workers }, async () => {
        while (held === deferredHeld && cursor < ids.length) {
          const id = ids[cursor++]!;
          const perf = await loadPerformance(url, id);
          if (perf || !packedOnly) held.set(id, perf);
        }
      }),
    );
  };
  let packedOnly = false;
  deferredRun = (async () => {
    const base = baseOf(url);
    const [pack, required] = await Promise.all([getFacesPack(base), needsPacks(base)]);
    if (held !== deferredHeld) return;
    packedOnly = required;
    if (!pack && required) {
      // No individual rows exist on this host. An index alone cannot make
      // the characters ready. Let the lobby show its failed-start state.
      failButton();
      return;
    }
    let index: FaceIndex | null = pack ? (pack.index as FaceIndex) : null;
    if (!index) {
      try {
        const answer = await fetch(join(url, "index.json"));
        if (answer.ok) index = (await answer.json()) as FaceIndex;
      } catch {
        index = null;
      }
    }
    if (held !== deferredHeld) return;
    deferredIndex = index;
    deferredIndexDone = true;
    if (!index) {
      finishButton();
      return;
    }
    // loadRank includes the welcome back even though it is not first-night dialogue.
    // Match pack-assets: sight gags and tells can start on the first deal.
    // They have no voice to wait for, even when their script block is late.
    const entries = Object.entries(index.rows).map(([id, row]) => ({
      id, order: row?.silent === true || pulseId.test(id) ? { stage: "button", rank: 1 } : loadRank(id, "line"),
    }));
    entries.sort((a, b) => a.order.rank - b.order.rank);
    const buttonIds = entries.filter((e) => e.order.stage === "button").map((e) => e.id);
    const nightIds = entries.filter((e) => e.order.stage !== "button").map((e) => e.id);
    // A missing optional cut leaves its canonical act alone. Never let a
    // later-night retry introduce a pulse after the game has started.
    const mandatory = buttonIds.filter(id => !pulseId.test(id));
    if (required && (!mandatory.length || mandatory.some((id) => !pack?.rows[id]))) {
      failButton();
      return;
    }
    deferredNightIds = new Set(nightIds);
    const loadNightBatch = async (): Promise<void> => {
      if (pack) {
        const later = await getFacesLaterPack(base);
        // If faces-later failed to fetch, leave nightIds absent from `held` so isFaceLineReady stays false and retries (B3191 (b)).
        if (!later || held !== deferredHeld) return;
      }
      const missing = nightIds.filter((id) => !held.has(id));
      if (missing.length > 0) await fetchBatch(missing);
    };
    deferredNightRetryFn = loadNightBatch;
    await fetchBatch(buttonIds);
    if (held !== deferredHeld) return;
    if (required && mandatory.some((id) => !held.has(id))) {
      failButton();
      return;
    }
    const bound = await boundPulseList(url, held);
    if (held !== deferredHeld) return;
    installGesturePairs(held, bound);
    finishButton();
    await loadNightOnce(loadNightBatch);
  })();
  return deferredRun;
};

/** The index of all rows, or null when it is not there yet. */
export const loadFaceIndex = async (url: string): Promise<FaceIndex | null> => {
  if (facesDeferred) {
    deferredUrl = url;
    return { v: 1, hz: 60, stepHz: 15, rows: {} };
  }
  const pack = await getFacesPack(baseOf(url));
  if (pack?.index) return pack.index as FaceIndex;
  try {
    const answer = await fetch(join(url, "index.json"));
    if (!answer.ok) return null;
    return (await answer.json()) as FaceIndex;
  } catch {
    return null;
  }
};

/**
 * One row's performance, or null. For wordless rows, attaches `bursts` + `level30` when shipped
 * beside the voice file (B613, B622) — asking only for ids held by `manifest.items` and only in
 * the single set the page plays (B920 (2)).
 */
export const loadPerformance = async (url: string, id: string, options?: LoadPerformanceOptions): Promise<Performance | null> => {
  try {
    const base = baseOf(url);
    const pack = await getFacesPack(base);
    let laterPack: Awaited<ReturnType<typeof getFacesLaterPack>> = null;
    let raw: unknown = null;
    if (pack) {
      raw = pack.rows[id] ?? null;
      if (raw === null && !pulseId.test(id)) {
        laterPack = await getFacesLaterPack(base);
        raw = laterPack?.rows[id] ?? null;
      }
    } else {
      if (await needsPacks(base)) return null;
      const answer = await fetch(join(url, `${id}.json`));
      if (!answer.ok) return null;
      raw = await answer.json();
    }
    const perf = readPerformance(raw);
    if (!perf || (id.startsWith("F1.") && perf.id !== id)) return null;
    // perform.mjs already baked this exact cut into the mouth curves.
    // Ordinary scene loads never consult a decoder, sidecar or sound list.
    const pulse = pulseId.exec(id);
    if (pulse) {
      const [, stem, cut] = pulse;
      const row = raw as { made?: { sound?: string }; timing?: { file?: string }; silent?: boolean };
      if (row.silent !== false || perf.kind !== "sound" || !gestureOwners.has(stem) ||
          gestureOwners.get(stem) !== perf.man || perf.words.length || perf.timing.from !== "pulses" ||
          row.made?.sound !== cut.slice(0, 16) || row.timing?.file !== "public/audio/opus/voice/" + id + ".json" ||
          !Number.isFinite(perf.seconds) || !(perf.seconds > 0) || !Number.isFinite(perf.hz) ||
          perf.frames !== Math.round(perf.seconds * perf.hz) + 1) return null;
      // B16823's offline checker supplies both explicitly to inspect the
      // corresponding sidecar. It is never part of drawing this row.
      if (!options?.manifest || !options.set) {
        if (privateFaces.some(a => a.alias === id) && await exactPulse(id, raw)) rememberPulse(perf);
        return perf;
      }
    }
    giveActFile(perf);
    if (perf.silent) return perf;
    if (perf.words.length === 0 || id.startsWith("F1.") || id.includes(".r") || id === "C6.21") {
      const { manifest, setName, manifestUrl } = await resolveManifestAndSet(url, options);
      const item = manifest?.items[pulse?.[1] ?? id];
      const set = setName && manifest ? manifest.sets[setName] : undefined;
      const file = item?.pieces[0]?.file;
      if (pulse && file !== "voice/" + id) return null;
      if (item && set && file) {
        try {
          const sidecarUrl = `${setFolder(set, manifestUrl)}/${file}.json`;
          let rawSidecar: unknown = null;
          if (pack) {
            const idx = sidecarUrl.indexOf("audio/");
            const key = idx >= 0 ? sidecarUrl.slice(idx) : sidecarUrl;
            rawSidecar = pack.sidecars[key] ?? laterPack?.sidecars[key] ?? null;
          } else {
            const sa = await fetch(sidecarUrl);
            if (sa.ok) rawSidecar = await sa.json();
          }
          if (rawSidecar && (pulse || (!BREATH_EXHALE_ROW_IDS.has(id) && !isBreathSidecar(rawSidecar)))) {
            const ls = readLaughSound(rawSidecar);
            if (ls) perf.sound = ls;
          }
        } catch {
          // optional sidecar
        }
      }
    }
    return perf;
  } catch {
    return null;
  }
};

/** Fetches the performances of the rows a scene may say (`url` is the folder: "<base>faces"). */
export const loadPerformances = async (options: {
  url: string;
  ids: readonly string[];
  manifest?: Manifest | null;
  set?: SetName | null;
}): Promise<Performances> => {
  if (facesDeferred) {
    deferredUrl = options.url;
    const held = deferredHeld;
    return {
      get: (id) => (id ? (held.get(id) ?? null) : null),
      get missing() {
        return [...held.entries()].filter(([, p]) => p === null).map(([id]) => id);
      },
    };
  }
  const held = new Map<string, Performance | null>();
  const perfOpts: LoadPerformanceOptions = {};
  if ("manifest" in options) perfOpts.manifest = options.manifest;
  if ("set" in options) perfOpts.set = options.set;
  await Promise.all([...new Set(options.ids)].map(async (id) => held.set(id, await loadPerformance(options.url, id, perfOpts))));
  installGesturePairs(held, await boundPulseList(options.url, held, perfOpts));
  return {
    get: (id) => (id ? (held.get(id) ?? null) : null),
    missing: [...held.entries()].filter(([, p]) => p === null).map(([id]) => id),
  };
};

// No candidate alias, no extra request. One list, independent of probe
// and decoder outcomes, even on an audio-free page.
async function boundPulseList(url: string, held: Map<string, Performance | null>, options?: LoadPerformanceOptions) {
  if (!privateFaces.some(a => held.get(a.alias))) return;
  const { manifest } = await resolveManifestAndSet(url, options);
  return manifest && await privateList(manifest)
    ? { list: manifest, reserve: speechReserved, siren: sirenStartTick } : undefined;
}
