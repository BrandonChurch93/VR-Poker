// Bar (b) on the drawn head (ruling B1298 (3), Dec 5, 2026; method from B1291-mouth-vs-sound.md).
// On the rows of the two review pieces (`review.hand` seed 27, and `night.later` seed 1987 with
// `peanut.in_glass` at tick 60), deforms each speaker's rough head (`public/assets/men/<man>-head.rough.glb`)
// with `faceAt` + `deformMesh` and measures `dMouthOpenMm` with `tests/faces.sheet-reader.ts`.
// Bar (b): each word's opening starts no more than 147 ms late or 187 ms early relative to the sound's
// word start (`public/audio/manifest.json`), and its closing ends no more than 187 ms late or 147 ms early
// relative to the sound's word end.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt, type WorldTake } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { readPerformance } from "../src/faces/performance";
import type { Performance } from "../src/faces/types";
import type { ManName } from "../src/game/events";
import { readTheList } from "../src/sound/testing/listread";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

type HeadPictureReader = ReturnType<typeof loadHeadPictureReader>;

const START_LATE_MAX = 0.147;
const START_EARLY_MAX = -0.187;
const END_LATE_MAX = 0.187;
const END_EARLY_MAX = -0.147;

const EPS_MM = 0.3;
const MIN_MOVE_MM = 1.0;
const NEAR_SEC = 0.134;
const PAD_TICKS = 45;
const HZ = config.clock.tickHz;

interface SoundWord {
  w: string;
  start: number;
  end: number;
}
interface ManifestItem {
  timing?: { passed?: boolean; words?: SoundWord[] };
}

const manifest = JSON.parse(readFileSync(resolve("public/audio/manifest.json"), "utf8")) as {
  items: Record<string, ManifestItem>;
};

const perfCache = new Map<string, Performance | null>();
const perfOf = (id: string | null | undefined): Performance | null => {
  if (!id) return null;
  if (!perfCache.has(id)) {
    let p: Performance | null = null;
    try {
      p = readPerformance(JSON.parse(readFileSync(resolve(`public/faces/${id}.json`), "utf8")), () => {});
    } catch {
      p = null;
    }
    perfCache.set(id, p);
  }
  return perfCache.get(id) ?? null;
};

const readerCache = new Map<ManName, HeadPictureReader>();
const readerOf = (man: ManName): HeadPictureReader => {
  let rd = readerCache.get(man);
  if (!rd) {
    rd = loadHeadPictureReader(resolve(`public/assets/men/${man.toLowerCase()}-head.rough.glb`));
    readerCache.set(man, rd);
  }
  return rd;
};

function findRuns(openings: number[]): { ons: number[]; offs: number[] } {
  const pts: [number, number][] = [[0, openings[0]!]];
  for (let k = 1; k < openings.length; k++) {
    if (Math.abs(openings[k]! - pts[pts.length - 1]![1]) > EPS_MM) {
      pts.push([k, openings[k]!]);
    }
  }
  const ons: number[] = [];
  const offs: number[] = [];
  let j = 1;
  while (j < pts.length) {
    const up = pts[j]![1] > pts[j - 1]![1];
    const j0 = j;
    while (j + 1 < pts.length && (pts[j + 1]![1] > pts[j]![1]) === up) {
      j++;
    }
    const move = Math.abs(pts[j]![1] - pts[j0 - 1]![1]);
    if (move >= MIN_MOVE_MM) {
      if (up) ons.push(pts[j0]![0]);
      else offs.push(pts[j]![0]);
    }
    j++;
  }
  return { ons, offs };
}

interface SpokenRow {
  lineId: string;
  speaker: ManName;
  startTick: number;
  endTick: number;
}

function measureTake(name: string, take: WorldTake): {
  rowsRead: number;
  wordsTotal: number;
  startsRead: number;
  endsRead: number;
  minStartMs: number;
  maxStartMs: number;
  minEndMs: number;
  maxEndMs: number;
  failures: string[];
} {
  const rows: SpokenRow[] = [];
  const seen = new Set<string>();
  for (const [, talk] of take.slices.talk as [number, { speaking?: SpokenRow[] }][]) {
    for (const s of talk.speaking ?? []) {
      const k = `${s.lineId}@${s.startTick}`;
      if (seen.has(k)) continue;
      seen.add(k);
      if (s.speaker !== "Sal" && s.speaker !== "Vince" && s.speaker !== "Donnie") continue;
      rows.push({ lineId: s.lineId, speaker: s.speaker, startTick: s.startTick, endTick: s.endTick });
    }
  }

  let rowsRead = 0;
  let wordsTotal = 0;
  let startsRead = 0;
  let endsRead = 0;
  let minStart = Infinity;
  let maxStart = -Infinity;
  let minEnd = Infinity;
  let maxEnd = -Infinity;
  const failures: string[] = [];

  for (const r of rows) {
    const snd = take.sound.find((e) => e.id === r.lineId && Math.abs(e.tick - r.startTick) <= 120);
    const words = manifest.items[r.lineId]?.timing?.words;
    const p = perfOf(r.lineId);
    if (!snd || !words?.length || !p?.words || p.words.length !== words.length) continue;

    rowsRead++;
    const from = Math.max(0, r.startTick - take.startTick - PAD_TICKS);
    const to = Math.min(take.ticks, r.endTick - take.startTick + PAD_TICKS);
    const rd = readerOf(r.speaker);
    const ticks: number[] = [];
    const openings: number[] = [];
    let lastKey = "";
    let lastOpen = 0;

    for (let t = from; t <= to; t++) {
      const world = worldAt(take, t);
      const m = world.men[r.speaker];
      const face = faceAt({
        man: r.speaker,
        world,
        tick: world.tick,
        config,
        performance: perfOf(m.lineId),
        lastPerformance: perfOf(m.lastLineId),
        stepped: false,
      });
      const sh = face.shapes as Record<string, number>;
      const key = JSON.stringify(sh);
      if (key !== lastKey) {
        lastOpen = rd.measureMouth(deformMesh(rd.head, sh)).dMouthOpenMm;
        lastKey = key;
      }
      ticks.push(t + take.startTick);
      openings.push(lastOpen);
    }

    const { ons, offs } = findRuns(openings);
    const ts = (k: number) => (ticks[k]! - snd.tick) / HZ;

    for (let i = 0; i < words.length; i++) {
      const w = words[i]!;
      const pw = p.words[i]!;
      wordsTotal++;
      const a = pw[0] / p.hz + (r.startTick - snd.tick) / HZ;
      const b = pw[1] / p.hz + (r.startTick - snd.tick) / HZ;

      let bestOn: number | null = null;
      let bestOnDist = Infinity;
      for (const k of ons) {
        const d = Math.abs(ts(k) - a);
        if (d <= NEAR_SEC + 1e-9 && d < bestOnDist) {
          bestOnDist = d;
          bestOn = k;
        }
      }
      if (bestOn !== null) {
        const dStart = ts(bestOn) - w.start;
        startsRead++;
        if (dStart < minStart) minStart = dStart;
        if (dStart > maxStart) maxStart = dStart;
        if (dStart > START_LATE_MAX + 1e-9 || dStart < START_EARLY_MAX - 1e-9) {
          failures.push(`${name} ${r.lineId} (${r.speaker}) "${w.w}" start ${Math.round(dStart * 1000)} ms (bar -187..+147 ms)`);
        }
      }

      let bestOff: number | null = null;
      let bestOffDist = Infinity;
      for (const k of offs) {
        const d = Math.abs(ts(k) - b);
        if (d <= NEAR_SEC + 1e-9 && d < bestOffDist) {
          bestOffDist = d;
          bestOff = k;
        }
      }
      if (bestOff !== null) {
        const dEnd = ts(bestOff) - w.end;
        endsRead++;
        if (dEnd < minEnd) minEnd = dEnd;
        if (dEnd > maxEnd) maxEnd = dEnd;
        if (dEnd > END_LATE_MAX + 1e-9 || dEnd < END_EARLY_MAX - 1e-9) {
          failures.push(`${name} ${r.lineId} (${r.speaker}) "${w.w}" end ${Math.round(dEnd * 1000)} ms (bar -147..+187 ms)`);
        }
      }
    }
  }

  return {
    rowsRead,
    wordsTotal,
    startsRead,
    endsRead,
    minStartMs: Math.round(minStart * 1000),
    maxStartMs: Math.round(maxStart * 1000),
    minEndMs: Math.round(minEnd * 1000),
    maxEndMs: Math.round(maxEnd * 1000),
    failures,
  };
}

describe("bar (b): mouth opening on the drawn rough heads against the sound's words (B1298 (3))", () => {
  // The takes are made as the page makes them: the sound's list is read first, so every line lasts its voice
  // file's length and the words' times are the list's (the lead's B2770 (4), B2771). It is read before any take
  // is made and cannot be undone in a process.
  beforeAll(async () => {
    await readTheList();
  });

  it("review.hand (seed 27): every detected word start in [-187, +147] ms and end in [-147, +187] ms", () => {
    const take = makeWorldTake({ preset: "review.hand", seed: 27 });
    const res = measureTake("review.hand", take);
    console.log(
      `MEASURED B1298(3) review.hand: ${res.rowsRead} rows, ${res.wordsTotal} words, starts ${res.startsRead} (${res.minStartMs}..${res.maxStartMs} ms), ends ${res.endsRead} (${res.minEndMs}..${res.maxEndMs} ms), failures ${res.failures.length}`,
    );
    expect(res.rowsRead).toBeGreaterThan(0);
    expect(res.startsRead).toBeGreaterThan(0);
    expect(res.endsRead).toBeGreaterThan(0);
    expect(res.failures).toEqual([]);
  }, 60_000);

  it("peanut.in_glass (night.later seed 1987): every detected word start in [-187, +147] ms and end in [-147, +187] ms", () => {
    const take = makeWorldTake({
      preset: "night.later",
      seed: 1987,
      ticks: 2700,
      script: [{ tick: 60, moves: [{ do: "thing", name: "peanut.in_glass", man: "Sal" }] }],
    });
    const res = measureTake("peanut.in_glass", take);
    console.log(
      `MEASURED B1298(3) peanut.in_glass: ${res.rowsRead} rows, ${res.wordsTotal} words, starts ${res.startsRead} (${res.minStartMs}..${res.maxStartMs} ms), ends ${res.endsRead} (${res.minEndMs}..${res.maxEndMs} ms), failures ${res.failures.length}`,
    );
    expect(res.rowsRead).toBeGreaterThan(0);
    expect(res.startsRead).toBeGreaterThan(0);
    expect(res.endsRead).toBeGreaterThan(0);
    expect(res.failures).toEqual([]);
  }, 60_000);
});
