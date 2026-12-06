// THE PACE OF THE NIGHT ON PAPER AGAINST WHAT THE MEN'S BODIES DRAW (the lead's ruling B448, 3).
// A probe of the joiner, kept with the notes; it is no test of the game and is in no list of vite.config.ts.
// How it is run, from the repository's root, on a clean tree (the copy is taken away after):
//   cp kit/notes/pace-against-drawn.probe.ts tests/zz.pace.test.ts
//   SEEDS=2,5,9 npx vitest run --project unit tests/zz.pace.test.ts ; rm tests/zz.pace.test.ts
// The lead's ruling B520 (2) adds: the largest turn of any joint between two puppet steps at a change of
// action, in degrees. For it the three built men are joined from the files under public/assets/men (rough
// tier; Vince and Donnie the body alone) and drawn by their own drawAt(world, tick) once every puppet step;
// where the man's action, its start or the performance drawn is another than a step before, the largest
// angle between any bone's own turn then and now is noted with the bone's name. And a table by man and
// action (perAction): count, the seconds asked, the clip's seconds, the share of the clip reached, the cuts.
// The lead's ruling B528 (5), (6) adds, for every move of a loose thing of the table (world.things) that no
// hand of the player holds: the thing, its kind, whose it was and is, the tick it first moves, how many ticks
// it moves, the largest step in one tick in mm, and, when a man is doing something then, how far the thing
// was from the nearer of his two hold points (<man>_hold_L, <man>_hold_R of his body's file, as his scene
// drew him at the puppet step before) the tick before it left. A table by man, his action and the thing's
// kind (perMove), and the things that went over 60 mm in one tick (overSixty), by kind and action.
// It writes kit/notes/pace-against-drawn.json. No code of the game is changed; no paid call.
//
// What it does: plays whole nights in the engine as the joined game plays them (preset night.first, capture,
// autoplay: the made-up player by name), one tick at a time. For every wait of the game before a step
// (world.game.pending, world.game.waitingSince) it notes the step, whose it is and how long the wait was. For
// every action a man starts (world.men, on its first tick) it notes the action, its variant, the ticks it
// had (to its actionUntil, or to the tick another action cut it) and, by the scene's own rule
// (src/scenes/<man>/built/played.ts, performanceAt, and man.ts: one step of the body's file each puppet
// step, the last step held, the home pose when the action is over), the performance of the body's file that
// is drawn, how many of its steps were reached, and the file's own numbers (steps, and seconds as the file
// stores them: the time of its last key).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { it } from "vitest";
import { config } from "../src/core/config";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { joinFromDisk as joinVinceFromDisk } from "../src/scenes/vince/built/testing";
import { startNight } from "../src/capture/worldtake";
import { paceSeconds } from "../src/game/gaps";
import type { ManState } from "../src/core/world";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { forgetNoSteps, noSteps } from "../src/scenes/table/handsteps";
import { drawnOnMove } from "../src/scenes/table/onmove";
import * as sal from "../src/scenes/sal/built/played";
import * as vince from "../src/scenes/vince/built/played";
import * as donnie from "../src/scenes/donnie/built/played";

type Clip = { steps: number; storedSeconds: number };
/** The performances of a body's file: its name, the time of its last key, and the puppet steps the scene makes of it (man.ts, clipsOf). */
const clipsOf = (file: string, stepHz: number): Map<string, Clip> => {
  const b = readFileSync(file);
  const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
  const out = new Map<string, Clip>();
  for (const a of json.animations ?? []) {
    let last = 0;
    for (const s of a.samplers) last = Math.max(last, json.accessors[s.input].max?.[0] ?? 0);
    out.set(a.name, { steps: Math.round(last * stepHz) + 1, storedSeconds: last });
  }
  return out;
};

const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const UNIT = { Sal: sal, Vince: vince, Donnie: donnie } as const;
const FILE = { Sal: "public/assets/men/sal-body.rough.glb", Vince: "public/assets/men/vince-body.rough.glb", Donnie: "public/assets/men/donnie-body.rough.glb" } as const;

/** The key of paceSeconds a step waits by (src/game/night.ts, waitBefore). A step of the player's waits by the made-up player's own numbers. */
const keyOf = (what: string, actor: string, afterDeal: boolean): string => {
  if (actor === "You" && ["ante", "turn", "draw", "show", "stake_keys"].includes(what)) return `(the player's ${what})`;
  switch (what) {
    case "start_hand": return "beforeAnteCall";
    case "ante": return "manAnte";
    case "match_keys": return "manMatchesKeys";
    case "shuffle": return "beforeShuffle";
    case "deal": return "shuffle";
    case "finish_deal": return "(none: 0)";
    case "open_round": return afterDeal ? "deal + beforeBetting" : "beforeBetting";
    case "turn": return "manMove";
    case "open_draw": return "beforeDraw";
    case "draw": return "manDraw";
    case "call_for_cards": return "beforeShowdown";
    case "show": return "manShows";
    case "name_pot": return "readingTheHands";
    case "push_pot": return "potPush";
    case "end_hand": return "gatherCards";
    case "end_night": return "goodNight";
    default: return `(no key: ${what})`;
  }
};

/** A built man as the probe needs him: his bones and his own draw. */
interface Drawn { root: THREE.Group; bones: readonly THREE.Object3D[]; drawAt(world: never, tick: number): { now: { name: string; step: number; as: string } } }
const joinMen = async (): Promise<Record<Man, Drawn>> => {
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  process.env.VINCE_BODY_DIR = "public/assets/men";
  const g = globalThis as Record<string, unknown>;
  if (!g.self) g.self = globalThis;
  if (!g.createImageBitmap) g.createImageBitmap = async () => ({ width: 4, height: 4, close() {} });
  const b = readFileSync(FILE.Donnie);
  const donnieFile = await new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>((ok, no) =>
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (f) => ok({ scene: f.scene, animations: f.animations }), no),
  );
  return {
    Sal: (await joinSalFromDisk("rough")) as unknown as Drawn,
    Vince: (await joinVinceFromDisk("rough")) as unknown as Drawn,
    Donnie: joinDonnie({ config, body: donnieFile.scene, animations: donnieFile.animations }) as unknown as Drawn,
  };
};
/** A change of what a man does or of what is drawn of him, and the largest turn of a bone over that one puppet step. */
interface Turn { seed: number; man: Man; tick: number; from: string; to: string; fromPerformance: string; toPerformance: string; degrees: number; joint: string }

/** One move of a loose thing: a run of ticks in which it changes place by more than 0.1 mm a tick, held by no hand of the player. */
interface Move { seed: number; id: string; kind: string; ownerBefore: string | null; ownerAfter: string | null; whereBefore: string; whereAfter: string; first: number; ticks: number; pathMm: number; largestStepMm: number; man: Man | null; action: string | null; sinceAction: number | null; holdMm: number | null; hold: string | null }
const mm = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;

interface Wait { seed: number; key: string; what: string; actor: string; from: number; to: number; raised: string[] }
interface Act { seed: number; man: Man; action: string; variant: number; kind: string; args: string; since: number; until: number; cutAt: number | null; performance: string | null; why: string; clipSteps: number | null; storedSeconds: number | null; stepsReached: number | null }

it("the pace against what is drawn", async () => {
  const seeds = (process.env.SEEDS ?? "2").split(",").map(Number);
  const waits: Wait[] = [];
  const acts: Act[] = [];
  const turns: Turn[] = [];
  const moves: Move[] = [];
  let tickHz = 60;
  let stepHz = 15;
  // B585 (1): each loose thing is read where the table DRAWS it (drawnOnMove of src/scenes/table/onmove.ts), which is the
  // world's place unless a seat's hand gave steps for the move. drawnOffWorld counts the thing-ticks drawn off the world's
  // place; noSteps is the table's own count of moves with no giver or no answer, by seat and kind, for the night.
  const nights: { seed: number; ticks: number; hands: number; over: boolean; drawnOffWorld: number; noSteps: Record<string, number> }[] = [];
  const givers: string[] = [];
  for (const seed of seeds) {
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    tickHz = n.engine.ctx.config.clock.tickHz;
    stepHz = n.engine.ctx.config.clock.puppetStepHz;
    const k = tickHz / stepHz;
    const clips = Object.fromEntries(MEN.map((m) => [m, clipsOf(FILE[m], stepHz)])) as Record<Man, Map<string, Clip>>;
    const names = Object.fromEntries(MEN.map((m) => [m, new Set(clips[m].keys())])) as Record<Man, Set<string>>;
    const open: Partial<Record<Man, Act>> = {};
    // the built men, joined anew for each night, and what each drew a puppet step before
    const built = await joinMen();
    // Each man on his seat, as his scene puts him (seatSal, seatVince, seatDonnie): till Dec 5, 6:55 AM MT this probe left
    // each man where his body's file has him (hips over 0, 0, facing +z), so every holdMm before that is from a hold point
    // in the file's frame, not the room's, and is not a distance a player sees. And Sal's giver of hand steps, as the page
    // registers it (src/scenes/sal/built/index.ts), when the tree has one; Vince's and Donnie's below it.
    const cfg = n.engine.ctx.config;
    (await import("../src/scenes/sal/built/man")).seatSal(built.Sal as never, cfg);
    (await import("../src/scenes/vince/built/man")).seatVince(built.Vince as never, cfg);
    (await import("../src/scenes/donnie/built/man")).seatDonnie(built.Donnie as never, cfg);
    const unregister: (() => void)[] = [];
    if (process.env.GIVERS !== "none") {
      const salSteps = await import("../src/scenes/sal/built/handsteps").catch(() => null);
      if (salSteps) { unregister.push(salSteps.registerSalHandSteps(built.Sal as never, cfg)); if (!givers.includes("Sal")) givers.push("Sal"); }
      // Vince's and Donnie's givers (their reach to their stacks and cards, the men's 4f81dcf1), as the page registers
      // them (src/scenes/vince/built/index.ts, src/scenes/donnie/built/index.ts), when the tree has them. Till
      // Dec 5, 10:45 AM MT this probe registered Sal's giver only, so every count of Vince's and Donnie's moves
      // read on a tree with their giver before then was read with no giver of theirs.
      const reachOf = await import("../src/scenes/men/reach").catch(() => null);
      if (reachOf) {
        const vince = (await import("../src/scenes/vince/built/man")) as unknown as { reachVince?: (man: never, c: typeof cfg) => Parameters<typeof reachOf.registerReach>[0] | null };
        const donnie = (await import("../src/scenes/donnie/built/man")) as unknown as { reachDonnie?: (man: never, c: typeof cfg) => Parameters<typeof reachOf.registerReach>[0] | null };
        const rv = vince.reachVince?.(built.Vince as never, cfg) ?? null;
        if (rv) { unregister.push(reachOf.registerReach(rv)); if (!givers.includes("Vince")) givers.push("Vince"); }
        const rd = donnie.reachDonnie?.(built.Donnie as never, cfg) ?? null;
        if (rd) { unregister.push(reachOf.registerReach(rd)); if (!givers.includes("Donnie")) givers.push("Donnie"); }
      }
    }
    const before: Partial<Record<Man, { key: string; action: string; performance: string; q: Float64Array }>> = {};
    let wait: Wait | null = null;
    // the loose things: where each was a tick ago, the move each is in, and each man's two hold points as last drawn
    const was = new Map<string, { p: [number, number, number]; owner: string | null; where: string }>();
    const moving = new Map<string, Move>();
    const holds: Partial<Record<Man, { L: [number, number, number] | null; R: [number, number, number] | null }>> = {};
    const v = new THREE.Vector3();
    let stepNumber = -1;
    let afterDeal = false;
    let hands = 0;
    let drawnOffWorld = 0;
    forgetNoSteps();
    const LIMIT = Number(process.env.LIMIT ?? 400000);
    let t = 0;
    for (; t < LIMIT && !world.game.over; t++) {
      n.engine.step(1);
      const tick = n.engine.clock.tick;
      const kinds = world.game.happenings.map((e) => e.kind);
      if (kinds.includes("hand_started")) hands += 1;
      if (kinds.includes("deal_done")) afterDeal = true;
      if (kinds.includes("betting_round_started")) afterDeal = false;
      // the game's waits
      const p = world.game.pending;
      if (world.game.stepNumber !== stepNumber) {
        if (wait) {
          wait.to = tick;
          wait.raised = kinds;
          waits.push(wait);
        }
        stepNumber = world.game.stepNumber;
        wait = p ? { seed, key: keyOf(p.what, p.actor, afterDeal), what: p.what, actor: p.actor, from: world.game.waitingSince, to: -1, raised: [] } : null;
      }
      // the men's actions
      for (const man of MEN) {
        const s = world.men[man] as ManState;
        const was = open[man];
        if (was && (s.actionSince !== was.since || s.action !== was.action)) {
          if (tick < was.until) was.cutAt = s.action === "idle" ? tick : s.actionSince;
          delete open[man];
        }
        if (was && s.actionSince === was.since && s.action === was.action) was.until = s.actionUntil;
        if (!open[man] && s.action !== "idle" && Number.isFinite(s.actionSince)) {
          const now = UNIT[man].performanceAt(s, s.actionSince, k, names[man]);
          const clip = now.as === "PLAYS" ? (clips[man].get(now.name) ?? null) : null;
          const a: Act = { seed, man, action: s.action, variant: s.variant, kind: ACTIONS[s.action]?.kind ?? "?", args: s.args.join(","), since: s.actionSince, until: s.actionUntil, cutAt: null, performance: now.as === "PLAYS" ? now.name : null, why: now.as === "PLAYS" ? "" : UNIT[man].playedFor(s.action, s.variant, names[man]).why, clipSteps: clip?.steps ?? null, storedSeconds: clip?.storedSeconds ?? null, stepsReached: null };
          open[man] = a;
          acts.push(a);
        }
      }
      // the loose things (B528): a move begins the tick a thing no hand of the player holds changes place by over 0.1 mm
      for (const th of world.things.list) {
        const b = was.get(th.id);
        const drawn = th.heldBy === null ? drawnOnMove(world, th, world.tick) : null;
        if (drawn) drawnOffWorld += 1;
        const at = drawn ? drawn.p : th.p;
        const p: [number, number, number] = [at[0], at[1], at[2]];
        if (b && th.heldBy === null) {
          const step = mm(b.p, p);
          const m = moving.get(th.id);
          if (step > 0.1) {
            if (m) {
              m.ticks += 1;
              m.pathMm += step;
              if (step > m.largestStepMm) m.largestStepMm = step;
              m.ownerAfter = th.owner;
              m.whereAfter = th.where;
            } else {
              // whose move: the man it was with, else the man it goes to, else the man its id names, else the man whose action began last
              const acting = MEN.filter((x) => (world.men[x] as ManState).action !== "idle").sort((x, y) => (world.men[y] as ManState).actionSince - (world.men[x] as ManState).actionSince);
              const named = MEN.find((x) => th.id.split(".").includes(x)) ?? null;
              const man = (MEN as readonly string[]).includes(b.owner ?? "") ? (b.owner as Man) : (MEN as readonly string[]).includes(th.owner ?? "") ? (th.owner as Man) : (named ?? acting[0] ?? null);
              const s = man ? (world.men[man] as ManState) : null;
              const h = man ? holds[man] : undefined;
              const dL = h?.L ? mm(h.L, b.p) : null;
              const dR = h?.R ? mm(h.R, b.p) : null;
              const hold = dL === null && dR === null ? null : dR === null || (dL !== null && dL < dR) ? "L" : "R";
              const nm: Move = { seed, id: th.id, kind: th.kind, ownerBefore: b.owner, ownerAfter: th.owner, whereBefore: b.where, whereAfter: th.where, first: tick, ticks: 1, pathMm: step, largestStepMm: step, man, action: s ? s.action : null, sinceAction: s && s.action !== "idle" ? tick - s.actionSince : null, holdMm: hold === null ? null : Math.round((hold === "L" ? dL! : dR!) * 10) / 10, hold };
              moving.set(th.id, nm);
              moves.push(nm);
            }
          } else if (m) moving.delete(th.id);
        } else moving.delete(th.id);
        was.set(th.id, { p, owner: th.owner, where: th.where });
      }
      // the joints: once every puppet step each man is drawn by his own scene's code; a change is measured against the step before
      if (tick % k === 0) {
        for (const man of MEN) {
          const s = world.men[man] as ManState;
          const shown = built[man].drawAt(world as never, tick);
          const bones = built[man].bones;
          built[man].root.updateMatrixWorld(true);
          const at = (name: string): [number, number, number] | null => {
            const o = built[man].root.getObjectByName(name);
            return o ? (o.getWorldPosition(v).toArray() as [number, number, number]) : null;
          };
          holds[man] = { L: at(`${man.toLowerCase()}_hold_L`), R: at(`${man.toLowerCase()}_hold_R`) };
          const q = new Float64Array(bones.length * 4);
          for (let i = 0; i < bones.length; i++) bones[i]!.quaternion.toArray(q, i * 4);
          const performance = shown.now.as === "PLAYS" ? shown.now.name : `(${shown.now.as} ${shown.now.name})`;
          const key = `${s.action}|${s.actionSince}|${shown.now.name}|${shown.now.as}`;
          const was = before[man];
          if (was && was.key !== key) {
            let degrees = 0;
            let joint = "";
            for (let i = 0; i < bones.length; i++) {
              const dot = Math.abs(was.q[i * 4]! * q[i * 4]! + was.q[i * 4 + 1]! * q[i * 4 + 1]! + was.q[i * 4 + 2]! * q[i * 4 + 2]! + was.q[i * 4 + 3]! * q[i * 4 + 3]!);
              const d = (2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI;
              if (d > degrees) {
                degrees = d;
                joint = bones[i]!.name;
              }
            }
            turns.push({ seed, man, tick, from: was.action, to: s.action, fromPerformance: was.performance, toPerformance: performance, degrees: Math.round(degrees * 100) / 100, joint });
          }
          before[man] = { key, action: s.action, performance, q };
        }
      }
    }
    nights.push({ seed, ticks: t, hands, over: world.game.over, drawnOffWorld, noSteps: Object.fromEntries([...noSteps.entries()].sort()) });
    for (const u of unregister) u();
  }
  const k = tickHz / stepHz;
  for (const a of acts) {
    const end = a.cutAt ?? a.until;
    // the steps of the file reached while the action was his: step = floor((tick - since) / k) for since <= tick < end, capped at the clip's last
    if (a.clipSteps !== null) a.stepsReached = Math.min(a.clipSteps, Math.max(0, Math.floor((end - 1 - a.since) / k) + 1));
  }
  // by man and action (B520 2): count, the seconds asked, the clip's seconds, the share of the clip reached, the cuts, the largest turn into it and out of it
  const median = (xs: number[]): number | null => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)]! : null);
  const r2 = (x: number | null): number | null => (x === null ? null : Math.round(x * 100) / 100);
  const groups = new Map<string, Act[]>();
  for (const a of acts) {
    const g = `${a.man}|${a.action}`;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(a);
  }
  const worst = (list: Turn[]): { degrees: number; joint: string; from: string; to: string; count: number } | null => {
    if (!list.length) return null;
    const w = list.reduce((a, b) => (b.degrees > a.degrees ? b : a));
    return { degrees: w.degrees, joint: w.joint, from: `${w.from} ${w.fromPerformance}`, to: `${w.to} ${w.toPerformance}`, count: list.length };
  };
  const perAction = [...groups.entries()]
    .map(([g, list]) => {
      const [man, action] = g.split("|") as [Man, string];
      const drawn = list.filter((a) => a.performance !== null);
      const share = drawn.map((a) => (a.stepsReached ?? 0) / (a.clipSteps ?? 1));
      return {
        man,
        action,
        count: list.length,
        drawnNone: list.length - drawn.length,
        performances: [...new Set(drawn.map((a) => a.performance))].sort(),
        askedSeconds: r2(median(list.map((a) => (a.until - a.since) / tickHz))),
        clipSeconds: r2(median(drawn.map((a) => (a.clipSteps ?? 0) / stepHz))),
        storedSeconds: r2(median(drawn.map((a) => a.storedSeconds ?? 0))),
        drawnSeconds: r2(median(drawn.map((a) => (a.stepsReached ?? 0) / stepHz))),
        shareReachedMedian: r2(median(share)),
        shareReachedLeast: r2(share.length ? Math.min(...share) : null),
        reachedUnder95: share.filter((x) => x < 0.95).length,
        cuts: list.filter((a) => a.cutAt !== null).length,
        turnInto: worst(turns.filter((t) => t.man === man && t.to === action && t.from !== action)),
        turnOutOf: worst(turns.filter((t) => t.man === man && t.from === action && t.to !== action)),
        turnWithin: worst(turns.filter((t) => t.man === man && t.from === action && t.to === action)),
      };
    })
    .sort((a, b) => (a.man + a.action < b.man + b.action ? -1 : 1));
  // by man, his action and the thing's kind (B528): how many moves, how long, the largest step in a tick, how far from his hold when it left
  const moveGroups = new Map<string, Move[]>();
  for (const m of moves) {
    const g = `${m.man ?? "(no man)"}|${m.action ?? ""}|${m.kind}`;
    if (!moveGroups.has(g)) moveGroups.set(g, []);
    moveGroups.get(g)!.push(m);
  }
  const perMove = [...moveGroups.entries()]
    .map(([g, list]) => {
      const [man, action, kind] = g.split("|");
      const held = list.filter((m) => m.holdMm !== null).map((m) => m.holdMm!);
      return {
        man,
        action,
        kind,
        count: list.length,
        inOneTick: list.filter((m) => m.ticks === 1).length,
        ticksMedian: median(list.map((m) => m.ticks)),
        pathMmMedian: r2(median(list.map((m) => m.pathMm))),
        largestStepMm: r2(Math.max(...list.map((m) => m.largestStepMm))),
        over60: list.filter((m) => m.largestStepMm > 60).length,
        secondsSinceActionMedian: r2(median(list.filter((m) => m.sinceAction !== null).map((m) => m.sinceAction! / tickHz))),
        holdMmMedian: r2(median(held)),
        holdMmLeast: r2(held.length ? Math.min(...held) : null),
        holdMmMost: r2(held.length ? Math.max(...held) : null),
        within30: held.filter((x) => x <= 30).length,
        example: list.reduce((a, b) => (b.largestStepMm > a.largestStepMm ? b : a)),
      };
    })
    .sort((a, b) => (a.man + a.action + a.kind < b.man + b.action + b.kind ? -1 : 1));
  const over = moves.filter((m) => m.largestStepMm > 60);
  const overSixty = { count: over.length, ofMoves: moves.length, byKind: Object.fromEntries([...new Set(over.map((m) => m.kind))].sort().map((kd) => [kd, over.filter((m) => m.kind === kd).length])), inOneTick: over.filter((m) => m.ticks === 1).length, largest: over.length ? over.reduce((a, b) => (b.largestStepMm > a.largestStepMm ? b : a)) : null };
  const largestTurn = turns.length ? turns.reduce((a, b) => (b.degrees > a.degrees ? b : a)) : null;
  const commit = execFileSync("git", ["rev-parse", "HEAD"]).toString().trim();
  const changes = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"]).toString().trim().split("\n").filter(Boolean).length;
  writeFileSync(
    "kit/notes/pace-against-drawn.json",
    JSON.stringify({ about: "Made by kit/notes/pace-against-drawn.probe.ts. Ticks are the night's; a puppet step is tickHz / stepHz ticks.", commit, changes, seated: true, givers, tickHz, stepHz, k, paceSeconds, seeds, nights, largestTurn, perAction, overSixty, perMove, turns, waits, acts, moves }) + "\n",
  );
  console.log(`PACE nights ${JSON.stringify(nights)} waits ${waits.length} acts ${acts.length} turns ${turns.length} largest ${JSON.stringify(largestTurn)} moves ${moves.length} over 60 mm ${JSON.stringify(overSixty)} commit ${commit} +${changes}`);
}, 600000);
