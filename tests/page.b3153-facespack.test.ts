import { distForThisTree, distOfTree } from "../tools/lib/diststamp.mjs";
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { getFacesLaterPack, resetPackCaches } from "../src/core/packs";
import { readLaughSound } from "../src/faces/laugh-sound";
import { readPerformance } from "../src/faces/performance";
import {
  beginDeferredFaces,
  clearManifestCache,
  deferFaces,
  facesButtonReady,
  isFaceLineReady,
  loadFaceIndex,
  loadPerformance,
  loadPerformances,
} from "../src/faces/store";
import { isFirstNightLine, loadRank } from "../src/sound/loader";

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PUBLIC_FACES = path.join(ROOT, "public", "faces");
const PUBLIC_OPUS = path.join(ROOT, "public", "audio", "opus");

const walkJson = (dir: string): string[] => {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d: string) => {
    for (const name of fs.readdirSync(d).sort()) {
      const p = path.join(d, name);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".json")) out.push(p);
    }
  };
  walk(dir);
  return out;
};

// B4837: built anew also when the stamp beside dist is not the tree this runs on (before: only when a part was missing).
function ensureDist(): void {
  distForThisTree({
    root: ROOT,
    command: "VRP_SKIP_LOBBY_STILL=1 npm run build",
    present: () => fs.existsSync(path.join(DIST, "packs", "manifest.json")),
  });
}

describe("B3153 faces pack: trim dead sidecars + unused row metadata and split later-night rows", () => {
  // B4837: the gate stands in a hook too, so that a build anew is not counted against a case's limit (240 s, the
  // limit the building hooks of b2821, b3531, b3635 and b4045 have). The case below keeps its own gate line.
  beforeAll(() => {
    ensureDist();
  }, 240_000);

  // B4837: the folder these rows read is the tree's own. The stamp the build leaves beside dist names the commit
  // and the uncommitted changes it was built from; this row is red when that is not the tree it runs on.
  it("B4837: the dist these rows read was built from the tree they run on (its commit and its uncommitted changes, by the stamp beside dist)", () => {
    const read = distOfTree({ root: ROOT });
    expect(read.why).toBe("");
    expect(read.ok).toBe(true);
  });

  it("keeps opening voices, silent acts and valid laugh sidecars within 2.2 MB with full performance and sidecar parity", () => {
    ensureDist();
    const manifest = JSON.parse(fs.readFileSync(path.join(DIST, "packs", "manifest.json"), "utf8")) as {
      faces: string | null;
      facesLater?: string | null;
      sizes: Record<string, number>;
    };
    expect(manifest.faces).toBeTruthy();
    const facesPath = path.join(DIST, manifest.faces!);
    const facesBytes = fs.statSync(facesPath).size;

    const facesPack = JSON.parse(fs.readFileSync(facesPath, "utf8")) as {
      v: number;
      index: unknown;
      rows: Record<string, unknown>;
      sidecars: Record<string, unknown>;
    };

    const facesLaterPack = manifest.facesLater
      ? (JSON.parse(fs.readFileSync(path.join(DIST, manifest.facesLater), "utf8")) as {
          v: number;
          rows: Record<string, unknown>;
          sidecars: Record<string, unknown>;
        })
      : null;

    // 1. Pre-Sit-down pack size bound (5.01 MB before -> ~1.83 MB after).
    expect(facesBytes).toBeLessThanOrEqual(2_200_000);
    // 2. Later-night rows are split out into facesLater.
    expect(manifest.facesLater).toBeTruthy();
    expect(facesLaterPack).not.toBeNull();
    const rawIndex = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, "index.json"), "utf8"));
    for (const id of Object.keys(rawIndex.rows)) {
      const beforeSeat = loadRank(id, "line").stage === "button" || rawIndex.rows[id].silent === true;
      expect(id in facesPack.rows, id).toBe(beforeSeat);
      expect(id in facesLaterPack!.rows, id).toBe(!beforeSeat);
    }

    // 3. Every sidecar kept in faces/facesLater must be a valid laugh sidecar (0 dead sidecars).
    const allPackedSidecars: Record<string, unknown> = {
      ...facesPack.sidecars,
      ...(facesLaterPack?.sidecars ?? {}),
    };
    for (const [k, v] of Object.entries(allPackedSidecars)) {
      expect(readLaughSound(v), `dead sidecar kept: ${k}`).not.toBeNull();
    }

    // 4. Value-for-value parity across ALL 657 raw face rows.
    const allPackedRows: Record<string, unknown> = {
      ...facesPack.rows,
      ...(facesLaterPack?.rows ?? {}),
    };
    const rawFaceFiles = walkJson(PUBLIC_FACES).filter((f) => path.basename(f) !== "index.json");
    expect(Object.keys(allPackedRows).length).toBe(rawFaceFiles.length);
    for (const file of rawFaceFiles) {
      const id = path.basename(file, ".json");
      const rawPerf = readPerformance(JSON.parse(fs.readFileSync(file, "utf8")));
      const packedPerf = readPerformance(allPackedRows[id]);
      expect(packedPerf, `performance mismatch for ${id}`).toEqual(rawPerf);
    }

    // 5. Value-for-value parity across ALL 627 raw sidecars.
    const rawSidecarFiles = walkJson(PUBLIC_OPUS);
    for (const file of rawSidecarFiles) {
      const key = path.relative(path.join(ROOT, "public"), file).split(path.sep).join("/");
      const rawLaugh = readLaughSound(JSON.parse(fs.readFileSync(file, "utf8")));
      const packedLaugh = allPackedSidecars[key] ? readLaughSound(allPackedSidecars[key]) : null;
      expect(packedLaugh, `laugh sidecar mismatch for ${key}`).toEqual(rawLaugh);
    }

    console.log(
      `B3153 faces pack MEASURED: faces=${(facesBytes / 1e6).toFixed(2)}MB (${Object.keys(facesPack.rows).length} rows, ${Object.keys(facesPack.sidecars).length} sidecars), facesLater=${(fs.statSync(path.join(DIST, manifest.facesLater!)).size / 1e6).toFixed(2)}MB (${Object.keys(facesLaterPack!.rows).length} rows, ${Object.keys(facesLaterPack!.sidecars).length} sidecars), parity=${rawFaceFiles.length} rows + ${rawSidecarFiles.length} sidecars`,
    );
  });

  afterEach(() => {
    deferFaces(false);
    resetPackCaches();
    clearManifestCache();
    vi.unstubAllGlobals();
  });

  it("B3191 (a): a later-night face row asked for before faces-later arrives is served when it arrives, and no later-night line plays on a still face", async () => {
    const rawIndex = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, "index.json"), "utf8")) as {
      v: number;
      hz: number;
      stepHz: number;
      rows: Record<string, { man: string; silent: boolean; seconds: number; bytes: number; checked: boolean }>;
    };
    const firstId = Object.keys(rawIndex.rows).find((id) => isFirstNightLine(id))!;
    const laterId = Object.keys(rawIndex.rows).find((id) => !rawIndex.rows[id]!.silent && loadRank(id, "line").stage === "night")!;
    expect(firstId).toBeTruthy();
    expect(laterId).toBeTruthy();

    const firstRow = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, `${firstId}.json`), "utf8"));
    const laterRow = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, `${laterId}.json`), "utf8"));
    const expectedLaterPerf = readPerformance(laterRow);
    expect(expectedLaterPerf).not.toBeNull();

    const miniIndex = {
      v: rawIndex.v,
      hz: rawIndex.hz,
      stepHz: rawIndex.stepHz,
      rows: {
        [firstId]: rawIndex.rows[firstId],
        [laterId]: rawIndex.rows[laterId],
      },
    };

    vi.stubGlobal("document", {
      querySelector: (sel: string) => (sel.includes("vr-poker-packs") ? {} : null),
    });
    vi.stubGlobal("window", { location: { href: "http://localhost:4173/" } });

    let releaseLater!: () => void;
    const laterGate = new Promise<void>((resolve) => {
      releaseLater = resolve;
    });
    let laterFetchStarted = false;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.endsWith("packs/manifest.json")) {
          return new Response(
            JSON.stringify({
              v: 1,
              commit: "b3191",
              faces: "packs/faces.test.json",
              facesLater: "packs/faces-later.test.json",
              audioIndex: null,
              audioPacks: [],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/faces.test.json")) {
          return new Response(
            JSON.stringify({ v: 1, index: miniIndex, rows: { [firstId]: firstRow }, sidecars: {} }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/faces-later.test.json")) {
          laterFetchStarted = true;
          await laterGate;
          return new Response(
            JSON.stringify({ v: 1, rows: { [laterId]: laterRow }, sidecars: {} }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        return new Response("not found", { status: 404 });
      }),
    );

    deferFaces(true);
    await loadFaceIndex("/faces");
    const perfs = await loadPerformances({ url: "/faces", ids: [firstId, laterId] });

    const deferredRun = beginDeferredFaces();
    await facesButtonReady();

    // First-night row is ready for Sit down; later-night row is NOT ready while faces-later is in flight.
    expect(isFaceLineReady(firstId)).toBe(true);
    expect(isFaceLineReady(laterId)).toBe(false);
    expect(perfs.get(laterId)).toBeNull();

    // Ask for the later-night row BEFORE faces-later arrives: pending promise waits for arrival.
    const pendingLater = loadPerformance("/faces", laterId);
    await new Promise((r) => setTimeout(r, 0));
    expect(laterFetchStarted).toBe(true);
    // Still false while in flight -> talk cannot play the later-night line on a still face.
    expect(isFaceLineReady(laterId)).toBe(false);

    // Release faces-later -> pending request and deferred store both serve the exact Performance.
    releaseLater();
    const got = await pendingLater;
    expect(got).toEqual(expectedLaterPerf);
    await deferredRun;
    expect(isFaceLineReady(laterId)).toBe(true);
    expect(perfs.get(laterId)).toEqual(expectedLaterPerf);
  });

  it("B3191 (b): a failed fetch of faces-later does not mark later-night lines ready and is tried again until it succeeds", async () => {
    const rawIndex = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, "index.json"), "utf8")) as {
      v: number;
      hz: number;
      stepHz: number;
      rows: Record<string, { man: string; silent: boolean; seconds: number; bytes: number; checked: boolean }>;
    };
    const firstId = Object.keys(rawIndex.rows).find((id) => isFirstNightLine(id))!;
    const laterId = Object.keys(rawIndex.rows).find((id) => !rawIndex.rows[id]!.silent && loadRank(id, "line").stage === "night")!;
    const firstRow = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, `${firstId}.json`), "utf8"));
    const laterRow = JSON.parse(fs.readFileSync(path.join(PUBLIC_FACES, `${laterId}.json`), "utf8"));
    const expectedLaterPerf = readPerformance(laterRow);

    const miniIndex = {
      v: rawIndex.v,
      hz: rawIndex.hz,
      stepHz: rawIndex.stepHz,
      rows: {
        [firstId]: rawIndex.rows[firstId],
        [laterId]: rawIndex.rows[laterId],
      },
    };

    vi.stubGlobal("document", {
      querySelector: (sel: string) => (sel.includes("vr-poker-packs") ? {} : null),
    });
    vi.stubGlobal("window", { location: { href: "http://localhost:4173/" } });

    let laterAttempts = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.endsWith("packs/manifest.json")) {
          return new Response(
            JSON.stringify({
              v: 1,
              commit: "b3191",
              faces: "packs/faces.test.json",
              facesLater: "packs/faces-later.test.json",
              audioIndex: null,
              audioPacks: [],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/faces.test.json")) {
          return new Response(
            JSON.stringify({ v: 1, index: miniIndex, rows: { [firstId]: firstRow }, sidecars: {} }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/faces-later.test.json")) {
          laterAttempts++;
          if (laterAttempts === 1) {
            return new Response("service unavailable", { status: 503 });
          }
          return new Response(
            JSON.stringify({ v: 1, rows: { [laterId]: laterRow }, sidecars: {} }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        return new Response("not found", { status: 404 });
      }),
    );

    // 1. Direct getFacesLaterPack retry after failed first fetch.
    const firstTry = await getFacesLaterPack("/");
    expect(firstTry).toBeNull();
    expect(laterAttempts).toBe(1);
    const secondTry = await getFacesLaterPack("/");
    expect(secondTry).not.toBeNull();
    expect(laterAttempts).toBe(2);

    // 2. Full deferred-faces store flow: first fetch of faces-later fails (503) during beginDeferredFaces;
    //    later-night line MUST stay not-ready (never plays on a still face), and asking again retries and succeeds.
    resetPackCaches();
    laterAttempts = 0;
    deferFaces(true);
    await loadFaceIndex("/faces");
    const perfs = await loadPerformances({ url: "/faces", ids: [firstId, laterId] });

    await beginDeferredFaces();
    await facesButtonReady();
    expect(isFaceLineReady(firstId)).toBe(true);
    expect(laterAttempts).toBe(1);
    // Must NOT be marked ready after a failed faces-later fetch.
    expect(isFaceLineReady(laterId)).toBe(false);
    expect(perfs.get(laterId)).toBeNull();

    // Asking isFaceLineReady(laterId) triggers a coalesced retry; wait for the retry to settle.
    for (let i = 0; i < 40 && !isFaceLineReady(laterId); i++) {
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(laterAttempts).toBe(2);
    expect(isFaceLineReady(laterId)).toBe(true);
    expect(perfs.get(laterId)).toEqual(expectedLaterPerf);
  });
});
