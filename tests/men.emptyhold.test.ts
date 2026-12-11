// THE HOLD'S POINT WITH THE HAND EMPTY, ON THE SIP'S OWN STEPS AFTER A CUT (the lead's B3218 (4) (b), Dec 7, 2026:
// "Vince's empty hold's point 65.3 mm, a row red first").
//
// WHERE THE 65.3 mm WAS READ. On a trial that is on no commit (the lead's B2792 (F): a cut sip whose glass is stood
// down and whose steps are then walked with the hand empty), by a scratch copy of the tool: sip.2 cut after step
// 23, drawn step 17 after the cut, on sip.2 step 48, the hold's point (the body's node `<man>_hold_R`, where the
// glass sits in his hand) 65.3 mm from the drawn step before, his wrist inside 60 mm. This file reads the same
// thing on the code that is committed, so the number has a row before any trial of it lands.
//
// WHAT IS READ. The man as the page draws him (the stage of tests/men.moneyfar.test.ts: seed 2's night at its
// first ticks, the look handed through `heldLookPoint`), at two looks: the look whose shoulders' yaw at rest is
// nearest 0, and the far look (Vince -20, Donnie 20). Every sip, cut after each of its steps, by the first variant
// of every action of kind game, react or business. After the cut, each drawn step that is still one of the sip's
// own steps and on which the glass is not in his hand (`holdsGlassAt` false: the way home with the hand empty):
// the hold's point's step from the drawn step before. Reading stops on the first drawn step that is not the
// sip's, or after 24.
//
// ONE VARIANT A CUTTER, AND WHY. A scratch read of every variant (76 cutters for Vince, no commit) gave the same
// 17 cuts over the bar for each cutter at yaw 0: on the sip's own steps the cutter's clip is not drawn yet.
//
// THE BAR. No bar was ever given for this point with the hand empty; this row takes the wrist's (B2756 (C): "the
// 60 mm stands"): 0 drawn steps over 60 mm, or, where the whole sip's own step over the same two steps is itself
// over 60 mm at that look, over that step plus 1.0 mm. The lead may set another.
//
// NOT MET, BY NAME: Vince at yaw 0 on both tiers. MEASURED by this file on its own commit, over the men's builder's
// ef31785a (the numbers the rows print; rough and film alike):
//   Vince, yaw 0.0:    1364 drawn steps over the bar in 748 of 4532 cuts (17 a cutter); the longest 60.5 mm against
//                      55.3 mm on the whole sip (sip.2 cut after step 42, drawn step 6 after the cut, on step 48).
//   Vince, yaw -20.0:  0 over the bar; over 60 mm on 14702 of 39072 drawn steps, the longest 63.8 mm, where the
//                      whole sip's own step is 63.7 mm.
//   Donnie, yaw 0.0:   0 over the bar; over 60 mm on 3960 of 24992 drawn steps, the longest 71.6 mm, where the whole
//                      sip's own step is 71.5 mm.
//   Donnie, yaw 20.0:  0 over the bar; over 60 mm on 12672 of 24992, the longest 88.6 mm, the whole sip's own 88.5 mm.
// So with the hand empty the point goes over 60 mm on the whole sip itself, for both men: those steps are the
// clips' own (the men's builder's files) and pass this row's bar by the "own step plus 1.0 mm" clause alone. What
// is red is what a cut adds on top: Vince, yaw 0.
//
// THE LEAD'S RULING (B3245, Dec 7): no bar of its own on the whole, uncut sips (nothing is drawn at that point with
// the hand empty, and the wrist's rows cover the hand); this row stays as written, an expected fail by name for
// Vince at yaw 0, ranked under the four NOT MET rows of tests/men.moneyfar.test.ts.
//
// WHAT MOVES ON THE RED STEPS. MEASURED by a scratch dump of this stage on 2b726f5f (Vince rough; no commit): the
// whole sip.2 at yaw 0 turns the shoulders from 0.000 to -5.360 degrees on steps 40 to 44 and back at about 1.2
// degrees a step on steps 46 to 49. Cut after step 42, the turn goes on to -7.513 by drawn step 3 and comes back
// at 0.250 degrees a step (the look's band) on drawn steps 4 to 8, the sip's steps 46 to 50: the hold's point's
// step there 57.38, 59.20, 60.47, 60.35, 59.19 mm against the whole sip's 52.67, 54.25, 55.25, 54.90, 57.25. All
// 1364 steps over the bar lie where the turn moved 0.25 degrees and the whole sip's own turn on that step is 1.09
// to 1.20 degrees. So the turn moves less than the sip's own there, not more. A count with the band at 0 reads 0
// over the bar, but only because the whole sip then has no turn and its own steps grow (over 60 mm on 14256 drawn
// steps against 4972): a count, not a proof, and no mend. kit/notes/men_glass_holds.md has the rows.
//
// THE ROWS. One bar row a man, tier and look, red by name where it is NOT MET (an expected fail, never a failing
// row); before each, one row a sip and a kind of cutter that reads its cuts (the lead's B2996 (b): long rows are
// split, and B2990 (5): "No timeout is lengthened"). The reader is seen failing on a seeded fault: every second
// drawn step left out.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { holdsGlassAt } from "../src/scenes/men/holds";
import { heldLookPoint } from "../src/scenes/men/lookbound";
import type { SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const KINDS = ["game", "react", "business"] as const;
type Kind = (typeof KINDS)[number];
const TIERS = ["rough", "film"] as const;
/** The looks at which the row is NOT MET today, by name (the header says the numbers). */
// Vince at yaw 0 was marked till B5997 (3)(b), Dec 10, 2026: the mark is struck; the two rows read green three times alone, said in the commit.
const NOT_MET_VINCE: readonly number[] = [];
const NOT_MET_DONNIE: readonly number[] = [];
const MEN = [
  { who: "Vince", low: "vince", looks: [0, -20], sips: Object.keys(vince.SIPS), notMet: NOT_MET_VINCE },
  { who: "Donnie", low: "donnie", looks: [0, 20], sips: Object.keys(donnie.SIPS), notMet: NOT_MET_DONNIE },
] as const;
type Man = (typeof MEN)[number];
type Tier = (typeof TIERS)[number];
const BAR_MM = 60;
/** As B2756 (C) has it for the wrist: where the whole sip's own step is itself over 60 mm, the bar there is that step plus 1.0 mm. */
const OWN_STEP_MORE_MM = 1.0;
const CUT_STEPS = 24;
const T0 = 4000;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const LOOK_WITHIN_DEGREES = 0.5;

interface Now { name: string; step: number; as: string; from?: unknown; mix?: number }
interface Shown { now: Now; face?: { shoulders?: { yaw?: number } } }
interface Built {
  drawAt(world: World, tick: number): Shown;
  root: THREE.Object3D;
  bones: readonly THREE.Object3D[];
  sips: ReadonlyMap<string, SipRow>;
}
type Side = "R" | "L";
type At = Record<Side, THREE.Vector3>;
interface Look { want: number; deg: number; yaw: number }
interface Stage {
  at(tick: number): At;
  now(): Now;
  write(o: object): void;
  lookAt(deg: number): void;
  looks: Look[];
  yawLeast: number;
  yawMost: number;
  sips: ReadonlyMap<string, SipRow>;
  rest: object;
  hold(): THREE.Vector3;
  hasHold: boolean;
  stepsOf(name: string): number | undefined;
  whole: Map<string, number[]>;
}
const stages = new Map<string, Promise<Stage>>();
/** The tool's own stage (src/scenes/men/sipyaw.tool.ts): seed 2's night at its first ticks, the man joined and seated, a round of looks scanned for the shoulders' yaw at rest. */
const stageOf = (who: Man, tier: Tier): Promise<Stage> => {
  const key = `${who.who} ${tier}`;
  let made = stages.get(key);
  if (!made) {
    made = (async (): Promise<Stage> => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      night.engine.step(K);
      const world = night.engine.world as World;
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", `${who.low}-body.${tier}.glb`));
      const h = await parseGlb(repoPath("public", "assets", "men", `${who.low}-head.${tier}.glb`));
      let man: Built;
      if (who.who === "Vince") {
        const m = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
        seatVince(m, config);
        man = m as unknown as Built;
      } else {
        const m = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
        seatDonnie(m, config);
        man = m as unknown as Built;
      }
      const wr = { R: man.bones.find((o) => o.name === "hand_R")!, L: man.bones.find((o) => o.name === "hand_L")! };
      const s = world.men[who.who] as ManState;
      let shown: Shown = { now: { name: "", step: 0, as: "" } };
      const at = (tick: number): At => {
        shown = man.drawAt(world, tick);
        man.root.updateMatrixWorld(true);
        return { R: wr.R.getWorldPosition(new THREE.Vector3()), L: wr.L.getWorldPosition(new THREE.Vector3()) };
      };
      const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
      const restAt = (tick: number): At => { write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * K, before: null, befores: [], cut: false, cutOf: null }); return at(tick); };
      const yawNow = (): number => ((shown.face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
      // the look: a point about him on a round of 2 m at his eyes' height, handed over as the puppet hands it
      restAt(T0);
      const rp = man.root.getWorldPosition(new THREE.Vector3());
      const lookAt = (deg: number): void => {
        const a = (deg * Math.PI) / 180;
        const raw = [rp.x + 2 * Math.sin(a), rp.y + 1.2, rp.z + 2 * Math.cos(a)];
        const p = heldLookPoint(raw as never, seatedHead(who.who as never, config), frameOf(who.who as never, config).f, null);
        Object.assign(s, { lookPoint: p, lookFromPoint: p, lookFromEyes: null, lookFromShoulders: null, lookSince: 0 });
      };
      const scan: { deg: number; yaw: number }[] = [];
      for (let deg = -180; deg < 180; deg += 1) { lookAt(deg); restAt(T0); scan.push({ deg, yaw: yawNow() }); }
      const looks = who.looks.map((want) => ({ want, ...scan.reduce((a, x) => (Math.abs(x.yaw - want) < Math.abs(a.yaw - want) ? x : a)) }));
      const holdNode = man.root.getObjectByName(`${who.low}_hold_R`);
      return {
        hold: () => (holdNode ?? wr.R).getWorldPosition(new THREE.Vector3()), hasHold: !!holdNode, stepsOf: (name: string) => (man as unknown as { clips?: Map<string, { steps: number }> }).clips?.get(name)?.steps, whole: new Map(),
        at, write, lookAt, looks, sips: man.sips, now: () => shown.now,
        yawLeast: Math.min(...scan.map((x) => x.yaw)), yawMost: Math.max(...scan.map((x) => x.yaw)),
        rest: { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 },
      };
    })();
    stages.set(key, made);
  }
  return made;
};

const variantsOf = (action: string): number => (ACTIONS as Record<string, { variants?: number } | undefined>)[action]?.variants ?? 1;
/** The variant of "sip" that plays the clip named (the tool's own). */
const sipVariantOf = (name: string, inFile: number): number => {
  const n = Number(name.split(".").pop());
  const variants = variantsOf("sip");
  for (let x = 0; x < Math.max(variants, inFile); x++) if ((x % inFile) + 1 === n) return x;
  throw new Error(`no variant plays ${name}`);
};
const lastTwo = (name: string): string => name.split(".").slice(-2).join(".");

interface Read { yaw: number; cuts: number; steps: number; over60: number; over: number; overCuts: number; most: number; at: string; mostOver: number; atOver: string; seconds: number }
const cuttersOf = (kind: Kind): string[] => Object.entries(ACTIONS as Record<string, { kind?: string }>).filter(([action, a]) => action !== "sip" && a.kind === kind).map(([action]) => action);
/** The whole sip at this look: the hold's point's step into each of its steps. */
const wholeOf = (st: Stage, deg: number, name: string): number[] => {
  const key = `${deg} ${name}`;
  let own = st.whole.get(key);
  if (!own) {
    const row = st.sips.get(name)!;
    own = [0];
    let was: THREE.Vector3 | null = null;
    for (let s = 0; s < row.steps; s++) {
      st.write({ action: "sip", variant: sipVariantOf(name, st.sips.size), actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
      st.at(T0 + s * K);
      const h = st.hold();
      if (was) own[s] = was.distanceTo(h) * 1000;
      was = h;
    }
    st.whole.set(key, own);
  }
  return own;
};
/** One sip's cuts by one kind of cutter, at one look. `stride`: every drawn step is read (1); the seeded fault reads every second one (2). */
const readPart = async (who: Man, tier: Tier, want: number, name: string, kind: Kind, stride = 1): Promise<Read> => {
  const began = Date.now();
  const st = await stageOf(who, tier);
  const look = st.looks.find((l) => l.want === want)!;
  st.lookAt(look.deg);
  const row = st.sips.get(name)!;
  const own = wholeOf(st, look.deg, name);
  const sip = { action: "sip", variant: sipVariantOf(name, st.sips.size), since: T0, line: null, lineSince: 0 };
  const out: Read = { yaw: look.yaw, cuts: 0, steps: 0, over60: 0, over: 0, overCuts: 0, most: 0, at: "", mostOver: 0, atOver: "", seconds: 0 };
  for (const action of cuttersOf(kind)) for (let last = 0; last < row.steps - 1; last++) {
    const since = T0 + (last + 1) * K;
    st.write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
    st.at(T0 + last * K);
    let was = st.hold();
    let wasStep = last;
    let isOver = false;
    for (let e = stride - 1; e < CUT_STEPS; e += stride) {
      st.write({ action, variant: 0, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
      st.at(since + e * K);
      const n = st.now();
      if (n.name !== name) break; // the cutter's own clip: not this row's
      const at = st.hold();
      if (!holdsGlassAt(who.who as never, n as never, st.stepsOf(n.name))) {
        const mm = was.distanceTo(at) * 1000;
        const sipStep = n.step === wasStep + 1 ? own[n.step]! : n.step === wasStep - 1 ? own[wasStep]! : 0;
        const where = `${lastTwo(name)} cut after step ${last} by ${action}.0, drawn step ${e + 1} after the cut, on ${lastTwo(n.name)} step ${n.step}, the whole sip's own step there ${sipStep.toFixed(1)} mm`;
        out.steps += 1;
        if (mm > BAR_MM) out.over60 += 1;
        if (mm > BAR_MM && mm > sipStep + OWN_STEP_MORE_MM) { out.over += 1; isOver = true; if (mm > out.mostOver) { out.mostOver = mm; out.atOver = where; } }
        if (mm > out.most) { out.most = mm; out.at = where; }
      }
      was = at;
      wasStep = n.step;
    }
    out.cuts += 1;
    if (isOver) out.overCuts += 1;
  }
  out.seconds = (Date.now() - began) / 1000;
  return out;
};
const reads = new Map<string, Promise<Read>>();
const readOnce = (who: Man, tier: Tier, want: number, name: string, kind: Kind): Promise<Read> => {
  const key = `${who.who} ${tier} ${want} ${name} ${kind}`;
  let r = reads.get(key);
  if (!r) { r = readPart(who, tier, want, name, kind); reads.set(key, r); }
  return r;
};
const sumOf = (rs: Read[]): Read => rs.reduce((a, r) => ({
  yaw: r.yaw, cuts: a.cuts + r.cuts, steps: a.steps + r.steps, over60: a.over60 + r.over60, over: a.over + r.over, overCuts: a.overCuts + r.overCuts, seconds: a.seconds + r.seconds,
  ...(r.most > a.most ? { most: r.most, at: r.at } : { most: a.most, at: a.at }),
  ...(r.mostOver > a.mostOver ? { mostOver: r.mostOver, atOver: r.atOver } : { mostOver: a.mostOver, atOver: a.atOver }),
}), { yaw: 0, cuts: 0, steps: 0, over60: 0, over: 0, overCuts: 0, most: 0, at: "", mostOver: 0, atOver: "", seconds: 0 });
const said = (r: Read): string =>
  `${r.cuts} cuts, ${r.steps} drawn steps on the sip's own steps with the hand empty; the hold's point over ${BAR_MM} mm on ${r.over60}, the longest ${r.most.toFixed(1)} mm (${r.at}); over the bar (over ${BAR_MM} mm and over the whole sip's own step plus ${OWN_STEP_MORE_MM.toFixed(1)} mm) on ${r.over} drawn steps in ${r.overCuts} cuts${r.over ? `, the longest ${r.mostOver.toFixed(1)} mm (${r.atOver})` : ""}. ${r.seconds.toFixed(1)} s`;

describe("the hold's point with the hand empty, on the sip's own steps after a cut (the lead's B3218 (4) (b))", () => {
  for (const tier of TIERS) for (const who of MEN) {
    it(`${who.who}, ${tier}: the two looks stand within ${LOOK_WITHIN_DEGREES} degrees of a shoulders' yaw at rest of ${who.looks.join(" and of ")}, and the hold's node is on the body`, async () => {
      const st = await stageOf(who, tier);
      for (const l of st.looks) expect(Math.abs(l.yaw - l.want)).toBeLessThanOrEqual(LOOK_WITHIN_DEGREES);
      expect([...st.sips.keys()].sort()).toEqual([...who.sips].sort());
      expect(st.hasHold).toBe(true);
    });
    for (const want of who.looks) {
      for (const name of who.sips) for (const kind of KINDS) {
        it(`${who.who}, ${tier}, yaw ${want}, ${lastTwo(name)}, cutters of kind ${kind}: its cuts are read (a part of the row below, B2996 (b))`, async () => {
          const r = await readOnce(who, tier, want, name, kind);
          expect(r.cuts).toBeGreaterThan(30);
          expect(r.steps).toBeGreaterThan(r.cuts);
        });
      }
      const notMet = (who.notMet as readonly number[]).includes(want);
      (notMet ? it.fails : it)(`${notMet ? "NOT MET (B3218 (4) (b)): " : ""}${who.who}, ${tier}, yaw ${want}: on the sip's own steps after a cut, with the hand empty, the hold's point goes over ${BAR_MM} mm on 0 drawn steps (or, where the whole sip's own step is over ${BAR_MM} mm, over that step plus ${OWN_STEP_MORE_MM.toFixed(1)} mm)`, async () => {
        const r = sumOf(await Promise.all(who.sips.flatMap((name) => KINDS.map((kind) => readOnce(who, tier, want, name, kind)))));
        console.log(`MEASURED ${who.who} ${tier}, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, every sip and every kind: ${said(r)}`);
        expect(`${r.over} drawn steps over the bar in ${r.overCuts} of ${r.cuts} cuts`).toBe(`0 drawn steps over the bar in 0 of ${r.cuts} cuts`);
      });
    }
  }
  it("the reader is seen failing on a seeded fault: Donnie, rough, yaw 0, his first sip, cutters of kind game, every second drawn step left out", async () => {
    const who = MEN[1];
    const r = await readPart(who, "rough", 0, who.sips[0]!, "game", 2);
    console.log(`MEASURED, seeded (every second drawn step left out) ${who.who} rough, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, ${lastTwo(who.sips[0]!)}, kind game: ${said(r)}`);
    expect(r.cuts).toBeGreaterThan(30);
    expect(r.over).toBeGreaterThan(0);
  });
});
