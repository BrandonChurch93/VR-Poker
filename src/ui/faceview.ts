// The page side of ?mode=face (kit/14-FACES.md, section 9, "A viewer for people"; kit/REQUESTS.md, row 3).
// The viewer itself is the face player's (src/faces/viewer.ts, `mountFaceViewer`): it draws the head and
// carries its own panel (the man, the row, stepped or smooth, the sliders, "Play with sound"). This file
// reads the address, finds the viewer, mounts it and takes it down. It copies nothing of the viewer.
//
// The viewer's file is looked for when the page is built. Where src/faces/viewer.ts is not in the tree the
// page keeps what it did before (the live game with one sentence saying the mode is not built), and it
// switches on by itself in the first build that has the file.
import type { ShowcaseConfig } from "../core/config";
import { playOnly } from "../core/release";
import type { ManName } from "../game/events";

/** What the page hands the viewer: the signature of `mountFaceViewer` (src/faces/CONTRACT.md, section 9). */
export interface FaceViewerAsk {
  /** The element the viewer fills. */
  container: HTMLElement;
  config: ShowcaseConfig;
  man: ManName;
  /** The row to show first, or null. */
  lineId: string | null;
  stepped: boolean;
  /** The base of the site: the viewer reads `<url>faces/` and `<url>audio/` under it. */
  url: string;
  /** Where a man's head file is, without ".film.glb". The page gives `headPlace(url)`. */
  headUrl?: (man: ManName) => string;
  tier?: "rough" | "film";
}

/**
 * Where a man's shipped head file is, without ".film.glb" or ".rough.glb": `<url>assets/men/<man>-head`, all in
 * small letters. The kit's place (kit/14-FACES.md, section 3: "Exported to public/assets/men/"; ruling B91,
 * Dec 2, 6:50 AM MT). The file is written by the head's one command at the Look lock and not before.
 */
export const headPlace = (url: string): ((man: ManName) => string) => {
  const base = url.endsWith("/") ? url : `${url}/`;
  return (man) => `${base}assets/men/${man.toLowerCase()}-head`;
};

/** What the page uses of the mounted viewer. The viewer gives more (setLine, setMan, at, play ...). */
export interface MountedFaceViewer {
  ready?: Promise<void>;
  dispose(): void;
}

export interface FaceViewerModule {
  mountFaceViewer(ask: FaceViewerAsk): MountedFaceViewer;
}

export type FaceViewerLoader = () => Promise<FaceViewerModule>;

// Found at build time. An empty list where the file is not in the tree; nothing is fetched until it is asked.
const found = import.meta.glob("../faces/viewer.ts") as Record<string, () => Promise<unknown>>;

/** The viewer's loader, or null where src/faces/viewer.ts is not in this build. */
export const faceViewerLoader = (): FaceViewerLoader | null => {
  const load = Object.values(found)[0];
  return load ? (load as FaceViewerLoader) : null;
};

export const FACE_MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

export interface FaceAsk {
  man: ManName;
  lineId: string | null;
  stepped: boolean;
  /** What was repaired, one sentence each, for the console. */
  notes: string[];
}

/**
 * Reads ?mode=face&man=Sal&line=D1.79&stepped=1. `man`: Sal, Vince or Donnie in any case; left out, the
 * row's own speaker, else Sal. `line`: a row of the script (the address reader has repaired it already).
 * `stepped`: 1 (the default: the film is shown stepped) or 0 for smooth.
 */
export const readFaceAsk = (search: string, lineId: string | null, speakerOf: (lineId: string) => string | null): FaceAsk => {
  const params = new URLSearchParams(search);
  const notes: string[] = [];
  const given = params.get("man");
  const named = given === null ? null : (FACE_MEN.find((m) => m.toLowerCase() === given.trim().toLowerCase()) ?? null);
  const speaker = lineId ? speakerOf(lineId) : null;
  const own = FACE_MEN.find((m) => m === speaker) ?? null;
  if (given !== null && !named) notes.push(`VR Poker: man=${given} is not Sal, Vince or Donnie; ${own ?? "Sal"} is shown.`);
  const steppedGiven = params.get("stepped");
  if (steppedGiven !== null && steppedGiven !== "0" && steppedGiven !== "1") notes.push(`VR Poker: stepped=${steppedGiven} is not 0 or 1; the row is shown stepped.`);
  return { man: named ?? own ?? "Sal", lineId, stepped: steppedGiven !== "0", notes };
};

/** Mounts the viewer. The answer takes it down again (`dispose()`), on leaving the page. */
export const mountFace = async (load: FaceViewerLoader, ask: FaceViewerAsk): Promise<MountedFaceViewer> => {
  const { mountFaceViewer } = await load();
  const viewer = mountFaceViewer({
    container: ask.container, config: ask.config, man: ask.man, lineId: ask.lineId,
    stepped: ask.stepped, url: ask.url, headUrl: ask.headUrl ?? headPlace(ask.url),
    ...(playOnly() ? { tier: "rough" as const } : {}),
  });
  if (viewer.ready) await viewer.ready;
  return viewer;
};
