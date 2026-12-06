// THE GOING-OVER PACED BY THE WRISTS' WAY (the lead's B1456 (5), Dec 6, 2026): "the mix's first steps paced by
// the wrist's way, in drawn.ts, so that a cut lays no wrist step over 60 mm."
//
// Two kinds of rows. On an arm of one bone, made here: what the laying-out does (a fifth a step where that keeps
// the pace; a longer going-over where it does not; never longer than OVER_MOST_STEPS; a book without arms goes
// over in fifths as it always did). On the men's own body files: every sip of a man cut after each of its steps
// 0 to 12 by every other performance of his, drawn as the scene draws it (`showNow` of `performanceAt`), both
// wrists read off the bones: no step of a wrist over 60 mm that the going-over makes. A step the cutter's clip
// has over 60 mm by itself is the clip's and is not counted (so reads the holds' builder's walk too).
// The bar's own number is 60 (B843 (2)); nothing here is tuned toward it.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ManState } from "../src/core/world";
import { existsSync, readFileSync } from "node:fs";
import { armsFile, armsText, bodyFile, MEN_WITH_TABLES } from "../src/scenes/men/clipsteps.tool";
import { BLEND_STEPS, drawnAt, OVER_MOST_STEPS, WRIST_PACE_M, type Arms, type Book, type Drawn } from "../src/scenes/men/drawn";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";

const BAR_MM = 60;
const K = 4;

// ---------------------------------------------------------------------------------------------------------------
// An arm of one bone, 0.3 m long, turned about z. "home": still at 0 degrees. "far": 200 steps, still at
// `farDeg`. "go": 30 steps, from 0 degrees, `GO_DEG` more on each step (0.3 m * 9 degrees = 47 mm a step).
const ARM_M = 0.3;
const GO_DEG = 9;
const toy = (farDeg: number, withArms: boolean): Book => {
  const turn = (deg: number): number[] => [0, 0, Math.sin((deg * Math.PI) / 360), Math.cos((deg * Math.PI) / 360), 0, 0, 0, 1];
  const arms: Arms = { parent: [-1, -1], at: [[0, 0, 0], [0, 0, 0]], hands: [{ parent: 0, at: [0, ARM_M, 0] }, { parent: 1, at: [0, ARM_M, 0] }] };
  return {
    home: "home",
    nameOf: (start) => start.action,
    stepsOf: (name) => (name === "go" ? 30 : 200),
    ...(withArms ? { arms, armsOf: (name: string, step: number) => turn(name === "far" ? farDeg : name === "go" ? GO_DEG * step : 0) } : {}),
  };
};
const NAMES = new Set(["home", "far", "go"]);
const slice = (action: string, since: number, before: string): ManState =>
  ({ action, variant: 0, actionSince: since, lineId: null, lastLineId: null, lineSince: 0, lineAtStart: null, before: { action: before, variant: 0, since: 0, line: null }, befores: [{ action: before, variant: 0, since: 0, line: null }] }) as unknown as ManState;
/** The wrist of the toy's arm as a going-over's step is drawn, metres (mix.ts's rule on one bone about z: the angles add). */
const toyWrist = (d: Readonly<Drawn>, farDeg: number): [number, number] => {
  const own = d.name === "far" ? farDeg : d.name === "go" ? GO_DEG * d.step : 0;
  const o = d.over ?? d;
  const overDeg = o.name === "go" ? GO_DEG * o.step : o.name === "far" ? farDeg : 0;
  const deg = d.from && d.mix !== undefined && d.mix < 1 ? own + (1 - d.mix) * (farDeg - overDeg) : own;
  return [-ARM_M * Math.sin((deg * Math.PI) / 180), ARM_M * Math.cos((deg * Math.PI) / 180)];
};
const toyWalk = (book: Book, farDeg: number): { mixes: number[]; longestMm: number } => {
  const s = slice("go", 400, "far");
  const mixes: number[] = [];
  let was = toyWrist({ name: "far", step: 0, as: "PLAYS" } as Drawn, farDeg);
  let longest = 0;
  for (let j = 0; j < OVER_MOST_STEPS + 2; j++) {
    const d = drawnAt(book, s, 400 + j * K, K, NAMES);
    const p = toyWrist(d, farDeg);
    longest = Math.max(longest, Math.hypot(p[0] - was[0], p[1] - was[1]) * 1000);
    was = p;
    mixes.push(d.mix ?? 1);
  }
  return { mixes, longestMm: longest };
};

describe("the going-over paced by the wrists' way, on an arm of one bone (B1456 (5))", () => {
  it("a gap a fifth a step keeps under the pace goes over in fifths, as it always did", () => {
    // 10 degrees off: a fifth of it is 2 degrees, 10 mm, against the clip's 47 mm the other way round the same circle.
    const r = toyWalk(toy(-10, true), -10);
    expect(r.mixes.slice(0, BLEND_STEPS + 1).map((m) => Math.round(m * 100) / 100)).toEqual([0.2, 0.4, 0.6, 0.8, 1]);
    expect(r.longestMm).toBeLessThanOrEqual(BAR_MM);
  });
  it("a long gap the clip's own way: no step of the wrist over 60 mm, the going-over longer than 4 steps and no longer than the most", () => {
    // 60 degrees ahead of the clip's first pose: a fifth of it is 12 degrees, 63 mm, and the clip's own 9 degrees go the same way.
    const paced = toyWalk(toy(60, true), 60);
    const plain = toyWalk(toy(60, false), 60);
    console.log(`MEASURED on the arm of one bone, a gap of 60 degrees the clip's own way: in fifths the wrist's longest step ${plain.longestMm.toFixed(1)} mm; paced ${paced.longestMm.toFixed(1)} mm, mixes ${paced.mixes.map((m) => m.toFixed(2)).join(" ")}`);
    expect(plain.longestMm, "the row reads nothing unless fifths alone go over the bar here").toBeGreaterThan(BAR_MM);
    expect(paced.longestMm).toBeLessThanOrEqual(BAR_MM);
    const steps = paced.mixes.findIndex((m) => m >= 1);
    expect(steps).toBeGreaterThan(BLEND_STEPS);
    expect(steps).toBeLessThan(OVER_MOST_STEPS);
    for (let j = 1; j < paced.mixes.length; j++) expect(paced.mixes[j]!).toBeGreaterThanOrEqual(paced.mixes[j - 1]!);
  });
  it("a book that does not know the arms goes over in fifths", () => {
    const r = toyWalk(toy(60, false), 60);
    expect(r.mixes.slice(0, BLEND_STEPS + 1).map((m) => Math.round(m * 100) / 100)).toEqual([0.2, 0.4, 0.6, 0.8, 1]);
  });
  it("the pace is the bar's own number", () => {
    expect(WRIST_PACE_M * 1000).toBe(BAR_MM);
  });
});

// ---------------------------------------------------------------------------------------------------------------
type Played = typeof vince;
const MEN = [
  { who: "vince", played: vince as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, tier: string) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier } as never); seatVince(m, config); return m; } },
  { who: "donnie", played: donnie as unknown as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations } as never); seatDonnie(m, config); return m; } },
] as const;

interface Over { sip: string; cut: number; cutter: string; hand: string; mm: number; at: string }

interface Walk { pairs: number; over: Over[]; longest: Over; longestSteps: number; longestOf: string }
/** `paced` false: the same walk with the book's arms taken away for its length, so that the going-over is in fifths as it was. */
const walk = async (who: (typeof MEN)[number], tier: "rough" | "film", paced: boolean): Promise<Walk> => {
  const book = who.played.BOOK as { arms?: Arms };
  const arms = book.arms;
  if (!paced) book.arms = undefined;
  try {
    return await walkNow(who, tier);
  } finally {
    book.arms = arms;
  }
};
const walkNow = async (who: (typeof MEN)[number], tier: "rough" | "film"): Promise<Walk> => {
  const b = await parseGlb(bodyFile(who.who, tier));
  const man = who.join(b as never, tier) as unknown as { root: THREE.Object3D; showNow(d: unknown): void; pose(name: string, step: number): void };
  const P = who.played;
  const hands = ["hand_L", "hand_R"].map((n) => man.root.getObjectByName(n)!);
  const read = (): THREE.Vector3[] => {
    man.root.updateMatrixWorld(true);
    return hands.map((h) => h.getWorldPosition(new THREE.Vector3()));
  };
  const T0 = 1000;
  const none = { lineId: null, lastLineId: null, lineSince: 0, lineAtStart: null };
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  const cutters: { action: string; variant: number; name: string }[] = [{ action: "idle", variant: 0, name: "his rest" }];
  const seen = new Set<string>();
  for (const action of Object.keys(P.PART_OF)) {
    if (action === "idle" || action === "sip") continue;
    for (let v = 0; v < 4; v++) {
      const p = P.playedFor(action, v, P.CLIP_NAMES);
      if (!p.name || seen.has(p.name)) continue;
      seen.add(p.name);
      cutters.push({ action, variant: v, name: p.name });
    }
  }
  const over: Over[] = [];
  let longest: Over = { sip: "", cut: 0, cutter: "", hand: "", mm: 0, at: "" };
  let pairs = 0, longestSteps = 0, longestOf = "";
  for (const sip of sips) {
    const sipStart = { action: "sip", variant: sip.variant, since: T0, line: null, lineSince: 0 };
    for (let c = 0; c <= 12; c++) {
      for (const cut of cutters) {
        pairs += 1;
        man.showNow(P.performanceAt({ ...none, action: "sip", variant: sip.variant, actionSince: T0 } as never, T0 + c * K, K, P.CLIP_NAMES));
        let was = read();
        const since = T0 + (c + 1) * K;
        const s1 = { ...none, action: cut.action, variant: cut.variant, actionSince: since, before: sipStart, befores: [sipStart] };
        let mixedSteps = 0;
        for (let j = 0; j < OVER_MOST_STEPS + 8; j++) {
          const d = P.performanceAt(s1 as never, since + j * K, K, P.CLIP_NAMES) as Drawn;
          man.showNow(d);
          const now = read();
          const mm = now.map((p, i) => p.distanceTo(was[i]!) * 1000);
          was = now;
          if (d.mix === undefined && d.name !== sip.name) break;
          if (d.mix !== undefined) mixedSteps += 1;
          let own = [0, 0];
          if (d.name === cut.name && d.step > 0) {
            man.pose(d.name, d.step - 1);
            const a = read();
            man.pose(d.name, d.step);
            const e = read();
            own = a.map((p, i) => p.distanceTo(e[i]!) * 1000);
            man.showNow(d);
          }
          mm.forEach((x, i) => {
            if (own[i]! > BAR_MM) return;
            const row: Over = { sip: sip.name, cut: c, cutter: cut.name, hand: i === 0 ? "left" : "right", mm: x, at: `${j} steps in, ${d.name} step ${d.step}${d.mix !== undefined ? `, mix ${d.mix.toFixed(2)}` : ""}, the clip's own step ${own[i]!.toFixed(1)} mm` };
            if (x > BAR_MM) over.push(row);
            if (x > longest.mm) longest = row;
          });
        }
        if (mixedSteps > longestSteps) {
          longestSteps = mixedSteps;
          longestOf = `${sip.name} after its step ${c} by ${cut.name}`;
        }
      }
    }
  }
  return { pairs, over, longest, longestSteps, longestOf };
};

describe("the arms' table the pacing reads (src/scenes/<man>/built/arms.json)", () => {
  it("each man's is what his body's files give (made by the tool, not typed by hand; B1123: made again with any change of a clip)", async () => {
    for (const man of MEN_WITH_TABLES) {
      expect(existsSync(bodyFile(man, "rough")), `${man}: the rough body file`).toBe(true);
      const now = await armsText(man);
      expect(readFileSync(armsFile(man), "utf8") === now, `${man}: src/scenes/${man}/built/arms.json against npx tsx src/scenes/men/clipsteps.tool.ts`).toBe(true);
      const apart = (JSON.parse(now) as { filmApart: { parts: number; of: string } | null }).filmApart;
      console.log(`MEASURED ${man}: the film body file's arms stand at most ${apart?.parts} parts of 100000 of a turn's number off the rough one's (${apart?.of})`);
    }
  });
});

/** The pairs (a sip, its step, a cutter) with a step of that wrist over the bar. */
const pairsOver = (w: Walk, hand: string, sip?: string): number => new Set(w.over.filter((o) => o.hand === hand && (!sip || o.sip === sip)).map((o) => `${o.sip}|${o.cut}|${o.cutter}`)).size;
const longestOf = (w: Walk, hand: string): number => w.over.filter((o) => o.hand === hand).reduce((m, o) => Math.max(m, o.mm), 0);

describe("a cut of a sip against 60 mm a wrist step (B1456 (5)): the men's own body files, both wrists", () => {
  for (const who of MEN) {
    for (const tier of ["rough", "film"] as const) {
      it(`${who.who}, ${tier}: every sip of his cut after each of its steps 0 to 12 by every other performance of his`, async () => {
        const fifths = await walk(who, tier, false);
        const r = await walk(who, tier, true);
        const say = (w: Walk): string =>
          ["left", "right"].map((h) => `${h} wrist ${pairsOver(w, h)} pairs (${w.over.filter((o) => o.hand === h).length} steps, the longest ${longestOf(w, h).toFixed(1)} mm)`).join(", ");
        console.log(
          `MEASURED ${who.who} ${tier}: ${r.pairs} pairs of a sip's step and a cutter. Pairs with a wrist step over ${BAR_MM} mm that the going-over makes: in fifths ${say(fifths)}; paced ${say(r)}` +
            `. Paced, the longest step ${r.longest.mm.toFixed(2)} mm (${r.longest.hand} wrist, ${r.longest.sip} after its step ${r.longest.cut} by ${r.longest.cutter}: ${r.longest.at})` +
            `; the longest going-over ${r.longestSteps} puppet steps = ${r.longestSteps * K} ticks (${r.longestOf}); in fifths ${fifths.longestSteps} steps`,
        );
        // The bar the lead set (B1456 (5)): the holds' builder's walk, Vince's right wrist over his first sip: 0 pairs of 338.
        if (who.who === "vince") {
          const sip1 = "vince.action.sip.1";
          console.log(`MEASURED vince ${tier}, the right wrist over ${sip1} alone (the walk of the bar): pairs over ${BAR_MM} mm in fifths ${pairsOver(fifths, "right", sip1)}, paced ${pairsOver(r, "right", sip1)}`);
          expect(pairsOver(fifths, "right", sip1), "the row reads nothing unless fifths alone go over the bar").toBeGreaterThan(0);
          expect(pairsOver(r, "right", sip1), `pairs of 338 with a right wrist step over ${BAR_MM} mm`).toBe(0);
        }
        // Everywhere else the count is said and held to this: the pacing leaves no wrist of his with more pairs over than fifths did.
        for (const h of ["left", "right"]) expect(pairsOver(r, h), `${h} wrist: pairs over ${BAR_MM} mm, paced against in fifths`).toBeLessThanOrEqual(pairsOver(fifths, h));
        expect(r.longestSteps).toBeLessThanOrEqual(OVER_MOST_STEPS);
      });
    }
  }
});
