// B720 (lead, Dec 5, 2026): "IN AN OVERRUN THE STACKS DO NOT SLIDE ALONE: NOTHING ON THE TABLE MOVES WITHOUT THE HAND."
//
// (a) No Sal action's touch may come after its cutAt (sal.action.call.2 chips_grab@20 / call_set@25 and
//     sal.action.top-up-his-money.1 wallet_out@16 / chips_grab@24 hold actionUntil through letGo without
//     moving busyUntil, so wait growth for the player and other men is 0.000 s).
// (b) Over hand.whole (seeds 2, 5, 9) and night.first (seed 2): at every tick in which a chip, stack, card,
//     or glass of Sal's moves under Sal's StepsGiver / sip carry, a hand of his holds it (rides at holdAt)
//     or it is in the flight of a toss/slide thrown by one of the named clips below (<= 60 mm/tick). 0 ticks
//     otherwise (0 overrun slides where touch > cutAt; 0 noSteps on discard). B8839: the seated
//     live change push has no clip; prove its hand, direction and arrival from every drawn frame.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, stillInputs, type Vec3, type World, type Thing } from "../src/core/world";
import { createRandom } from "../src/core/random";
import { system } from "../src/scenes/table";
import { HAND } from "../src/scenes/table/queries";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { kindOf, yawOf } from "../src/scenes/table/kinds";
import { outlineOverlap } from "../src/scenes/table/putplace";
import { rollBreakHomeArgs, rollBreakInHand, rollBreakStepsOf, rollBreakTicks } from "../src/scenes/sal/built/rollbreak";
import { FINE } from "../src/scenes/sal/built/fine";
import { breakRoll, moneyOf, moneySpotOf, potOf, pushToPot, worthOf } from "../src/scenes/table/money";
import { startNight } from "../src/capture/worldtake";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { joinFromDisk, builtOnDisk } from "../src/scenes/sal/built/testing";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { playedFor } from "../src/scenes/sal/built/played";
import {
  STEPS,
  forgetNoSteps,
  handStepsOf,
  landingTickOf,
  moveOf,
  placeOnMove,
  registerHandSteps,
  type HandMove,
  type HandSteps,
} from "../src/scenes/table/handsteps";

/** Named Sal clips that throw or slide a table thing into post-release flight after `letGo`. */
export const SAL_TOSS_CLIPS: ReadonlySet<string> = new Set([
  "sal.action.deal.1",
  "sal.action.deal.2",
  "sal.action.deal.3",
  "sal.action.deal-the-draw.1",
  "sal.action.deal-the-draw.2",
  "sal.action.deal-the-draw.3",
  "sal.action.push-a-bet.1",
  "sal.action.push-a-bet.2",
  "sal.action.push-a-bet.3",
  "sal.action.call.1",
  "sal.action.call.2",
  "sal.action.call.3",
  "sal.action.raise.1",
  "sal.action.raise.2",
  "sal.action.raise.3",
  "sal.action.fold.1",
  "sal.action.fold.2",
  "sal.action.fold.3",
  "sal.action.pull-in-the-pot.1",
  "sal.action.pull-in-the-pot.2",
  "sal.action.pull-in-the-pot.3",
  "sal.action.push-the-pot.1",
  "sal.action.push-the-pot.2",
  "sal.action.push-the-pot.3",
  "sal.action.top-up-his-money.1",
  "sal.action.ask-for-cards.1",
  "sal.action.ask-for-cards.2",
  "sal.action.ask-for-cards.3",
  "sal.action.swap-cards.1",
]);

const dist3 = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const clock = clockNumbers(config);
const worth = Math.round(config.game.rollValue / config.game.stackValue);
type Destination = "pile" | "pot" | "wrong";
type Frame = {
  tick: number; id: string; part: string; hidden: boolean; p: Vec3;
  active: boolean; bone: number; grip: Vec3; destination: Destination;
  settled: boolean; target: Vec3; restingAt: Vec3 | null;
};
// B9259. What the table itself draws of a thing on one tick: `seen` false where it draws nothing of it.
type TableRow = { tick: number; seen: boolean; p: Vec3; part: string | null };
type MoveRead = { mv: HandMove; steps: HandSteps | null; frames?: Frame[]; table?: TableRow[] };
const destinationOf = (t: Thing): Destination =>
  t.owner === "You" && moneySpotOf(t) === "pile" ? "pile" :
    t.owner === null && moneySpotOf(t) === "pot" ? "pot" : "wrong";
const flat = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const toward = (a: Vec3, b: Vec3, to: Vec3) =>
  (b[0] - a[0]) * (to[0] - b[0]) + (b[2] - a[2]) * (to[2] - b[2]) > 0;

// B8839. Don't infer contact from holdAt alone: the giver and placeOnMove agree even
// when his rendered fingers are elsewhere. Same 60 mm bone limit and >3 mm carry as
// table.awardride. Test the moving hand AND the piece on the last held step, not
// the first unheld step (the table always sends that one to its destination).
const faults = ({ mv, steps, frames = [] }: MoveRead): string[] => {
  if (mv.seat !== "Sal" || mv.action !== "break a roll" || mv.kind !== "change_out" ||
      mv.thingKind !== "stack" || !mv.fromHand || mv.args?.length !== 0 || mv.cutAt !== null ||
      mv.of !== worth || !Number.isInteger(mv.nth) || mv.nth < 0 || mv.nth >= worth) return ["wrong seated stamp"];
  if (!steps) return ["missing giver"];
  const { touch, letGo } = steps;
  if (!(touch >= mv.first && touch >= mv.actionSince && letGo > touch && mv.actionUntil !== undefined &&
        letGo < mv.actionUntil && Number.isInteger(touch) && Number.isInteger(letGo))) return ["missing release"];
  const errors = new Set<string>();
  const landing = landingTickOf(mv, steps, clock.tickHz);
  const held = frames[letGo - touch];
  const prior = frames[letGo - touch - 1];
  const first = frames[0], last = frames.at(-1);
  if (!held || !prior || !first || !last) return ["incomplete carry"];
  if (!(dist3(first.p, held.p) > 0.003 && dist3(first.grip, held.grip) > 0.003)) errors.add("not carried");
  for (const [i, f] of frames.entries()) {
    const prev = frames[i - 1];
    if (f.tick !== touch + i || f.id !== mv.thing || f.hidden) errors.add("interrupted");
    if (f.destination === "wrong" || f.destination !== first.destination) errors.add("wrong destination");
    if (prev && !(dist3(prev.p, f.p) <= STEPS.stepMostM + 1e-6)) errors.add("over 60 mm");
    if (f.tick <= letGo) {
      if (!f.active || f.part !== "rides") errors.add("interrupted");
      if (!(f.bone <= 0.06 && dist3(f.p, f.grip) <= STEPS.touchMostM &&
            dist3(f.p, steps.holdAt(f.tick)) <= 1e-6)) errors.add("no contact");
    } else if (f.tick < landing) {
      if (f.part !== "goes") errors.add("interrupted");
    } else if (f.part !== "landed" || !(dist3(f.p, f.target) <= 1e-6)) errors.add("no arrival");
  }
  // The pile height can change during settlement. Require the original x/z, the
  // current full 3D table endpoint and actual rest, not the stale data.toY.
  if (!last.settled || !(flat(last.p, mv.to) <= 1e-6 && dist3(last.p, last.target) <= 1e-6)) errors.add("no arrival");
  // B8886. Not just a computed end tick or a self-comparison against move.to:
  // compare the first visual arrival and the final draw with the observed resting
  // object. The world may settle a tick later than the table shows the landing.
  const contact = frames.find(f => f.part === "landed") ?? held;
  if (!last.restingAt || !(dist3(last.p, last.restingAt) <= 1e-6 &&
      dist3(contact.p, last.restingAt) <= 1e-6 && flat(last.restingAt, mv.to) <= 1e-6)) errors.add("no target contact");
  if (dist3(held.p, last.p) > 1e-6) {
    if (last.part !== "landed" || last.tick < landing) errors.add("no arrival");
    if (!toward(prior.p, held.p, last.p) || !toward(prior.grip, held.grip, last.p)) errors.add("wrong release direction");
  } else if (frames.some(f => f.tick > letGo && (f.part === "goes" || dist3(f.p, held.p) > 1e-6))) errors.add("not delivered in hand");
  return [...errors];
};

// Rule (b) on the hand's own model (placeOnMove), as it has always been counted: a moving tick that is neither
// riding in his hand nor the flight of a named toss clip his hand had, and a flight tick over 60 mm.
const modelTicks = (mv: HandMove, steps: HandSteps, isTossClip: boolean, tickHz: number): { unhanded: number; over: number } => {
  let unhanded = 0, over = 0;
  const start = placeOnMove(mv, steps, mv.first, tickHz);
  let hadHand = start.part === "rides";
  let prev = start.p;
  const endTick = Math.max(steps.letGo, mv.first) + 120;
  for (let tick = mv.first + 1; tick <= endTick; tick++) {
    const cur = placeOnMove(mv, steps, tick, tickHz);
    if (cur.part === "rides") hadHand = true;
    const stepM = dist3(prev, cur.p);
    if (stepM > 1e-5) {
      if (cur.part === "goes") {
        if (!isTossClip || !hadHand) unhanded++;
        if (stepM > STEPS.stepMostM + 1e-6) over++;
      } else if (cur.part !== "rides" && cur.part !== "landed") {
        unhanded++;
      }
    }
    prev = cur.p;
    if (cur.part === "landed") break;
  }
  return { unhanded, over };
};

// B9259 (the lead, Dec 16, 2026: "adjust reader to use the table's own output", "Keep strict time/distance bars
// unchanged"). The same rule (b), the same 1e-5 m and 60 mm, on what the table itself drew of the thing, tick by
// tick, in place of the model: a step is from the last tick it was drawn to this one, so a thing that is drawn
// again somewhere else has moved; a tick it is not drawn on (away, hidden) is no step.
const tableTicks = (rows: readonly TableRow[], isTossClip: boolean): { unhanded: number; over: number; ticks: number[] } => {
  let unhanded = 0, over = 0, hadHand = false;
  const ticks: number[] = [];
  let prev: TableRow | null = null;
  for (const row of rows) {
    if (!row.seen) continue;
    if (row.part === "rides") hadHand = true;
    const stepM = prev ? dist3(prev.p, row.p) : 0;
    if (stepM > 1e-5) {
      if (row.part === "goes") {
        if (!isTossClip || !hadHand) { unhanded++; ticks.push(row.tick); }
        if (stepM > STEPS.stepMostM + 1e-6) over++;
      } else if (row.part !== "rides" && row.part !== "landed") {
        unhanded++;
        ticks.push(row.tick);
      }
    }
    prev = row;
    if (row.part === "landed") break;
  }
  return { unhanded, over, ticks };
};

const checkGroup = (group: MoveRead[]) => {
  if (group.length !== worth || new Set(group.map(r => r.mv.first)).size !== 1 ||
      new Set(group.map(r => r.mv.actionSince)).size !== 1 || new Set(group.map(r => r.mv.thing)).size !== worth ||
      new Set(group.map(r => r.mv.nth)).size !== worth) return ["incomplete change"];
  return group.flatMap(r => faults(r).map(reason => r.mv.thing + ": " + reason));
};

describe.skipIf(!builtOnDisk("rough"))("B720: Sal hand rule — no overrun slides, nothing moves without his hand or a named clip toss", () => {
  let sal: BuiltSal;
  let clipNames: ReadonlySet<string>;
  let unregister: () => void;
  const tickHz = clockNumbers(config).tickHz;
  const bones: THREE.Object3D[] = [];
  const point = new THREE.Vector3();
  const position = (o: THREE.Object3D): Vec3 => o.getWorldPosition(point).toArray();
  const capture = (world: World, t: Thing, c: MoveRead): void => {
    const { tick } = world;
    const { mv, steps } = c;
    if (!steps || tick < steps.touch || tick > steps.letGo + 120) return;
    const last = c.frames?.at(-1);
    if (last?.settled && last.tick >= steps.letGo) return;
    const d = drawnOnMove(world, t, tick);
    const p: Vec3 = [...(d?.p ?? t.p)];
    const s = world.men.Sal;
    const riding = tick <= steps.letGo;
    const slide = riding && sal.drawAt(world, tick).order.includes("slide");
    const hand = position(sal.body.holds.R as THREE.Object3D);
    const offset = rollBreakInHand(mv.nth, mv.of);
    const grip: Vec3 = [hand[0]+offset[0], hand[1]+offset[1], hand[2]+offset[2]];
    const bone = Math.min(...bones.map(b => dist3(p, position(b))));
    const on = stepsOnMove(world.things.list, t);
    const active = slide && s.action === mv.action && s.actionSince === mv.actionSince && s.actionUntil === mv.actionUntil &&
      s.variant === mv.variant && s.args.length === 0 && t.data.mvCut === null &&
      !!on && !on.alone && on.move.nth === mv.nth && on.move.of === mv.of && on.move.kind === mv.kind &&
      on.move.fromHand === true && on.steps.touch === steps.touch && on.steps.letGo === steps.letGo;
    const restingAt: Vec3 | null = t.where === "table" && !t.data.path && t.heldBy === null ? [...t.p] : null;
    const settled = !!restingAt && dist3(p, restingAt) <= 1e-6;
    (c.frames ??= []).push({ tick, id: t.id, p, grip, active, bone, settled, restingAt, destination: destinationOf(t),
      target: on?.move.to ?? [...t.p], hidden: d?.hidden ?? false, part: d?.part ?? (settled ? "landed" : "missing") });
  };

  beforeAll(async () => {
    sal = await joinFromDisk("rough");
    const fr = frameOf("Sal", config);
    sal.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
    sal.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
    sal.root.scale.set(1, 1, 1);
    sal.root.updateMatrixWorld(true);
    clipNames = new Set(sal.clips.keys());
    unregister = registerSalHandSteps(sal, config);
    sal.root.getObjectByName("hand_R")!.traverse(o => { if ((o as THREE.Bone).isBone) bones.push(o); });
  });

  afterAll(() => {
    unregister?.();
    sal?.dispose?.();
  });

  // B9242. A break he stands for (args[0] "roll") is the ordinary audit's on every tick, not only the first: the
  // ordinary path below stores it under this same key, and a record found here was taken for a seated push on
  // the next tick ("wrong seated stamp"). `keepStood` false is the reader as it was, for the control case alone.
  const recordChange = (world: World, thing: Thing, seen: Map<string, MoveRead>, keepStood = true) => {
    const key = "change_out|" + thing.id + "|" + thing.data.mvFirst + "|" + thing.data.mvSince;
    let c = seen.get(key);
    if (keepStood && c && c.mv.args?.[0] === "roll") return false;
    if (!c) {
      const on = stepsOnMove(world.things.list, thing);
      const mv = on?.move ?? moveOf(thing, [...thing.p]);
      if (!mv || mv.args?.[0] === "roll") return false; // stood: ordinary audit, never a seated push
      c = { mv, steps: on && !on.alone ? on.steps : null, frames: [] };
      seen.set(key, c);
    }
    capture(world, thing, c);
    return true;
  };

  const auditMoves = (
    label: string,
    seen: ReadonlyMap<string, MoveRead>,
  ): void => {
    let touchAfterCut = 0;
    let discardNoSteps = 0;
    let unhandedFlightTicks = 0;
    let overStepBarTicks = 0;
    const groups = new Map<number, MoveRead[]>();
    for (const r of seen.values()) if (r.frames) {
      const group = groups.get(r.mv.first) ?? [];
      group.push(r);
      groups.set(r.mv.first, group);
    }
    const failures: string[] = [];
    for (const [first, group] of groups) {
      failures.push(...checkGroup(group));
      for (const r of group) {
        const { mv, frames = [], steps } = r;
        const rides = frames.filter(f => f.part === "rides");
        const last = frames.at(-1);
        const free = frames.filter(f => f.part === "goes").length;
        const issues = faults(r);
        const changes = frames.slice(1).map((f, i) => dist3(f.p, frames[i]!.p));
        const longest = Math.max(0, ...changes);
        const mm = (v: number) => (v * 1000).toFixed(2);
        // B8896. Keep the original live-target check in faults. Check every
        // landed draw independently against the actual resting object as well:
        // two touching stacks can trade heights after their first landing.
        const rest = last?.restingAt;
        const landedErrors: string[] = [];
        for (const f of frames) if (f.part === "landed") {
          const stampGap = Math.max(flat(f.p, mv.to), flat(f.p, f.target));
          const restGap = rest ? dist3(f.p, rest) : Infinity;
          if (!(stampGap <= 1e-6 && restGap <= 1e-6)) {
            landedErrors.push(`${f.tick} stamp xz ${mm(stampGap)} mm, world xyz ${mm(restGap)} mm`);
          }
          const dy = f.p[1] - f.target[1];
          if (!(Math.abs(dy) <= 1e-6)) {
            console.log(`B8896 ${label} ${mv.thing} tick ${f.tick} drawn minus live stamp y ${mm(dy)} mm, world xyz gap ${mm(restGap)} mm`);
          }
        }
        expect.soft(landedErrors, `B8896 ${label} ${mv.thing}: landed draw vs stamp xz and final world xyz`).toEqual([]);
        const to = (f?: Frame) => f && last ? mm(dist3(f.p, last.p)) : "-";
        const xz = (f?: Frame) => f ? "(" + mm(f.p[0]) + "," + mm(f.p[2]) + ")" : "-";
        const firstFree = frames.find(f => f.part === "goes");
        const contact = frames.find(f => f.part === "landed") ?? rides.at(-1);
        const gap = contact && last?.restingAt ? mm(dist3(contact.p, last.restingAt)) : "missing";
        console.log(`B720 ${label} first ${first} ${mv.thing} ${last?.destination}: rides ${rides.length} (${steps?.touch}..${steps?.letGo})` +
          ` xz mm before/release/free/target ${xz(rides.at(-2))}/${xz(rides.at(-1))}/${xz(firstFree)}/${xz(last)}` +
          ` bone max ${mm(Math.max(...rides.map(f => f.bone)))} mm, release to rest ${to(rides.at(-2))} -> ${to(rides.at(-1))} mm,` +
          ` goes ${free}, target ${contact?.tick} gap ${gap} mm, rest ${last?.tick}, max step ${mm(longest)} mm; ${issues.join(", ") || "proved"}`);
        if (issues.length) unhandedFlightTicks += free;
        overStepBarTicks += changes.filter(step => step > STEPS.stepMostM + 1e-6).length;
      }
    }

    for (const { mv, steps, frames, table } of seen.values()) {
      if (mv.kind === "discard" && !steps) discardNoSteps++;
      if (!steps) continue;

      // (a) No action's touch may come after its cutAt.
      if (mv.cutAt !== null && steps.touch > mv.cutAt) {
        touchAfterCut++;
        continue;
      }

      // (b) Every moving tick is either riding in Sal's hand or in flight of a named toss clip (<= 60 mm/tick).
      if (frames) continue; // all frames, including the landing, checked against the actual table above
      const clipName = playedFor(mv.action, mv.variant, clipNames).name;
      const isTossClip = clipName !== null && SAL_TOSS_CLIPS.has(clipName);
      const model = modelTicks(mv, steps, isTossClip, tickHz);
      if (table) {
        // B9259. A break he stands for: every tick of it was read off the table's own drawing (readTick).
        const drawn = tableTicks(table, isTossClip);
        console.log(`B9259 ${label} stood break ${mv.kind} ${mv.thing} first ${mv.first} touch ${steps.touch} let go ${steps.letGo}: ` +
          `the model ${model.unhanded} ticks (over 60 mm ${model.over}); the table's drawing ${drawn.unhanded} ticks` +
          `${drawn.ticks.length ? ` (${drawn.ticks.join(",")})` : ""} (over 60 mm ${drawn.over}); ` +
          `ticks read ${table.length}, not drawn on ${table.filter(r => !r.seen).length}`);
        unhandedFlightTicks += drawn.unhanded;
        overStepBarTicks += drawn.over;
        continue;
      }
      unhandedFlightTicks += model.unhanded;
      overStepBarTicks += model.over;
    }

    expect(touchAfterCut, `${label}: touch > cutAt overruns`).toBe(0);
    expect(discardNoSteps, `${label}: discard noSteps`).toBe(0);
    expect.soft(failures, `${label}: unproved live pushes`).toEqual([]);
    expect(unhandedFlightTicks, `${label}: ticks moving without hand or named toss clip`).toBe(0);
    expect(overStepBarTicks, `${label}: flight ticks > 60 mm`).toBe(0);
  };

  // B9259. What the table itself draws of a thing on this tick, by the things' loop of its own draw.ts: nothing of
  // one that is away, of one hidden on its move, or of a stack still in a man's hand with no move to draw it by;
  // else at its place on its move (drawnOnMove), or where the world has it. (A thing Sal's own body draws as a
  // prop in his hand is his hand's: no such prop is among a stood break's pieces here.)
  const tableRow = (world: World, t: Thing): TableRow => {
    const d = drawnOnMove(world, t, world.tick);
    const seen = t.where !== "away" && !d?.hidden && !(!d && t.kind === "stack" && t.where === "man");
    return { tick: world.tick, seen, p: [...(d?.p ?? t.p)] as Vec3, part: d?.part ?? null };
  };
  // A stood break's record (args[0] "roll", the ordinary audit's) is read off the table on every tick of the
  // model's own span, to 120 ticks after its let go. No other record is: rule (b) reads those as before.
  const stoodKeys = new Map<string, string>();
  const tableRead = (world: World, thing: Thing, seen: Map<string, MoveRead>, sig: string): void => {
    const key = stoodKeys.get(thing.id + "|" + sig);
    const r = key ? seen.get(key) : undefined;
    if (!r || r.frames || r.mv.args?.[0] !== "roll" || !r.steps) return;
    if (world.tick > Math.max(r.steps.letGo, r.mv.first) + 120) return;
    (r.table ??= []).push(tableRow(world, thing));
  };

  // One tick's read of Sal's moves, as the nights below are read (B9242: also the made stood break's reader).
  const readTick = (world: World, seen: Map<string, MoveRead>, lastSig: Map<string, string>, keepStood = true): void => {
    for (const thing of world.things.list) {
      const d = thing.data;
      if (!d || d.mvSeat !== "Sal" || typeof d.mvSince !== "number") continue;
      if (d.mvKind === "change_out" && recordChange(world, thing, seen, keepStood)) continue;
      const sig = `${d.mvKind}|${d.mvSince}|${d.mvActionSince ?? ""}|${d.mvCutAt ?? ""}`;
      if (lastSig.get(thing.id) === sig) {
        tableRead(world, thing, seen, sig);
        continue;
      }
      lastSig.set(thing.id, sig);
      const to: Vec3 = [
        typeof d.toX === "number" ? d.toX : thing.p[0],
        typeof d.toY === "number" ? d.toY : thing.p[1],
        typeof d.toZ === "number" ? d.toZ : thing.p[2],
      ];
      const mv = moveOf(thing, to);
      if (!mv) continue;
      const key = `${mv.kind}|${mv.thing}|${mv.first}|${mv.actionSince}`;
      stoodKeys.set(thing.id + "|" + sig, key);
      const prev = seen.get(key);
      if (!(prev && prev.mv.cutAt === mv.cutAt)) seen.set(key, { mv, steps: handStepsOf(mv), ...(prev?.table ? { table: prev.table } : {}) });
      tableRead(world, thing, seen, sig);
    }
  };

  const stepRange = (
    n: ReturnType<typeof startNight>,
    lastSig: Map<string, string>,
    startTick: number,
    endTick: number,
    inspect?: (w: World) => void,
  ): Map<string, MoveRead> => {
    const world = n.engine.world;
    const seen = new Map<string, MoveRead>();
    for (let t = startTick; t < endTick; t++) {
      n.engine.step(1);
      readTick(world, seen, lastSig);
      inspect?.(world);
      if ((world.game.view as { nightOver?: boolean }).nightOver) break;
    }
    return seen;
  };

  const auditRun = (preset: string, seed: number, maxTicks: number): void => {
    forgetNoSteps();
    const n = startNight({ preset, seed, mode: "capture", autoplay: true });
    const seen = stepRange(n, new Map<string, string>(), 0, maxTicks);
    auditMoves(`${preset} seed=${seed}`, seen);
  };

  // table.rollbreak's made table and action clock, but use the real registered Sal
  // and draw his actual right arm. Vary only the incoming hold and the payment.
  const makeBreak = (held: boolean, paid: number) => {
    forgetNoSteps();
    const w = emptyWorld(config, config.seed);
    const ctx = { config, clock, random: createRandom(config.seed) };
    system.init(w, ctx);
    const step = () => {
      const tick = w.tick;
      system.step(w, stillInputs(tick, config), tick, ctx);
      w.tick = tick + 1;
    };
    while (w.tick < 30) step();
    for (const t of moneyOf(w.things, "You")) if (t.kind === "stack") {
      t.owner = null;
      t.data.spot = "gone";
      t.where = "away";
    }
    const roll = moneyOf(w.things, "You").find(t => t.kind === "roll")!;
    roll.p = [-0.115, roll.p[1], 0.04];
    if (held) {
      const [x, y, z] = HAND.gripOffset;
      const [rx, ry, rz] = roll.p;
      for (let k = 0; k <= 15; k++) {
        w.hands.right.wrist = { p: [rx - x, ry + 0.01 * k - y, rz - z], q: [0, 0, 0, 1] };
        w.hands.right.holds = roll.id;
        step();
      }
      expect([roll.heldBy, roll.where]).toEqual(["right", "hand"]);
      expect(roll.p[1] - ry).toBeGreaterThan(0.1);
    }
    const total = () => [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))] as const;
    const [you, pot] = total();
    const first = w.tick, since = first + 3, until = since + 52;
    const start: Vec3 = [...roll.p];
    const stacks = breakRoll(w.things, "You", first, clock);
    expect(stacks).toHaveLength(worth);
    expect(moneySpotOf(roll)).toBe("gone");
    expect(roll.data.mvKind).toBe("roll_in");
    if (held) expect([roll.heldBy, roll.where, roll.data.handOff, roll.p]).toEqual(["right", "hand", first, start]);
    else expect(roll.heldBy).toBeNull();
    if (paid) expect(pushToPot(w.things, "You", paid, first, clock)).toHaveLength(paid);
    const seen = new Map<string, MoveRead>();
    const { grab, money } = rollBreakTicks(since, until);
    let previous = start;
    while (w.tick < first + 180) {
      if (w.tick === since || w.tick === until) Object.assign(w.men.Sal, {
        action: w.tick === since ? "break a roll" : "idle", variant: 0, actionSince: w.tick,
        actionUntil: w.tick === since ? until : until + 600, args: [], queue: [],
      });
      step();
      // B9200: step processed tick - 1. On the grab drawing both
      // hands must meet the still-held roll before ownership changes.
      if (held && w.tick <= grab) {
        expect([roll.heldBy, roll.where, roll.p, roll.data.path === true]).toEqual(["right", "hand", start, false]);
      } else expect(roll.heldBy).toBeNull();
      if (held && w.tick >= grab && w.tick <= money) {
        let p = start;
        if (w.tick > grab) {
          const on = stepsOnMove(w.things.list, roll)!;
          const draw = drawnOnMove(w, roll, w.tick)!;
          expect([roll.data.handOffAt, on.move.seat, on.move.kind, on.steps.touch, on.steps.letGo])
            .toEqual([grab, "Sal", "roll_in", grab, money]);
          expect(on.alone || draw.hidden || roll.where === "away").toBeFalsy();
          expect(draw.part).toBe("rides");
          p = [...draw.p];
        }
        expect(sal.drawAt(w, w.tick).order).toContain("slide");
        expect(dist3(p, position(sal.body.holds.R as THREE.Object3D))).toBeLessThanOrEqual(0.030);
        expect(Math.min(...bones.map(b => dist3(p, position(b))))).toBeLessThanOrEqual(0.060);
        expect(dist3(p, previous)).toBeLessThanOrEqual(w.tick === grab + 1 ? 0.030 : 0.060);
        if (w.tick === money) expect(dist3(p, start)).toBeGreaterThan(0.003);
        previous = p;
      }
      if (held && w.tick > money) expect(roll.where).toBe("away");
      expect(total()).toEqual([you - paid, pot + paid]);
      for (const t of stacks) if (typeof t.data.mvSince === "number") recordChange(w, t, seen);
    }
    expect(seen.size).toBe(worth);
    expect(stacks.map(destinationOf)).toEqual(stacks.map((_, i) => i < worth-paid ? "pile" : "pot"));
    expect(stacks.every(t => t.where === "table" && !t.data.path)).toBe(true);
    expect(roll.where).toBe("away");
    return seen;
  };

  for (const held of [false, true]) for (const paid of [0, 3, worth]) {
    const label = `B8839 ${held ? "held" : "unheld"} roll: ${paid} pot, ${worth - paid} player`;
    it(label, () => auditMoves(label, makeBreak(held, paid)));
  }

  it("B8886 live negative: the old all-to-player release fails only the three pot pushes, despite contact and arrival", () => {
    // Use the real table, real rig, live giver and the same 3/2 payment. Give
    // ONLY the giver the player's target for every stack, just as before the
    // split release. No rewriting a trace, table target, hand pose or clock.
    const split = [...makeBreak(false, 3).values()];
    const player = split.find(r => r.frames?.at(-1)?.destination === "pile")!;
    const undo = registerHandSteps("Sal", mv => rollBreakStepsOf(
      mv.kind === "change_out" ? { ...mv, to: player.mv.to } : mv,
    ));
    try {
      const wrong = [...makeBreak(false, 3).values()];
      expect(wrong.map(r => r.mv.to)).toEqual(split.map(r => r.mv.to));
      expect(new Set(wrong.map(r => r.steps?.letGo)).size).toBe(1);
      expect(wrong.map(r => r.frames?.at(-1)?.destination)).toEqual(["pile", "pile", "pot", "pot", "pot"]);
      const away = ["wrong release direction"];
      expect(wrong.map(faults)).toEqual([[], [], away, away, away]);
      expect(checkGroup(wrong)).toHaveLength(3);
    } finally {
      undo();
      unregister = registerSalHandSteps(sal, config);
    }
  });

  it("B8839 detector: a real player push fails with any missing link from the giver to the landing", () => {
    const group = [...makeBreak(false, 0).values()];
    expect(checkGroup(group)).toEqual([]);
    expect(checkGroup(group.slice(1))).toContain("incomplete change");
    expect(checkGroup([...group.slice(1), group[1]!])).toContain("incomplete change");
    const r = group[0]!;
    expect(faults({ ...r, steps: null })).toContain("missing giver");
    const steps = r.steps!;
    expect(faults({ ...r, steps: { ...steps, letGo: steps.touch } })).toContain("missing release");
    const badStamps: Partial<HandMove>[] = [
      { kind: "roll_in" }, { seat: "Vince" }, { action: "deal" }, { thingKind: "card" },
      { args: ["roll"] }, { args: undefined }, { fromHand: undefined }, { cutAt: steps.letGo },
      { of: worth - 1 }, { nth: worth },
    ];
    for (const change of badStamps) {
      expect(faults({ ...r, mv: { ...r.mv, ...change } })).toContain("wrong seated stamp");
    }
    const reject = (change: (frames: Frame[]) => void, why: string) => {
      const frames = structuredClone(r.frames!);
      change(frames);
      expect(faults({ ...r, frames }), why).toContain(why);
    };
    const release = steps.letGo - steps.touch;
    reject(f => { f[1]!.bone = 0.061; }, "no contact");
    reject(f => { f[1]!.grip[0] += 0.04; }, "no contact");
    reject(f => { f[1]!.active = false; }, "interrupted");
    reject(f => { f[1]!.id = "other"; }, "interrupted");
    reject(f => { f[1]!.hidden = true; }, "interrupted");
    reject(f => { f.splice(2, 1); }, "interrupted");
    reject(f => { f[release]!.part = "goes"; }, "interrupted");
    reject(f => { f[release]!.grip = f[release-1]!.grip; }, "wrong release direction");
    reject(f => { f[release]!.p = f[0]!.p; }, "not carried");
    reject(f => { f[release+1]!.hidden = true; }, "interrupted");
    reject(f => { f[release+1]!.p[0] += 0.15; }, "over 60 mm");
    reject(f => { f.at(-1)!.destination = "pot"; }, "wrong destination");
    reject(f => { f.at(-1)!.p[2] += 0.001; }, "no arrival");
    reject(f => { f.at(-1)!.restingAt = null; }, "no target contact");
    reject(f => { f.at(-1)!.restingAt![1] += 0.006; }, "no target contact");
    reject(f => { f.pop(); }, "no arrival");
  });

  // B12022. Artificial interruption one tick before touch, on a private copy.
  // At +19 and +20 both pairs look clear; a layer swap can hide between them.
  const checkLoose = (source: World, ids: number[], arrivals: number[]) => {
    const { tick, men, things, game, hands } = source;
    const w = Object.assign(emptyWorld(config, 2), structuredClone({ tick, men, things, game, hands }));
    const ctx = { config, clock, random: createRandom(2) };
    Object.assign(w.men.Sal, { action: "idle", actionSince: tick, actionUntil: tick + 600, args: [], queue: [] });
    const pair = ids.map(i => w.things.list.find(t => t.id === "stack.You." + i)!);
    const step = () => { system.step(w, stillInputs(w.tick, config), w.tick, ctx); w.tick++; };
    step();
    expect(pair.map(t => {
      const { move, steps } = stepsOnMove(w.things.list, t)!;
      expect(move.cutAt).toBe(steps.touch - 1);
      return landingTickOf(move, steps, tickHz) - tick;
    })).toEqual(arrivals);
    const poses = () => pair.map(t => {
      const d = drawnOnMove(w, t, w.tick);
      expect(tableRow(w, t).seen).toBe(true);
      return { p: [...(d?.p ?? t.p)] as Vec3, yaw: yawOf(d?.q ?? t.q) };
    });
    while (w.tick < tick + 19) step();
    const a = poses();
    step();
    expect(sweptDepth(a, poses()), "pre-touch crossing " + ids).toBeLessThanOrEqual(1e-9);
  };

  type StackPose = { p: Vec3; yaw: number };
  const sweptDepth = (a: StackPose[], b: StackPose[]) => {
    let peak = 0;
    for (let n = 0; n <= 100; n++) {
      const row = a.map(({ p, yaw }, i) => {
        const dy = b[i]!.yaw - yaw;
        return { p: p.map((v, j) => v + (b[i]!.p[j]! - v) * n / 100) as Vec3,
          yaw: yaw + Math.atan2(Math.sin(dy), Math.cos(dy)) * n / 100 };
      });
      for (let i = 0; i < row.length; i++) for (let j = 0; j < i; j++) {
        const l = row[i]!, r = row[j]!;
        const vertical = kindOf("stack").size[1] - Math.abs(l.p[1] - r.p[1]);
        if (vertical <= peak) continue;
        const flat = outlineOverlap(l.p[0], l.p[2], l.yaw, r.p[0], r.p[2], r.yaw);
        peak = Math.max(peak, Math.min(flat.depth, vertical));
      }
    }
    return peak;
  };

  // B12028. Interrupt only this copy. A cut shortens the return, not the
  // payment; the table can retain an already parked move until its old end.
  const checkInterrupted = (source: World, delta: number, arrival: number) => {
    const { tick, men, things, game, hands } = source;
    const w = Object.assign(emptyWorld(config, 2), structuredClone({ tick, men, things, game, hands }));
    const ctx = { config, clock, random: createRandom(2) };
    const cut = 64660 + delta;
    const stacks = [15, 16, 17, 18, 19].map(i => w.things.list.find(t => t.id === "stack.You." + i)!);
    const targets = stacks.map(t => [...stepsOnMove(w.things.list, t)!.move.to] as Vec3);
    let prev: StackPose[] | undefined;
    while (w.tick < 64990) {
      if (w.tick === cut) Object.assign(w.men.Sal, { action: "idle", actionSince: cut, actionUntil: cut + 600, args: [], queue: [] });
      system.step(w, stillInputs(w.tick, config), w.tick, ctx);
      const k = ++w.tick;
      const row = stacks.map((t, i) => {
        const paid = i >= 2, end = paid ? 64894 : 64989;
        const at = "+" + delta + " " + t.id + " @" + k;
        if (k === cut + 1) {
          const { move, steps } = stepsOnMove(w.things.list, t)!;
          if (!paid) expect(move.cutAt, at).toBe(cut);
          expect(landingTickOf(move, steps, tickHz), at).toBe(paid ? 64894 : arrival);
        }
        const d = drawnOnMove(w, t, k), p = [...(d?.p ?? t.p)] as Vec3;
        expect(tableRow(w, t).seen, at).toBe(true);
        expect(t.where === "table", at).toBe(k > end);
        expect(d?.part, at).toBe(k > end ? undefined : k <= (paid ? 64884 : cut) ? "rides" :
          !paid && k < arrival ? "goes" : "landed");
        expect(dist3(p, targets[i]!) < 1e-9, at).toBe(k >= (paid ? 64884 : arrival));
        if (prev) expect(dist3(p, prev[i]!.p), at).toBeLessThanOrEqual(STEPS.stepMostM + 1e-6);
        return { p, yaw: yawOf(d?.q ?? t.q) };
      });
      if (prev) expect(sweptDepth(prev, row), "+" + delta + " crossing into " + k).toBeLessThanOrEqual(1e-9);
      prev = row;
    }
  };

  // B9242. A break he stands for, in a made table: the roll at the player's place, out of his seated reach, his
  // "break a roll" with the arguments his standing body is laid by (built/rollbreak.ts, rollBreakHomeArgs), read
  // by the nights' own reader on every tick.
  const makeStoodBreak = (keepStood: boolean, runaway = false, paid = 0) => {
    forgetNoSteps();
    const w = emptyWorld(config, config.seed);
    const ctx = { config, clock, random: createRandom(config.seed) };
    system.init(w, ctx);
    const step = () => {
      const tick = w.tick;
      system.step(w, stillInputs(tick, config), tick, ctx);
      w.tick = tick + 1;
    };
    while (w.tick < 30) step();
    for (const t of moneyOf(w.things, "You")) if (t.kind === "stack") {
      t.owner = null;
      t.data.spot = "gone";
      t.where = "away";
    }
    const roll = moneyOf(w.things, "You").find(t => t.kind === "roll")!;
    roll.p = [-0.165, roll.p[1], 0.292];
    const first = w.tick, since = first + 3, until = since + FINE.rollTicks;
    const stacks = breakRoll(w.things, "You", first, clock);
    expect(stacks).toHaveLength(worth);
    if (paid) expect(pushToPot(w.things, "You", paid, first, clock)).toHaveLength(paid);
    const fr = frameOf("Sal", config);
    const args = rollBreakHomeArgs(w.things, { at: [fr.seat[0], fr.seat[1], fr.seat[2]], forward: [fr.f[0], 0, fr.f[2]] });
    expect(args?.[0]).toBe("roll");
    const seen = new Map<string, MoveRead>();
    const lastSig = new Map<string, string>();
    while (w.tick < until + 200) {
      if (paid === 4 && w.tick === since + 219) checkLoose(w, [16, 19], [20, 19]);
      if (w.tick === since || w.tick === until) Object.assign(w.men.Sal, {
        action: w.tick === since ? "break a roll" : "idle", variant: 0, actionSince: w.tick,
        actionUntil: w.tick === since ? until : until + 600, args: w.tick === since ? args : [], queue: [],
      });
      step();
      // B9259, THE RUNAWAY (a control alone): the table has the roll out of the game from the tick after his let
      // go; here it is kept in play instead, so the table itself draws it going on alone to its landing.
      if (runaway && roll.where === "away") roll.where = "air";
      readTick(w, seen, lastSig, keepStood);
    }
    expect(stacks.map(destinationOf)).toEqual(stacks.map((_, i) => i < worth - paid ? "pile" : "pot"));
    return seen;
  };

  // Keep the normal, spread-out splits on their original release schedule.
  it.each([1, 2, 3, 4, 5])("B12011 standing break, %i paid on an empty pot", paid => {
    const group = [...makeStoodBreak(true, false, paid).values()].filter(r => r.mv.kind === "change_out");
    expect(group).toHaveLength(worth);
    const releases = group.map(({ mv, steps }) => steps!.letGo - mv.actionSince).sort((a, b) => a - b);
    const paidAt = [[224], [224, 224], [228, 228, 228], [224, 224, 224, 224], [276, 328, 328, 328, 328]];
    expect(releases).toEqual([...paidAt[paid - 1]!, ...Array(worth - paid).fill(328)]);
  });

  it("B9242 a break he stands for is never read as a seated push, on its first tick or after; a seated push still is", () => {
    const count = (list: MoveRead[]) => ({
      records: list.length,
      stood: list.filter(r => r.mv.args?.[0] === "roll").length,
      withGiver: list.filter(r => r.steps).length,
      readAsSeated: list.filter(r => r.frames).length,
      wrongSeatedStamp: list.filter(r => r.frames && faults(r).includes("wrong seated stamp")).length,
    });
    // THE CONTROL, the reader as it was: every stack of the stood break is taken for a seated push from its second tick.
    const changeOf = (seen: Map<string, MoveRead>) => [...seen.values()].filter(r => r.mv.kind === "change_out");
    const before = count(changeOf(makeStoodBreak(false)));
    console.log(`B9242 stood break, the reader as it was: ${JSON.stringify(before)}`);
    expect(before).toEqual({ records: worth, stood: worth, withGiver: worth, readAsSeated: worth, wrongSeatedStamp: worth });
    // The reader now: the same break, the same records and givers, none read as a seated push.
    const stoodSeen = makeStoodBreak(true);
    const after = count(changeOf(stoodSeen));
    console.log(`B9242 stood break, the reader now: ${JSON.stringify(after)}`);
    expect(after).toEqual({ records: worth, stood: worth, withGiver: worth, readAsSeated: 0, wrongSeatedStamp: 0 });
    // Roll and change are the ordinary audit's records (no frames of a seated push on any), under its own bars in
    // the nights below. NOT asked here: that audit of this made break (MEASURED Dec 16: 18 ticks of the roll moving
    // after its let go with no hand, men_builder's open row).
    expect([...stoodSeen.values()].map(r => r.mv.kind).sort()).toEqual([...Array(worth).fill("change_out"), "roll_in"]);
    expect([...stoodSeen.values()].filter(r => r.frames)).toEqual([]);
    // The seated push is read as it was: every stack with its frames, proved by the same bars.
    const seated = [...makeBreak(false, 3).values()];
    const seatedCount = count(seated);
    console.log(`B9242 seated break: ${JSON.stringify(seatedCount)}; group faults ${checkGroup(seated).length}`);
    expect(seatedCount).toEqual({ records: worth, stood: 0, withGiver: worth, readAsSeated: worth, wrongSeatedStamp: 0 });
    expect(checkGroup(seated)).toEqual([]);
    // And a seated record is not let go by the guard: a stood stamp on it is still a fault of the seated bars.
    expect(faults({ ...seated[0]!, mv: { ...seated[0]!.mv, args: ["roll"] } })).toContain("wrong seated stamp");
  });

  it("B9259 a break he stands for is read off the table's own drawing: a roll the table has taken away is no flight, a runaway still is", () => {
    const clipOf = (r: MoveRead) => { const c = playedFor(r.mv.action, r.mv.variant, clipNames).name; return c !== null && SAL_TOSS_CLIPS.has(c); };
    const read = (seen: Map<string, MoveRead>) => [...seen.values()].map(r => ({
      thing: r.mv.thing, kind: r.mv.kind, rows: r.table?.length ?? 0, notDrawn: r.table?.filter(x => !x.seen).length ?? 0,
      model: r.steps ? modelTicks(r.mv, r.steps, clipOf(r), tickHz).unhanded : -1,
      table: r.table ? tableTicks(r.table, clipOf(r)).unhanded : -1,
      over: r.table ? tableTicks(r.table, clipOf(r)).over : -1,
    }));
    // The made break he stands for (B9242's): every record of it is read off the table; the roll is not drawn
    // from the tick after his let go (the table has it away), so what the model went on with is no flight.
    const stoodSeen = makeStoodBreak(true);
    const stood = read(stoodSeen);
    for (const r of stood) console.log(`B9259 made stood break: ${JSON.stringify(r)}`);
    expect(stood.map(r => r.kind).sort()).toEqual([...Array(worth).fill("change_out"), "roll_in"]);
    expect(stood.filter(r => r.rows === 0)).toEqual([]);
    const roll = stood.find(r => r.kind === "roll_in")!;
    expect(roll.notDrawn, "ticks the table does not draw the roll on").toBeGreaterThan(0);
    expect(stood.map(r => r.table + r.over), "the table's drawing: ticks moving with no hand, and over 60 mm").toEqual(Array(worth + 1).fill(0));
    // THE RUNAWAY, a control: the same break with the roll kept in play after his let go. The table draws it going
    // on alone and the same count has every tick of it.
    const away = read(makeStoodBreak(true, true));
    for (const r of away) console.log(`B9259 made stood break, the runaway: ${JSON.stringify(r)}`);
    const run = away.find(r => r.kind === "roll_in")!;
    expect(run.notDrawn).toBe(0);
    expect(run.table, "the runaway roll: ticks the table draws it moving with no hand").toBeGreaterThan(0);
    expect(run.table, "no fewer than the model has").toBeGreaterThanOrEqual(run.model);
    expect(away.filter(r => r.kind === "change_out").map(r => r.table + r.over)).toEqual(Array(worth).fill(0));
    // THE BARS, controls on a stack's own rows: one drawn tick 1 mm on after its let go is a tick with no hand;
    // one drawn 150 mm on is that and over 60 mm; a tick it is not drawn on is none.
    const stack = [...stoodSeen.values()].find(r => r.mv.kind === "change_out")!;
    const rows = stack.table!.map(r => ({ ...r, p: [...r.p] as Vec3 }));
    const after = rows.findIndex(r => r.tick > stack.steps!.letGo && r.seen);
    expect(after).toBeGreaterThan(0);
    const moved = (dx: number, seen = true) => tableTicks(rows.map((r, i) => i === after ? { ...r, seen, part: "goes", p: [r.p[0] + dx, r.p[1], r.p[2]] as Vec3 } : r), false);
    expect(tableTicks(rows, false)).toMatchObject({ unhanded: 0, over: 0 });
    expect(moved(0.001).unhanded).toBeGreaterThan(0);
    expect(moved(0.001).over).toBe(0);
    expect(moved(0.15).unhanded).toBeGreaterThan(0);
    expect(moved(0.15).over).toBeGreaterThan(0);
    expect(moved(0.15, false)).toMatchObject({ unhanded: 0, over: 0 });
    // A seated push is not read this way: its frames and bars are as they were.
    expect([...makeBreak(false, 3).values()].filter(r => r.table)).toEqual([]);
  });

  it("hand.whole seed 2: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 2, 10000);
  });

  it("hand.whole seed 5: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 5, 10000);
  });

  it("hand.whole seed 9: 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    auditRun("hand.whole", 9, 10000);
  });

  // B1378 (3): split night.first seed 2 across two sequential rows (ticks 0..34,999 and 35,000..nightOver)
  // sharing one engine instance so every tick of the full 66,819-tick night is audited while each row stays
  // well under 20,000 ms alone under the unchanged 30,000 ms limit.
  const NIGHT_SPLIT = 35000;
  let nightFirst2: ReturnType<typeof startNight> | null = null;
  let nightFirst2Sig = new Map<string, string>();
  let nightFirst2Ticks = 0;

  it("night.first seed 2 (ticks 0..34,999): 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    forgetNoSteps();
    nightFirst2 = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    nightFirst2Sig = new Map<string, string>();
    const seen = stepRange(nightFirst2, nightFirst2Sig, 0, NIGHT_SPLIT);
    nightFirst2Ticks = NIGHT_SPLIT;
    auditMoves("night.first seed=2 [0..34999]", seen);
  });

  it("night.first seed 2 (ticks 35,000..nightOver): 0 touch > cutAt, 0 discard noSteps, 0 unhanded/over-60mm ticks", () => {
    if (!nightFirst2 || nightFirst2Ticks < NIGHT_SPLIT) {
      forgetNoSteps();
      nightFirst2 = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      nightFirst2Sig = new Map<string, string>();
      for (let t = 0; t < NIGHT_SPLIT; t++) nightFirst2.engine.step(1);
      nightFirst2Ticks = NIGHT_SPLIT;
    }
    // B12011. The three pot pieces used to fly nine ticks after release.
    // Prove the actual grip and both clocks, not just the absence of "goes".
    const touch = 64880, last = 64990;
    // Player raise, then Sal's call and Donnie's last raise during the return.
    const ledger = new Map<number, number[]>([[64659, [60, 10]], [64660, [20, 14]], [64881, [20, 18]], [64971, [20, 22]]]);
    const previous = new Map<string, { p: Vec3; q: readonly number[] }>();
    let ticks = 0;
    const seen = stepRange(nightFirst2, nightFirst2Sig, NIGHT_SPLIT, 70000, w => {
      const k = w.tick;
      const salState = w.men.Sal;
      if (k === 65060) expect(salState.action).toBe("take a fold");
      if (ledger.has(k)) {
        const v = w.game.view!;
        expect([v.seats.You.dollars, v.potStacks]).toEqual(ledger.get(k));
        if (k > touch) expect(salState.queue.map(q => q.action)).toContain("take a fold");
        ledger.delete(k);
      }
      if (k < touch - 1 || k > last) return;
      ticks++;
      expect([salState.action, salState.actionSince, salState.actionUntil]).toEqual(["break a roll", 64660, 65060]);
      if (k === touch - 1) {
        checkLoose(w, [17, 18], [24, 20]);
        checkInterrupted(w, 224, 64900);
        checkInterrupted(w, 232, 64907);
        const roll = w.things.list.find(x => x.id === "roll.You.0")!;
        const { move, steps } = stepsOnMove(w.things.list, roll)!;
        expect([steps.touch, steps.letGo, landingTickOf(move, steps, tickHz)]).toEqual([64780, touch, 64899]);
      }
      sal.drawAt(w, k);
      const fingers = bones.map(position);
      for (let i = 0; i < worth; i++) {
        const t = w.things.list.find(x => x.id === "stack.You." + (15 + i))!;
        const paid = i >= 2, release = paid ? 64884 : 64988, booked = paid ? 64894 : 64989;
        const d = drawnOnMove(w, t, k), p = d?.p ?? t.p, q = d?.q ?? t.q;
        expect(destinationOf(t)).toBe(paid ? "pot" : "pile");
        expect(t.where === "table").toBe(k > booked);
        if (k < touch) {
          const { move, steps } = stepsOnMove(w.things.list, t)!;
          expect([steps.touch, steps.letGo, landingTickOf(move, steps, tickHz)]).toEqual([touch, release, booked]);
          expect(d?.hidden).toBe(true);
          continue;
        }
        expect(tableRow(w, t).seen).toBe(true);
        const prev = previous.get(t.id);
        if (k > release) expect(dist3(p, prev!.p), t.id + " moved after release at " + k).toBeLessThan(1e-6);
        if (prev) {
          expect(dist3(p, prev.p)).toBeLessThanOrEqual(STEPS.stepMostM + 1e-6);
          expect(Math.abs(q.reduce((s, v, j) => s + v * prev.q[j]!, 0))).toBeCloseTo(1, 6);
        }
        if (k <= release) {
          expect([d?.part, d?.hidden]).toEqual(["rides", false]);
          expect(Math.min(...fingers.map(f => dist3(f, p)))).toBeLessThanOrEqual(STEPS.stepMostM + 1e-6);
        }
        previous.set(t.id, { p: [...p], q: [...q] });
      }
    });
    expect(ticks).toBe(last - touch + 2);
    expect(ledger.size).toBe(0);
    expect(seen.size, "night.first seed=2 [35000..nightOver]: moves audited").toBeGreaterThan(0);
    auditMoves("night.first seed=2 [35000..nightOver]", seen);
  });
});
