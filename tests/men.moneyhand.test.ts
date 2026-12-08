// THE MONEY NEVER LEAVES BEFORE THE HAND, where a push cuts a sip with the glass in the hand (the lead's rulings
// B2772 (2), B2792 (2) and B2815, Dec 7, 2026).
//
// B2772 (2): "the money is never drawn moved on a step where the hand that pushes it is not yet drawn at it. Count
// the steps and the largest gap in mm, both men, three seeds. A push that moves before the hand arrives is the
// fault a player sees." B2815: "the touch wins over the drawn stack, the clock wins over the night. (a) The reach
// starts from where the hand is on its way home, not from home. (b) The drawn stack leaves on the later of the
// clock's tick and the touch's tick; it never leaves before the touch. (c) The engine's ticks, the pot and every
// word time stay; only the drawn stack waits; it still arrives on the clock's tick while the slide left is at
// least half its own length, else late by the difference, printed by the row."
//
// THE CUTS ARE LAID BY HAND, AND EVERY COUNT OF THIS FILE IS OF HAND-LAID CUTS. The three whole nights of the page
// (night.first, seeds 2, 1987, 3, the sound's list read) hold no push that cuts a sip: the start before each push
// of the two men that moves a stack with the hand's steps is his rest (MEASURED Dec 7, 2026, rough, by a scratch
// reader: 128 of 128 for Vince, 174 of 174 for Donnie; row (1) prints the starts before every push of seed 2). So on
// the first tick of every push of a night the man's slice is told that it cut a sip at a step on which the glass
// is in his hand (`before`, `befores`, `cut`, `cutOf`, as src/scenes/sal/puppet/system.ts writes a cut and as
// src/scenes/men/sipyaw.tool.ts --cuts lays one), his sips and their carried steps taken in turn, and the tick
// before is drawn as that sip at that step, as a cut finds him. Nothing else of the world is touched: the engine
// steps as it does, the stacks are stamped as they are, and the nights end on the ticks they end on unlaid.
//
// WHAT IS READ, each tick a stack of his push is on the move: where the table draws it (`drawnOnMove` of
// src/scenes/table/onmove.ts) against the nearest finger pad of his drawn right hand (the vertices of the last
// finger bones, as tests/men.reach.helpers.ts takes them). A stack is AWAY BEFORE THE HAND on a tick where it is
// drawn elsewhere than where it lay and no pad has yet been within 30 mm of it (30 mm: the bar tests/men.reach
// holds for a pad at a stack from its touch to its let go).
//
// THE ROWS: (1) unlaid, the reader reads 0 (it reads nothing of its own making); (2) laid, for each man on each
// tier, no stack is away before the hand. PRINTED, no bar here (for B2815 (c), to be read against the same line
// after the mend): the last tick a stack is drawn moving, counted from the tick his action began and from the tick
// the engine's own path of it is done, the most of each. The clock's own tick of arrival is not read here.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { CLIP_NAMES as DONNIE_CLIPS, playedFor as donniePlayed, SIPS as DONNIE_SIPS } from "../src/scenes/donnie/built/played";
import { PUSH_KINDS } from "../src/scenes/men/reach";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { forgetNoSteps, namedTouchOf, STEPS as TABLE_STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { CLIP_NAMES as VINCE_CLIPS, playedFor as vincePlayed, SIPS as VINCE_SIPS } from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man, type Seated, type Tier } from "./men.reach.helpers";

const SEEDS = [2, 1987, 3] as const;
const NEAR_M = 0.03;
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
/** The puppet's actions that play a push clip. */
const PUSH_ACTIONS: ReadonlySet<string> = new Set(["ante", "call", "raise", "push a bet"]);
const PAD = /^(thumb|index|middle|ring|little|pinky)_3_R$/;

interface Place { variant: number; name: string; step: number; steps: number }
/** Every place of a sip of his with the glass in the hand (after its grab, before its back), by variant and step. */
const placesOf = (who: Man): Place[] => {
  const sips = who === "Vince" ? VINCE_SIPS : DONNIE_SIPS;
  const out: Place[] = [];
  const seen = new Set<string>();
  for (let v = 0; v < (ACTIONS["sip"]?.variants ?? 1); v++) {
    const name = who === "Vince" ? vincePlayed("sip", v, VINCE_CLIPS).name : donniePlayed("sip", v, DONNIE_CLIPS).name;
    const row = name ? sips[name] : undefined;
    if (!name || !row || seen.has(name)) continue;
    seen.add(name);
    for (let step = row.grab + 1; step < row.back; step++) out.push({ variant: v, name, step, steps: row.steps });
  }
  // Taken in turn with a stride that shares no factor with the list's length, so neighbouring pushes differ widely.
  const stride = [7, 11, 13, 17, 5, 3].find((x) => out.length % x !== 0) ?? 1;
  return out.map((_, i, a) => a[(i * stride) % a.length]!);
};

interface StackRead {
  seed: number; man: Man; id: string; first: number; since: number; action: string; touch: number; from: number[];
  /** Laid over a sip: which, and after which step. */
  over: string;
  arrived: boolean; awayTicks: number; awaySteps: Set<string>; gapMostM: number; gapAt: string; padAtTouchM: number;
  /** The first tick the engine's own path of it is done, and the last tick it was drawn moving. */
  worldDone: number; lastMoved: number; prev: number[] | null; done: boolean;
  /** The giver's let go; and what his namer named for the move, where it named an object (the table's `NamedTouch`): -1 where none. */
  letGo: number; namedTouch: number; namedLetGo: number; moveCut: number; namedCut: number;
}
/** His right wrist's step onto a tick on which another step of a clip is first drawn, during a push of his. */
interface WristStep { man: Man; seed: number; since: number; tick: number; name: string; step: number; mm: number; over: string; /** "way": a step of the cut sip's way home; "push": a step of the push's own clip; "after": a step of a later start's clip, drawn over the push's. */ part: "way" | "push" | "after" }
interface Night { seed: number; over: boolean; endTick: number; laid: Record<Man, number>; pushes: Record<Man, number>; startsBefore: Record<Man, Record<string, number>>; stacks: StackRead[]; wrist: WristStep[] }

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/** One whole night of the page, each push of the two men laid over a sip by hand where `lay`. */
const walk = async (seated: Seated, seed: number, lay: boolean): Promise<Night> => {
  const v = new THREE.Vector3();
  const pads = {} as Record<Man, { s: THREE.SkinnedMesh; i: number }[]>;
  for (const m of MEN) {
    const list: { s: THREE.SkinnedMesh; i: number }[] = [];
    seated.men[m].root.traverse((o) => {
      const s = o as THREE.SkinnedMesh;
      if (!s.isSkinnedMesh) return;
      const si = s.geometry.getAttribute("skinIndex");
      const sw = s.geometry.getAttribute("skinWeight");
      for (let i = 0; i < si.count; i++) {
        let b = 0;
        for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
        if (PAD.test(s.skeleton.bones[si.getComponent(i, b)]!.name)) list.push({ s, i });
      }
    });
    pads[m] = list;
  }
  const places = { Vince: placesOf("Vince"), Donnie: placesOf("Donnie") } as Record<Man, Place[]>;
  forgetNoSteps();
  seated.enter();
  await readTheList();
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  const out: Night = { seed, over: false, endTick: 0, laid: { Vince: 0, Donnie: 0 }, pushes: { Vince: 0, Donnie: 0 }, startsBefore: { Vince: {}, Donnie: {} }, stacks: [], wrist: [] };
  const hands = {} as Record<Man, THREE.Object3D>;
  const wristWas = {} as Record<Man, { tick: number; at: THREE.Vector3; shown: string } | null>;
  for (const m of MEN) { hands[m] = seated.men[m].root.getObjectByName("hand_R")!; wristWas[m] = null; }
  const open = new Map<string, StackRead>();
  const laidAt = {} as Record<Man, { since: number; over: string } | null>;
  const drawnBefore = {} as Record<Man, boolean>;
  const sliceWas = {} as Record<Man, unknown>;
  for (const m of MEN) { laidAt[m] = null; drawnBefore[m] = false; sliceWas[m] = null; }
  type Slice = Record<string, unknown> & { action: string; variant: number; actionSince: number; before?: { action: string } | null };
  const world = (): World => night.engine.world as World;
  for (let n = 0; n < 400000 && !world().game.over; n++) {
    night.engine.step(1);
    const w = world();
    for (const who of MEN) {
      const st = (w.men as unknown as Record<string, Slice>)[who]!;
      let before = sliceWas[who];
      sliceWas[who] = structuredClone(st);
      if (PUSH_ACTIONS.has(st.action) && st.actionSince === w.tick) {
        out.pushes[who]++;
        const was = st.before?.action ?? "none";
        out.startsBefore[who][was] = (out.startsBefore[who][was] ?? 0) + 1;
        if (lay && st.before?.action !== "sip" && places[who].length > 0) {
          const f = places[who][out.laid[who] % places[who].length]!;
          out.laid[who]++;
          // Cut after the sip's step f.step: the sip began f.step + 1 puppet steps before this tick.
          const since = st.actionSince - (f.step + 1) * K;
          const rest = { action: "idle", variant: 0, since: since - 100 * K, line: null, lineSince: 0 };
          const sip = { action: "sip", variant: f.variant, since, line: null, lineSince: 0 };
          before = { ...structuredClone(st), action: "sip", variant: f.variant, actionSince: since, actionUntil: since + f.steps * K, before: rest, befores: [rest], cut: false, cutOf: null };
          Object.assign(st, { before: sip, befores: [sip, rest], cut: true, cutOf: sip });
          laidAt[who] = { since: st.actionSince, over: `${f.name} cut after step ${f.step}` };
          drawnBefore[who] = false;
        }
      }
      const live = w.things.list.filter((t: Thing) => t && t.data && t.data.mvSeat === who && PUSH_KINDS.has(t.data.mvKind as never) && !open.get(`${t.id}|${t.data.mvFirst}`)?.done);
      if (live.length === 0 && !PUSH_ACTIONS.has(st.action)) { drawnBefore[who] = false; continue; }
      const man = seated.men[who];
      // The tick before, where he was not drawn on it: as the whole sip where the cut is laid, as his own slice else.
      if (!drawnBefore[who] && before) man.drawAt({ ...w, tick: w.tick - 1, men: { ...w.men, [who]: before } } as World, w.tick - 1);
      drawnBefore[who] = true;
      const shown = man.drawAt(w, w.tick) as { now: { name: string; step: number } };
      man.root.updateMatrixWorld(true);
      {
        // (d): his right wrist's step onto this tick, where another step of a clip is first drawn on it and the tick before was drawn.
        const at = hands[who].getWorldPosition(new THREE.Vector3());
        const was = wristWas[who];
        const key = `${shown.now.name}@${shown.now.step}`;
        const push = PUSH_ACTIONS.has(st.action) ? st.actionSince : st.before && PUSH_ACTIONS.has(st.before.action) ? Number((st.before as unknown as { since: number }).since) : -1;
        if (was && was.tick === w.tick - 1 && (was.shown !== key || w.tick === st.actionSince + 1) && push >= 0) out.wrist.push({ man: who, seed, since: push, tick: w.tick, name: shown.now.name, step: shown.now.step, mm: at.distanceTo(was.at) * 1000, over: laidAt[who] && laidAt[who]!.since === push ? laidAt[who]!.over : "", part: !(PUSH_ACTIONS.has(st.action) || st.action === "idle") ? "after" : /\.sip\.\d+$/.test(shown.now.name) ? "way" : "push" });
        wristWas[who] = { tick: w.tick, at, shown: key };
      }
      const seen = new Set<THREE.Skeleton>();
      const pts: number[][] = [];
      for (const q of pads[who]) {
        if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
        q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
        pts.push([v.x, v.y, v.z]);
      }
      for (const t of live) {
        const key = `${t.id}|${t.data.mvFirst}`;
        const on = stepsOnMove(w.things.list, t);
        const d = drawnOnMove(w, t, w.tick);
        const p: number[] = d ? [...d.p] : [...t.p];
        let r = open.get(key);
        if (!r) {
          r = { seed, man: who, id: String(t.id), first: Number(t.data.mvFirst), since: -1, action: "", touch: -1, from: [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)], over: "", arrived: false, awayTicks: 0, awaySteps: new Set(), gapMostM: 0, gapAt: "", padAtTouchM: -1, worldDone: -1, lastMoved: -1, prev: null, letGo: -1, namedTouch: -1, namedLetGo: -1, moveCut: -1, namedCut: -1, done: false };
          open.set(key, r);
          out.stacks.push(r);
        }
        if (typeof t.data.mvSince === "number" && r.since < 0) {
          r.since = t.data.mvSince;
          r.action = String(t.data.mvAction);
          if (laidAt[who] && laidAt[who]!.since === r.since) r.over = laidAt[who]!.over;
        }
        if (on && !on.alone && r.touch < 0) r.touch = on.steps.touch;
        if (on && !on.alone) {
          r.letGo = on.steps.letGo;
          const named = namedTouchOf(on.move, w.tick, w);
          if (named !== null && typeof named === "object") { r.namedTouch = named.touch; r.namedLetGo = named.letGo ?? on.steps.letGo; r.namedCut = named.cutAt ?? -1; }
          r.moveCut = on.move.cutAt ?? -1;
        }
        const dp = Math.min(...pts.map((q) => far(q, p)));
        if (w.tick === r.touch) r.padAtTouchM = dp;
        if (dp <= NEAR_M) r.arrived = true;
        if (far(p, r.from) > 1e-9 && !r.arrived) {
          r.awayTicks++;
          r.awaySteps.add(`${shown.now.name}@${shown.now.step}`);
          if (dp > r.gapMostM) { r.gapMostM = dp; r.gapAt = `seed ${seed} tick ${w.tick}, drawn on ${shown.now.name} step ${shown.now.step}`; }
        }
        if (r.worldDone < 0 && !t.data.path && w.tick > r.first) r.worldDone = w.tick;
        if (r.prev && far(p, r.prev) > 1e-9) r.lastMoved = w.tick;
        if (d === null && !t.data.path && w.tick > r.first + 4) r.done = true;
        r.prev = p;
      }
    }
  }
  out.over = world().game.over;
  out.endTick = world().tick;
  return out;
};

const mm = (m: number): string => (m * 1000).toFixed(1);

/** What a man's stacks read over the nights given; `laidOnly`: the stacks of pushes laid over a sip alone. */
const sumOf = (who: Man, nights: readonly Night[], laidOnly: boolean) => {
  const stacks = nights.flatMap((n) => n.stacks).filter((r) => r.man === who && r.touch >= 0 && (!laidOnly || r.over !== ""));
  const away = stacks.filter((r) => r.awayTicks > 0);
  const worst = away.reduce<StackRead | null>((a, r) => (!a || r.gapMostM > a.gapMostM ? r : a), null);
  const afterPath = stacks.map((r) => (r.worldDone >= 0 && r.lastMoved > r.worldDone ? r.lastMoved - r.worldDone : 0));
  const afterStart = stacks.map((r) => (r.since >= 0 && r.lastMoved >= 0 ? r.lastMoved - r.since : 0));
  return {
    stacks: stacks.length, away: away.length, ticks: away.reduce((a, r) => a + r.awayTicks, 0), steps: away.reduce((a, r) => a + r.awaySteps.size, 0),
    stepsMost: away.reduce((a, r) => Math.max(a, r.awaySteps.size), 0), gapMostM: worst?.gapMostM ?? 0, gapAt: worst ? `${worst.gapAt}, his "${worst.action}" over ${worst.over || "no sip"}` : "",
    padAtTouchMostM: stacks.reduce((a, r) => Math.max(a, r.padAtTouchM), 0), afterPathStacks: afterPath.filter((x) => x > 0).length, afterPathMost: Math.max(0, ...afterPath), afterStartMost: Math.max(0, ...afterStart),
  };
};

/** The three nights of a tier, every push laid over a sip (`lay`) or as they are; walked once a file. */
const walked = new Map<string, Promise<Night[]>>();
const nightsOf = (tier: Tier, lay: boolean): Promise<Night[]> => {
  const key = `${tier}|${lay}`;
  let made = walked.get(key);
  if (!made) {
    made = (async () => {
      const seated = await seatMen(tier);
      try {
        const out: Night[] = [];
        for (const seed of SEEDS) out.push(await walk(seated, seed, lay));
        return out;
      } finally {
        seated.leave();
      }
    })();
    walked.set(key, made);
  }
  return made;
};

describe("the reader reads nothing of its own making", () => {
  it("unlaid, rough, seed 2: no push of the night cuts a sip, and no stack is drawn away before the hand is at it", async () => {
    const seated = await seatMen("rough");
    try {
      const n = await walk(seated, 2, false);
      for (const who of MEN) {
        const s = sumOf(who, [n], false);
        console.log(`MEASURED ${who}, rough, seed 2, list read, night ${n.over ? "over" : "not over"} at tick ${n.endTick}, UNLAID: ${n.pushes[who]} pushes, the start before them: ${Object.entries(n.startsBefore[who]).map(([a, c]) => `"${a}" ${c}`).join(", ")}; ${s.stacks} stacks with the hand's steps; away before the hand ${s.away} stacks, ${s.ticks} ticks`);
        expect(n.pushes[who], `${who}: pushes in the night`).toBeGreaterThan(0);
        expect(s.stacks, `${who}: stacks with the hand's steps`).toBeGreaterThan(0);
        expect(n.startsBefore[who]["sip"] ?? 0, `${who}: pushes of the night that cut a sip`).toBe(0);
        expect(s.away, `${who}: stacks drawn away before a pad was within 30 mm, unlaid`).toBe(0);
      }
    } finally {
      seated.leave();
    }
  }, 300_000);
});

describe("a push that cuts a sip with the glass in the hand: the drawn stack never leaves before the hand is at it (B2772 (2), B2815; the cuts laid by hand)", () => {
  for (const tier of ["rough", "film"] as const) {
    const read = (t: Tier): Promise<Night[]> => nightsOf(t, true);
    for (const who of MEN) {
      it(`${tier}, ${who}: three whole nights of the page (night.first, seeds 2, 1987, 3), every push of his laid over a sip by hand`, async () => {
        const ns = await read(tier);
        const s = sumOf(who, ns, true);
        const laid = ns.reduce((a, n) => a + n.laid[who], 0);
        console.log(
          `MEASURED ${who}, ${tier}, list read, CUTS LAID BY HAND (${ns.map((n) => `seed ${n.seed} ${n.over ? "over" : "not over"} at tick ${n.endTick}`).join("; ")}): ${laid} pushes laid over a sip at ${placesOf(who).length} places in turn, ${s.stacks} stacks with the hand's steps in them.\n` +
            `  away before the hand (drawn elsewhere than where it lay, no pad yet within ${NEAR_M * 1000} mm): ${s.away} stacks, ${s.ticks} ticks, ${s.steps} drawn steps stack by stack (the most for one stack ${s.stepsMost}); the largest gap ${mm(s.gapMostM)} mm${s.gapAt ? ` (${s.gapAt})` : ""}; the nearest pad at the touch at the most ${mm(s.padAtTouchMostM)} mm off.\n` +
            `  printed, no bar (for B2815 (c)): a stack is last drawn moving at the most ${s.afterStartMost} ticks after his action began; after the engine's own path of it is done in ${s.afterPathStacks} stacks, at the most ${s.afterPathMost} ticks after.`,
        );
        expect(laid, "pushes laid over a sip").toBeGreaterThan(0);
        expect(s.stacks, "stacks with the hand's steps in the laid pushes").toBeGreaterThan(0);
        expect(s.away, `stacks drawn away before the hand is at them (${s.ticks} ticks, ${s.steps} drawn steps, the largest gap ${mm(s.gapMostM)} mm: ${s.gapAt})`).toBe(0);
      }, 900_000);
    }
  }
});

// (c) AND (d) OF THE LEAD'S B2813 (2), Dec 7, 2026, added by the men's builder to the holds' builder's rows above
// ("take the holds' row as it is and add (c) and (d)"):
//   (c) "The engine's ticks, the pot and every word time stay as they are; only the drawn stack waits. Its arrival
//       stays on the clock's tick while the slide left is at least half its own length in ticks; if less, it
//       arrives late by the difference and the row prints that number."
//   (d) "No jump is bought with it: the wrist's step on the way stays under the wrist's builder's bar (his
//       walkhome-cutters row, 30.0 mm over the cutter's own)."
// READ ON THE ROUGH FILES, the same three nights walked twice: every push laid over a sip, and as they are. A stack
// is the same stack in both by its id and the tick its way begins.
//   THE CLOCK'S TICK OF ARRIVAL: the last tick the stack is drawn moving in the night as it is.
//   THE SLIDE'S OWN LENGTH: from the giver's let go to that tick, in the night as it is.
//   THE SLIDE LEFT: from the let go his namer names in the laid night to the clock's tick of arrival (under 0: the
//   drawn hand lets go after the clock's arrival).
//   THE HAND'S LATENESS: the touch his namer names less the giver's.
// THE BARS, said here and not tuned toward. The lead's (c): the engine's own path of every stack is done on the same
// tick laid and as it is, and the nights end on the same ticks; a stack with the slide left at least half its own
// length arrives on the clock's tick (0 ticks late). IN A ROW OF ITS OWN, the lead's B2959, Dec 7, 2026, 4:46 PM MT
// ("Half two is the lead's bar from now, in these words: no stack arrives more than 1 tick later than the hand is
// late. ... Print every stack's lateness in the row; 2 ticks or more on any stack is red"). Before B2959 that half
// was the men's builder's own reading (no stack later than the hand is late, 0 ticks), in one row with (c), and was
// called the lead's here, wrongly. The 1 tick, STATED from the table's code and not run apart: the slide of a move
// that is cut on the clock while his drawn hand still carries the stack has a least of ceil(0.2 s x 60) = 12 ticks
// (src/scenes/table/handsteps.ts, aloneLeastSeconds), which can be longer than the giver's own slide.
// THE BAR NOW, the lead's B2978 (4), Dec 7, 2026, 5:20 PM MT, in place of B2959's 1 tick ("The bar becomes the
// cause's own size and no looser: a stack may arrive later than the hand is late by no more than 12 ticks less its
// slide's own length (never under 0), and only where its move was cut on the clock before the late let go; any
// other stack later than the hand by 1 tick or more is red. The row prints how many stacks use that allowance and
// the most (today 2 stacks, the most 3 ticks)"). SEEN FAILING under B2959's 1 tick on the trial 7fcdf94a (Dec 7,
// 5:17 PM MT): Vince, seed 3, stack.Vince.31, his "call" since 45,632: a slide of 9 ticks after the giver's let
// go, of 12 after his namer's (the move cut on the clock at 45,736, his namer's let go 45,772): 3 ticks later than
// the hand is late; stack.Vince.29: 11 against 12, 1 tick. The 12 is read from the table's own number
// (STEPS.aloneLeastSeconds x the clock's ticks a second, rounded up), not written here a second time. (d): his right
// wrist's step onto a tick, where it is over 60 mm, is no more than 30.0 mm over the step onto the same step of the
// same clip in the same push of the night as it is (the cutter's own), on the steps of the push's own clip: the way
// in, the push and its way out. The step onto the push's first tick is not read: there this file lays the sip under
// his push, and the jump is the laying's. Printed apart with no bar here: the steps of the cut sip's way home drawn
// before the clip (not the reach's; tests/men.sip), and the steps of a later start's clip drawn over the push's late
// clip (a second cut; tests/men.sipcuts).
const WRIST_MM = 60;
const ARRIVALS = new Map<string, { stacks: number; missing: number; engine: number; halfLate: number; later: number; later2: number; first: string; laterList: string[]; every: string[]; byOver: string; allowed: number; allowedMost: number; red: string[] }>();
const WRIST_OVER_OWN_MM = 30.0;
interface PartRead { read: number; over60: number; bad: number; most: number; mostAt: string; excess: number; excessAt: string; list: { mm: number; where: string }[] }
interface WristRead { way: PartRead; push: PartRead; after: PartRead; plainMost: number; pushes: number; noStack: number }
/** His right wrist's steps in the pushes laid over a sip, by part, against the same pushes of the nights as they are. */
const wristOf = async (who: Man): Promise<WristRead> => {
  const laid = await nightsOf("rough", true), plain = await nightsOf("rough", false);
  // the way's even step of the night as it is is drawn on the tick after the action's first, under the same step: the larger of the two
  const own = new Map<string, number>();
  let plainMost = 0;
  for (const n of plain) for (const x of n.wrist) if (x.man === who) { const key = `${n.seed}|${x.since}|${x.name}@${x.step}`; own.set(key, Math.max(own.get(key) ?? 0, x.mm)); plainMost = Math.max(plainMost, x.mm); }
  const part = (): PartRead => ({ read: 0, over60: 0, bad: 0, most: 0, mostAt: "", excess: 0, excessAt: "", list: [] });
  const out: WristRead = { way: part(), push: part(), after: part(), plainMost, pushes: 0, noStack: 0 };
  for (const n of laid) {
    const withStack = new Set<number>();
    for (const r of n.stacks) if (r.man === who && r.touch >= 0) withStack.add(r.since);
    const seen = new Set<number>();
    for (const x of n.wrist) {
      // The step onto the push's own first tick is the laying's (this file writes a sip under way into his slice there), not the game's.
      if (x.man !== who || x.over === "" || x.tick === x.since) continue;
      if (!seen.has(x.since)) { seen.add(x.since); if (withStack.has(x.since)) out.pushes++; else out.noStack++; }
      if (!withStack.has(x.since)) continue;
      const c = out[x.part];
      c.read++;
      const o = x.part === "push" ? (own.get(`${n.seed}|${x.since}|${x.name}@${x.step}`) ?? 0) : 0;
      const where = `seed ${n.seed} tick ${x.tick}, ${x.name} step ${x.step}, his push since ${x.since} over ${x.over}: ${x.mm.toFixed(1)} mm${x.part === "push" ? `, the same step as it is ${o.toFixed(1)} mm` : ""}`;
      if (x.mm > c.most) { c.most = x.mm; c.mostAt = where; }
      if (x.mm <= WRIST_MM) continue;
      c.over60++;
      c.list.push({ mm: x.mm, where });
      if (x.mm - o > c.excess) { c.excess = x.mm - o; c.excessAt = where; }
      if (x.mm - o > WRIST_OVER_OWN_MM) c.bad++;
    }
  }
  return out;
};
/** The table's least slide of a stack that goes alone, in ticks (the lead's B2978 (4): "12 ticks"): the table's own number, read where the table reads it. */
const ALONE_LEAST_TICKS = Math.ceil(TABLE_STEPS.aloneLeastSeconds * config.clock.tickHz);
describe("a push that cuts a sip: only the drawn stack waits, and no jump is bought with it (B2813 (2)(c), (d); rough, the cuts laid by hand)", () => {
  for (const who of MEN) {
    const arrivals = async (): Promise<{ stacks: number; missing: number; engine: number; halfLate: number; later: number; later2: number; first: string; laterList: string[]; every: string[]; byOver: string; allowed: number; allowedMost: number; red: string[] }> => {
      const got = ARRIVALS.get(who);
      if (got) return got;
      const laterList: string[] = [], every: string[] = [];
      let later2 = 0, allowed = 0, allowedMost = 0;
      const red: string[] = [];
      const byOver = new Map<number, number>();
      const laid = await nightsOf("rough", true), plain = await nightsOf("rough", false);
      let stacks = 0, engine = 0, missing = 0, half = 0, halfLate = 0, later = 0, lateMost = 0, lateLeast = Infinity, arrMost = 0, arrLeast = Infinity, ownMost = 0, ownLeast = Infinity, leftMost = -Infinity, leftLeast = Infinity, same = 0, overDiff = 0, diffMost = 0, diffLeast = Infinity;
      let first = "";
      for (const n of laid) {
        const u = plain.find((x) => x.seed === n.seed)!;
        expect(n.endTick, `seed ${n.seed}: the night's last tick, laid against as it is`).toBe(u.endTick);
        for (const r of n.stacks) {
          if (r.man !== who || r.touch < 0 || r.over === "") continue;
          stacks++;
          const o = u.stacks.find((x) => x.id === r.id && x.first === r.first);
          if (!o) { missing++; continue; }
          if (o.worldDone !== r.worldDone) engine++;
          const late = r.namedTouch >= 0 ? r.namedTouch - r.touch : 0;
          const own = o.lastMoved - o.letGo, left = o.lastMoved - (r.namedLetGo >= 0 ? r.namedLetGo : o.letGo), arr = r.lastMoved - o.lastMoved;
          lateMost = Math.max(lateMost, late); lateLeast = Math.min(lateLeast, late);
          arrMost = Math.max(arrMost, arr); arrLeast = Math.min(arrLeast, arr);
          ownMost = Math.max(ownMost, own); ownLeast = Math.min(ownLeast, own);
          leftMost = Math.max(leftMost, left); leftLeast = Math.min(leftLeast, left);
          if (arr === late) same++;
          // "if less, it arrives late by the difference": read here as half its own length less the slide left.
          const diff = Math.max(0, Math.ceil(own / 2) - left);
          diffMost = Math.max(diffMost, diff); diffLeast = Math.min(diffLeast, diff);
          if (arr > diff) overDiff++;
          const where = `seed ${n.seed} ${r.id}, his "${r.action}" since ${r.since} over ${r.over}: the hand ${late} ticks late, the slide's own length ${own}, left ${left}, arrives ${arr} ticks late`;
          if (left * 2 >= own) { half++; if (arr !== 0) { halfLate++; if (!first) first = where; } }
          every.push(`${n.seed} ${r.id.replace("stack.", "")} ${late}/${arr}`);
          byOver.set(arr - late, (byOver.get(arr - late) ?? 0) + 1);
          if (arr > late + 1) later2++;
          // B2978 (4): the allowance is the cause's own size, and only where the move was cut on the clock before the late let go.
          const cutBefore = r.moveCut >= 0 && r.namedLetGo >= 0 && r.moveCut < r.namedLetGo;
          const allowance = cutBefore ? Math.max(0, ALONE_LEAST_TICKS - own) : 0;
          if (arr > late) {
            if (arr - late > allowance) red.push(`${where}: ${arr - late} ticks later than the hand is late, the allowance ${allowance} (${cutBefore ? `${ALONE_LEAST_TICKS} less the slide's own ${own}` : "its move was not cut on the clock before the late let go"})`);
            else { allowed++; allowedMost = Math.max(allowedMost, arr - late); }
          }
          if (arr > late) { later++; if (!first) first = where; laterList.push(`${where}; giver's touch ${o.touch}, let go ${o.letGo}, rest ${o.lastMoved}; his namer's touch ${r.namedTouch}, let go ${r.namedLetGo}, the move cut on the clock at ${r.moveCut < 0 ? "no tick" : r.moveCut}, his namer's cut ${r.namedCut < 0 ? "none" : r.namedCut}, rest ${r.lastMoved} (a slide of ${r.lastMoved - r.namedLetGo} ticks after his let go against ${own} after the giver's)`); }
        }
      }
      console.log(`MEASURED ${who}, rough, list read, three nights laid against the same three as they are: ${stacks} stacks of the laid pushes; the engine's own path done on another tick in ${engine}, not in the night as it is ${missing}. The hand ${lateLeast} to ${lateMost} ticks late; the slide's own length ${ownLeast} to ${ownMost} ticks; the slide left ${leftLeast} to ${leftMost} ticks; the stack arrives ${arrLeast} to ${arrMost} ticks after the clock's tick (as late as the hand in ${same} of ${stacks}). Stacks with the slide left at least half its own length: ${half}, of them not on the clock's tick ${halfLate}; stacks arriving later than the hand is late: ${later}. PRINTED, NO BAR HERE (the slide after a late let go is the table's reader's, its whole own length yet): half the slide's own length less the slide left is ${diffLeast} to ${diffMost} ticks; stacks arriving later than that: ${overDiff} of ${stacks}${first ? `; the first: ${first}` : ""}`);
      const out = { stacks, missing, engine, halfLate, later, later2, first, laterList, every, allowed, allowedMost, red, byOver: [...byOver.entries()].sort((x, y) => x[0] - y[0]).map(([k, v]) => `${k}: ${v}`).join(", ") };
      ARRIVALS.set(who, out);
      return out;
    };
    it(`${who}: the engine's ticks are the same laid and as they are; a stack arrives on the clock's tick while the slide left is at least half its own length`, async () => {
      const a = await arrivals();
      expect(a.stacks).toBeGreaterThan(0);
      expect(`${a.missing} stacks not in the night as it is, ${a.engine} with the engine's own path done on another tick`).toBe("0 stacks not in the night as it is, 0 with the engine's own path done on another tick");
      expect(`${a.halfLate} stacks with half their slide left that are not on the clock's tick`).toBe("0 stacks with half their slide left that are not on the clock's tick");
    }, 900_000);
    it(`${who}: no stack arrives later than the hand is late, but by ${ALONE_LEAST_TICKS} ticks less its slide's own length at the most where its move was cut on the clock before the late let go (the lead's B2978 (4)); every stack's lateness printed`, async () => {
      const a = await arrivals();
      console.log(`MEASURED ${who}, rough, list read, three nights laid: of ${a.stacks} stacks, arriving later than the hand is late ${a.later}, by 2 ticks or more ${a.later2}; USING THE ALLOWANCE of B2978 (4) (${ALONE_LEAST_TICKS} ticks less the slide's own length, the move cut on the clock before the late let go) ${a.allowed} stacks, the most ${a.allowedMost} ticks; later than the allowance ${a.red.length}. Stacks by the ticks the arrival is later than the hand is late (under 0: sooner): ${a.byOver}.${a.laterList.map((x) => `\n  LATER: ${x}`).join("")}\n  EVERY STACK, seed, stack, the hand's ticks late / the arrival's ticks late: ${a.every.join("; ")}`);
      expect(a.stacks).toBeGreaterThan(0);
      expect(a.every.length).toBe(a.stacks);
      expect(`${a.red.length} of ${a.stacks} stacks arriving later than the hand is late by more than the allowance${a.red.length ? `: ${a.red.join(" | ")}` : ""}`).toBe(`0 of ${a.stacks} stacks arriving later than the hand is late by more than the allowance`);
    }, 900_000);
    // The lead's B2906, Dec 7, 2026: "A ROW THAT BARS IT, seen failing on (iii) first, since no row bars it today: in
    // tests/men.moneyhand, the pushes laid over a sip in the three nights: 0 right-wrist steps over 60 mm (print
    // the largest and its clip steps)." SEEN FAILING on (iii), the way home of 22 thinned to 18 by strides of two
    // clip steps (Dec 7, 3:35 PM MT): Vince 177 steps of the way home over 60 mm, the largest 107.1 mm (sip.1 steps
    // 46 to 48 to 50). Read here: the steps of the cut sip's way home and of the push's own clip, while his slice
    // is the push or his rest after it. A push with no stack on its own move is not read (an ante whose stack went
    // with his top up: in the night as it is he comes into it from the top up, never from a sip).
    it(`${who}: no step of his right wrist is over ${WRIST_MM} mm on the sip's steps home and the push's own clip`, async () => {
      const r = await wristOf(who);
      const all = [...r.way.list, ...r.push.list].sort((a, b) => b.mm - a.mm);
      console.log(`MEASURED ${who}, rough, list read, hand_R, the pushes of three nights laid over a sip (${r.pushes} with a stack on their own move, ${r.noStack} without, not read), steps first drawn: on the sip's steps home ${r.way.read}, over ${WRIST_MM} mm ${r.way.over60}, the largest ${r.way.most.toFixed(1)} mm (${r.way.mostAt}); on the push's own clip ${r.push.read}, over ${WRIST_MM} mm ${r.push.over60}, the largest ${r.push.most.toFixed(1)} mm (${r.push.mostAt}).${all.length ? ` Over ${WRIST_MM} mm, worst first: ${all.slice(0, 12).map((x) => x.where).join(" | ")}` : ""} The nights as they are: the largest step in a push ${r.plainMost.toFixed(1)} mm.`);
      expect(r.way.read + r.push.read).toBeGreaterThan(1000);
      expect(`${r.way.over60 + r.push.over60} steps over ${WRIST_MM} mm, the largest ${Math.max(r.way.most, r.push.most) > WRIST_MM ? Math.max(r.way.most, r.push.most).toFixed(1) : "0.0"} mm`).toBe(`0 steps over ${WRIST_MM} mm, the largest 0.0 mm`);
    }, 900_000);
    it(`${who}: his right wrist's step on a step of the push's own clip, where over ${WRIST_MM} mm, is no more than ${WRIST_OVER_OWN_MM.toFixed(1)} mm over the same step of the same push as it is`, async () => {
      const r = await wristOf(who);
      console.log(`MEASURED ${who}, rough, list read, hand_R, the push's own clip in the pushes laid over a sip: ${r.push.read} steps; over ${WRIST_MM} mm ${r.push.over60}; more than ${WRIST_OVER_OWN_MM.toFixed(1)} mm over the same step as it is: ${r.push.bad}${r.push.excessAt ? `, the most ${r.push.excess.toFixed(1)} mm (${r.push.excessAt})` : ""}`);
      expect(r.push.read).toBeGreaterThan(0);
      expect(r.push.bad, `${who}: steps of his right wrist on the push's own clip over ${WRIST_MM} mm and more than ${WRIST_OVER_OWN_MM.toFixed(1)} mm over the same step as it is; the worst ${r.push.excess.toFixed(1)} mm (${r.push.excessAt})`).toBe(0);
    }, 900_000);
    // The lead's B2906: "The second-cut numbers you print apart (a later start drawn over the late push clip: Vince
    // 126.8 mm, Donnie 214.3 mm) get a row of their own with the NOT MET mark and those numbers in this same commit;
    // their mend follows (d)." SEEN FAILING before the mend (Dec 7, 4:11 PM MT, the way home at 22 steps): Vince 4
    // steps over 60 mm of 54, the largest 93.0 mm (lean-back.1 step 0, seed 1987 tick 35,280); Donnie 35 of 200, the
    // largest 214.3 mm (lean-back.2 step 0, seed 1987 tick 96,432); and the first row of this file with it: Vince's
    // stack of that push away 18 ticks with no hand at it. The mend (src/scenes/men/drawn.ts, `at`: any start on
    // the clock's end of a clip drawn late waits for the clip's last step) came before the commit, so the mark is
    // not carried. Read here: every step drawn while a later start's slice is his and the push's stack is not done.
    it(`${who}: while a later start's slice is on over the push's late clip, no step of his right wrist is over ${WRIST_MM} mm`, async () => {
      const r = await wristOf(who);
      console.log(`MEASURED ${who}, rough, list read, hand_R, drawn while a later start's slice is on over the late clip of a push laid over a sip: ${r.after.read} steps first drawn, over ${WRIST_MM} mm ${r.after.over60}, the largest ${r.after.most.toFixed(1)} mm (${r.after.mostAt}).${r.after.list.length ? ` Worst first: ${r.after.list.sort((a, b) => b.mm - a.mm).slice(0, 8).map((x) => x.where).join(" | ")}` : ""}`);
      expect(r.after.read).toBeGreaterThan(0);
      expect(`${r.after.over60} steps over ${WRIST_MM} mm, the largest ${r.after.most > WRIST_MM ? r.after.most.toFixed(1) : "0.0"} mm`).toBe(`0 steps over ${WRIST_MM} mm, the largest 0.0 mm`);
    }, 900_000);
  }
});
