// A MONEY MOVE THAT CUTS A SIP WITH THE GLASS NOT IN HIS HAND: THE WRISTS' STEPS (the lead's B3155 (3), Dec 7, 2026:
// "What does want a row is today's state at 11 steps: Vince's money cuts with the glass not in the hand ... Write
// that row on your branch, red by name (an expected fail, never a failing row) ... rough first, then film;
// Donnie's 0 of 481 as its green twin.")
//
// WHAT IS READ. The man as the page draws him (`drawAt` on a night's world, seed 2 at its first ticks, the look
// written as src/scenes/men/sipyaw.tool.ts writes it and handed through `heldLookPoint`), at two looks: the look
// whose shoulders' yaw at rest is nearest 0, and the far look (Vince -20, Donnie 20). Every sip, cut after each of
// its steps on which the glass is NOT in his hand (up to its step `grab`, or at or after its step `back`: the sip's
// row, src/scenes/men/sip.ts), by every variant of each action that moves money: ante, push a bet, call, raise,
// match the keys. On each of the 24 drawn steps after the cut, each wrist's step from the drawn step before.
//
// THE BAR (B2756 (C): "the 60 mm stands"): 0 cuts with a wrist step over 60 mm; where the clip's own step, drawn
// from his rest at the same look, is itself over 60 mm the bar there is that step plus 1.0 mm. On the sip's own
// steps (the way home) the bar is 60 mm alone.
//
// NOT MET, BY NAME, Vince at both looks on both tiers. MEASURED by this file on its own commit, over the men's
// builder's ef31785a (the numbers the rows print):
//   rough, yaw 0.0:   369 of 663 cuts with a right-wrist step over the bar; the longest in the going-over 91.1 mm
//                     against 83.0 mm from rest; in the clip itself 12 steps, the longest 67.4 mm against 60.2 mm.
//   rough, yaw -20.0:  11 of 663 cuts; the longest in the going-over 83.1 mm against 82.1 mm from rest.
//   film:             the same counts and millimetres at both looks.
// Donnie, the green twin: 0 of 481 cuts at yaw 0.0 and at yaw 20.0, on both tiers. Either man's left wrist: 0.
// (369 was 365 until d35c67ac: the code let a step whose own step from rest stood between 59 and 60 mm go to its
// own plus 1.0 mm, which the bar above does not; the lead's B3409 (3), "The header stands; the code is mended to
// the header". Read on d35c67ac: 4 more of Vince's cuts at yaw 0.0 on each tier; yaw -20.0 and Donnie unmoved.)
// First counted by a scratch copy of the tool (no commit); these rows are the read of record. The steps are the
// men's drawn steps (src/scenes/men/drawn.ts, the men's builder's file): the mend is his, and no line of it is
// in this commit.
//
// THE ROWS. One bar row a man, tier and look. Before each, one row a sip that reads that sip's cuts and prints
// them (the lead's B2996 (b): the long rows split by the sip cut, each printing its seconds and its ms a cut, so a
// slower draw still shows; B2990 (5): "No timeout is lengthened"); the bar row adds them up and reads nothing
// again. The reader is seen failing on a seeded fault: every second drawn step left out, so each wrist goes two
// steps' way in one.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { heldLookPoint } from "../src/scenes/men/lookbound";
import type { SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const MONEY = ["ante", "push a bet", "call", "raise", "match the keys"] as const;
const TIERS = ["rough", "film"] as const;
const MEN = [
  { who: "Vince", low: "vince", looks: [0, -20], sips: Object.keys(vince.SIPS), notMet: [0] as readonly number[] }, // yaw -20 was marked too till B5997 (3)(b), Dec 10, 2026: that mark is struck; the two rows read green three times alone, said in the commit
  { who: "Donnie", low: "donnie", looks: [0, 20], sips: Object.keys(donnie.SIPS), notMet: [] as readonly number[] },
] as const;
type Man = (typeof MEN)[number];
type Tier = (typeof TIERS)[number];
const BAR_MM = 60;
/** B2756 (C): where the clip's own step is itself over 60 mm, the bar there is that step plus 1.0 mm. */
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
type Own = Record<Side, number>;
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
  fromRest: Map<string, (Own | undefined)[]>;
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
      return {
        at, write, lookAt, looks, sips: man.sips, now: () => shown.now,
        yawLeast: Math.min(...scan.map((x) => x.yaw)), yawMost: Math.max(...scan.map((x) => x.yaw)),
        rest: { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 },
        fromRest: new Map(),
      };
    })();
    stages.set(key, made);
  }
  return made;
};

interface Phase { n: number; over: number; mm: number; own: number; at: string }
type Phases = Record<"way" | "mix" | "clip", Phase>;
interface Read { yaw: number; deg: number; cuts: number; overR: number; overL: number; R: Phases; L: Phases; seconds: number }
const phases = (): Phases => ({ way: { n: 0, over: 0, mm: 0, own: 0, at: "" }, mix: { n: 0, over: 0, mm: 0, own: 0, at: "" }, clip: { n: 0, over: 0, mm: 0, own: 0, at: "" } });
const variantsOf = (action: string): number => (ACTIONS as Record<string, { variants?: number } | undefined>)[action]?.variants ?? 1;
/** The variant of "sip" that plays the clip named (the tool's own). */
const sipVariantOf = (name: string, inFile: number): number => {
  const n = Number(name.split(".").pop());
  const variants = variantsOf("sip");
  for (let x = 0; x < Math.max(variants, inFile); x++) if ((x % inFile) + 1 === n) return x;
  throw new Error(`no variant plays ${name}`);
};
const lastTwo = (name: string): string => name.split(".").slice(-2).join(".");
/**
 * One sip's cuts with the glass not in his hand, by every money move, at one look. `stride`: every drawn step is
 * read (1); the seeded fault reads every second one (2).
 */
const readSip = async (who: Man, tier: Tier, want: number, name: string, stride = 1): Promise<Read> => {
  const began = Date.now();
  const st = await stageOf(who, tier);
  const look = st.looks.find((l) => l.want === want)!;
  st.lookAt(look.deg);
  const row = st.sips.get(name)!;
  const sip = { action: "sip", variant: sipVariantOf(name, st.sips.size), since: T0, line: null, lineSince: 0 };
  const whole = (): void => st.write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
  // The money move begun from his rest at this look: each wrist's move into each step of its clip (the reach to
  // the money is drawn with it, and is not the sip's doing).
  const fromRestOf = (action: string, v: number): (Own | undefined)[] => {
    const key = `${look.deg} ${action}.${v}`;
    let fr = st.fromRest.get(key);
    if (!fr) {
      fr = [];
      let prev: At | null = null;
      for (let e = 0; e < 60; e++) {
        st.write({ action, variant: v, actionSince: T0, actionUntil: T0 + 60 * K, before: st.rest, befores: [st.rest], cut: false, cutOf: null });
        const p = st.at(T0 + e * K);
        const now = st.now();
        if (prev && now.as === "PLAYS") {
          const was = fr[now.step];
          const d = { R: prev.R.distanceTo(p.R) * 1000, L: prev.L.distanceTo(p.L) * 1000 };
          fr[now.step] = was ? { R: Math.max(was.R, d.R), L: Math.max(was.L, d.L) } : d;
        }
        prev = p;
      }
      st.fromRest.set(key, fr);
    }
    return fr;
  };
  const out: Read = { yaw: look.yaw, deg: look.deg, cuts: 0, overR: 0, overL: 0, R: phases(), L: phases(), seconds: 0 };
  for (const action of MONEY) for (let v = 0; v < variantsOf(action); v++) for (let last = 0; last < row.steps - 1; last++) {
    if (last > row.grab && last < row.back) continue; // the glass is in his hand: not this row's
    const since = T0 + (last + 1) * K;
    const fr = fromRestOf(action, v);
    whole();
    let was = st.at(T0 + last * K);
    const over = { R: false, L: false };
    for (let e = stride - 1; e < CUT_STEPS; e += stride) {
      st.write({ action, variant: v, actionSince: since, actionUntil: since + 60 * K, before: sip, befores: [sip, st.rest], cut: true, cutOf: sip });
      const at = st.at(since + e * K);
      const n = st.now();
      for (const side of ["R", "L"] as const) {
        const mm = was[side].distanceTo(at[side]) * 1000;
        const phase = n.name === name ? "way" : n.from && n.mix !== undefined && n.mix < 1 ? "mix" : "clip";
        const own = phase !== "way" && n.as === "PLAYS" ? (fr[n.step]?.[side] ?? 0) : 0;
        const w = out[side][phase];
        w.n += 1;
        // the header's bar: 60 mm; only where the clip's own step is itself over 60 mm is it that step plus 1.0 mm
        const isOver = mm > (own > BAR_MM ? own + OWN_STEP_MORE_MM : BAR_MM);
        if (isOver) { w.over += 1; over[side] = true; }
        // the longest: of the steps over the bar, and of those whose own step is itself within 60 mm
        if ((phase === "way" || isOver || own <= BAR_MM) && mm > w.mm) {
          w.mm = mm;
          w.own = own;
          w.at = `${lastTwo(name)} cut after step ${last} by ${action}.${v}, drawn step ${e + 1} after the cut (${lastTwo(n.name)} step ${n.step}${phase === "mix" ? `, mix ${Number(n.mix).toFixed(2)}` : ""})`;
        }
      }
      was = at;
    }
    out.cuts += 1;
    if (over.R) out.overR += 1;
    if (over.L) out.overL += 1;
  }
  out.seconds = (Date.now() - began) / 1000;
  return out;
};
const reads = new Map<string, Promise<Read>>();
const readOnce = (who: Man, tier: Tier, want: number, name: string): Promise<Read> => {
  const key = `${who.who} ${tier} ${want} ${name}`;
  let r = reads.get(key);
  if (!r) { r = readSip(who, tier, want, name); reads.set(key, r); }
  return r;
};
const longest = (a: Phase, b: Phase): Phase => ({ n: a.n + b.n, over: a.over + b.over, ...(b.mm > a.mm ? { mm: b.mm, own: b.own, at: b.at } : { mm: a.mm, own: a.own, at: a.at }) });
const sumOf = (rs: Read[]): Read => rs.reduce((a, r) => ({
  yaw: r.yaw, deg: r.deg, cuts: a.cuts + r.cuts, overR: a.overR + r.overR, overL: a.overL + r.overL, seconds: a.seconds + r.seconds,
  R: { way: longest(a.R.way, r.R.way), mix: longest(a.R.mix, r.R.mix), clip: longest(a.R.clip, r.R.clip) },
  L: { way: longest(a.L.way, r.L.way), mix: longest(a.L.mix, r.L.mix), clip: longest(a.L.clip, r.L.clip) },
}), { yaw: 0, deg: 0, cuts: 0, overR: 0, overL: 0, R: phases(), L: phases(), seconds: 0 });
const saidPhase = (p: Phase, what: string): string => `${what} ${p.over} of ${p.n} steps over, the longest ${p.mm.toFixed(1)} mm${p.own ? ` against ${p.own.toFixed(1)} mm from rest` : ""}${p.at ? ` (${p.at})` : ""}`;
const said = (r: Read): string =>
  `${r.cuts} money cuts with the glass not in his hand, ${r.cuts ? (r.R.way.n + r.R.mix.n + r.R.clip.n) / r.cuts : 0} drawn steps read after each; cuts with a right-wrist step over the bar ${r.overR}, with a left-wrist step over ${r.overL}. Right wrist: ${saidPhase(r.R.way, "on the sip's own steps")}; ${saidPhase(r.R.mix, "in the going-over")}; ${saidPhase(r.R.clip, "in the clip itself")}. Left wrist: the longest ${Math.max(r.L.way.mm, r.L.mix.mm, r.L.clip.mm).toFixed(1)} mm. ${r.seconds.toFixed(1)} s, ${r.cuts ? ((r.seconds * 1000) / r.cuts).toFixed(1) : "0"} ms a cut.`;

describe("a money move that cuts a sip with the glass not in his hand: the wrists' steps (the lead's B3155 (3))", () => {
  for (const tier of TIERS) for (const who of MEN) {
    it(`${who.who}, ${tier}: the two looks stand within ${LOOK_WITHIN_DEGREES} degrees of a shoulders' yaw at rest of ${who.looks.join(" and of ")}`, async () => {
      const st = await stageOf(who, tier);
      console.log(`MEASURED ${who.who} ${tier}: over a round of looks the shoulders' yaw at rest goes from ${st.yawLeast.toFixed(1)} to ${st.yawMost.toFixed(1)} degrees; the looks read: ${st.looks.map((l) => `${l.yaw.toFixed(1)} (the look's point ${l.deg} degrees round)`).join(", ")}.`);
      for (const l of st.looks) expect(Math.abs(l.yaw - l.want)).toBeLessThanOrEqual(LOOK_WITHIN_DEGREES);
      expect([...st.sips.keys()].sort()).toEqual([...who.sips].sort());
    });
    for (const want of who.looks) {
      for (const name of who.sips) {
        it(`${who.who}, ${tier}, yaw ${want}, ${lastTwo(name)}: its cuts are read (a part of the row below; one sip a row, B2996 (b))`, async () => {
          const r = await readOnce(who, tier, want, name);
          console.log(`MEASURED ${who.who} ${tier}, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, ${lastTwo(name)}: ${said(r)}`);
          expect(r.cuts).toBeGreaterThan(50);
          for (const side of ["R", "L"] as const) expect(r[side].way.n + r[side].mix.n + r[side].clip.n).toBe(r.cuts * CUT_STEPS);
        });
      }
      (who.notMet.includes(want) ? it.fails : it)(`${who.notMet.includes(want) ? "NOT MET (B3155 (3)): " : ""}${who.who}, ${tier}, yaw ${want}: 0 money cuts with the glass not in his hand draw a wrist step over ${BAR_MM} mm (or, where the clip's own step from rest is over ${BAR_MM} mm, over that step plus ${OWN_STEP_MORE_MM.toFixed(1)} mm: B2756 (C))`, async () => {
        const r = sumOf(await Promise.all(who.sips.map((name) => readOnce(who, tier, want, name))));
        console.log(`MEASURED ${who.who} ${tier}, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, every sip: ${said(r)}`);
        expect(`${r.overR} of ${r.cuts} cuts with a right-wrist step over, ${r.overL} with a left-wrist step over`).toBe(`0 of ${r.cuts} cuts with a right-wrist step over, 0 with a left-wrist step over`);
      });
    }
  }
  it("the reader is seen failing on a seeded fault: Donnie, rough, yaw 0, his first sip, every second drawn step left out", async () => {
    const who = MEN[1];
    const r = await readSip(who, "rough", 0, who.sips[0]!, 2);
    console.log(`MEASURED, seeded (every second drawn step left out) ${who.who} rough, the shoulders' yaw at rest ${r.yaw.toFixed(1)}, ${lastTwo(who.sips[0]!)}: ${said(r)}`);
    expect(r.cuts).toBeGreaterThan(50);
    expect(r.overR).toBeGreaterThan(0);
  });
});
