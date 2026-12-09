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

const SEEDS = [1987] as const;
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


// PROBE (the lead's B5201 (1)): Donnie's right wrist around seed 1987 tick 98,616, the pushes laid over a sip. Not a rule; removed after the read.
import { writeFileSync } from "node:fs";
it("PROBE: Donnie's wrist steps of his push since 98,532, seed 1987, laid", async () => {
  const laid = await nightsOf("rough", true);
  const out: string[] = [];
  for (const n of laid) {
    out.push(`seed ${n.seed}, rough, laid; the night's last tick ${n.endTick}`);
    for (const r of n.stacks) if (r.man === "Donnie" && r.since >= 98_400 && r.since <= 98_700) out.push(`stack ${JSON.stringify(r)}`);
    const rows = n.wrist.filter((x) => x.man === "Donnie" && x.since >= 98_400 && x.since <= 98_700);
    out.push(`wrist steps read of those pushes: ${rows.length}; by part: way ${rows.filter((x) => x.part === "way").length}, push ${rows.filter((x) => x.part === "push").length}, after ${rows.filter((x) => x.part === "after").length}`);
    for (const x of rows) out.push(` tick ${x.tick} | since ${x.since} | ${x.name} step ${x.step} | ${x.part} | ${x.mm.toFixed(2)} mm | over ${x.over}`);
    const after = n.wrist.filter((x) => x.man === "Donnie" && x.part === "after" && x.over !== "" && x.tick !== x.since);
    out.push(`all of Donnie's "after" steps of the night with a laid cut: ${after.length}; the five largest: ${[...after].sort((a, b) => b.mm - a.mm).slice(0, 5).map((x) => `${x.mm.toFixed(1)} mm at ${x.tick} (${x.name} step ${x.step}, since ${x.since})`).join("; ")}`);
  }
  writeFileSync(process.env.PROBE_OUT ?? "/tmp/gen/wr/tick98616/out.txt", out.join("\n") + "\n");
  expect(out.length).toBeGreaterThan(0);
}, 600_000);
