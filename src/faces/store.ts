// FETCHING PERFORMANCE FILES (browser). public/faces/<row id>.json and public/faces/index.json are
// the pipeline's (pipeline/faces/FORMAT.md). A row with no file, or with a file this player cannot
// read, is kept as null: it then plays with a resting mouth (CONTRACT, section 5).
import { readLaughSound } from "./laugh-sound";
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

const join = (url: string, file: string) => `${url.replace(/\/$/, "")}/${file}`;

/** The index of all rows, or null when it is not there yet. */
export const loadFaceIndex = async (url: string): Promise<FaceIndex | null> => {
  try {
    const answer = await fetch(join(url, "index.json"));
    if (!answer.ok) return null;
    return (await answer.json()) as FaceIndex;
  } catch {
    return null;
  }
};

/** One row's performance, or null. For wordless rows, attaches `bursts` + `level30` when shipped beside the voice file (B613, B622). */
export const loadPerformance = async (url: string, id: string): Promise<Performance | null> => {
  try {
    const answer = await fetch(join(url, `${id}.json`));
    if (!answer.ok) return null;
    const perf = readPerformance(await answer.json());
    if (!perf) return null;
    if (perf.words.length === 0 || id.startsWith("F1.") || id.includes(".r") || id === "C6.21") {
      const base = url.replace(/\/?faces\/?$/, "");
      for (const fmt of ["opus", "mp3"]) {
        try {
          const sa = await fetch(`${base}/audio/${fmt}/voice/${id}.json`);
          if (sa.ok) {
            const ls = readLaughSound(await sa.json());
            if (ls) {
              perf.sound = ls;
              break;
            }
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
export const loadPerformances = async (options: { url: string; ids: readonly string[] }): Promise<Performances> => {
  const held = new Map<string, Performance | null>();
  await Promise.all([...new Set(options.ids)].map(async (id) => held.set(id, await loadPerformance(options.url, id))));
  return {
    get: (id) => (id ? (held.get(id) ?? null) : null),
    missing: [...held.entries()].filter(([, p]) => p === null).map(([id]) => id),
  };
};
