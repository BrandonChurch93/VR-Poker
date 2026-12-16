// THE POT THE PLAYER WINS IS PUSHED TO HIM BY THE DEALER'S HANDS (Brandon, Dec 15, 2026, 9:12 PM MT, by the
// lead's B8045: "pots the player wins need to be pushed by dealer", the men start it on pot_pushed, not pot_ended).
//
// WHAT WAS SO: the dealer answered pot_ended with "push the pot"; the game holds its push_pot step while he is
// busy, so pot_pushed came after his clip was over, and the table moves the pieces on pot_pushed. MEASURED on a
// trial join of 89fe9c0b with the first table's f11bb5f5 (night.first, seed 2, the three men built, 8 pots): he
// began it 148 to 1,169 ticks before the pieces went, and no piece moved while he played it.
// WHAT IS ASKED NOW (the men's half is src/scenes/sal/puppet/respond.ts: the dealer answers pot_pushed with
// "push the pot" where he is not a winner; the table's half was in: handsteps.ts NAMED.pot.own, onmove.ts):
// night.first, seed 2, the player played by the game, the sound's list read, the three men built from this
// machine's disk (rough), stepped to the end of the first pot the player wins:
//   1. between pot_ended and pot_pushed the dealer begins no "push the pot";
//   2. he begins it on the tick of pot_pushed or within the stamp's wait after it, with the player in its args;
//   3. every piece of the pot is stamped to the dealer with "push the pot" and his start;
//   4. his giver gives steps for every piece: none goes alone, and the touch is after his start;
//   5. no piece is drawn anywhere but where it lay before the touch; every piece rides his hand (a tick or more
//      as "rides"), and across the felt goes as his hold goes on every tick it rides, to within RIDE_WITH_M;
//   6. every tick a piece is drawn at a new place, he is playing "push the pot"; none steps over STEPS.stepMostM;
//   7. every piece is at rest on the felt where the world has it LANDED_BY ticks after pot_pushed;
//   8. hand_ended is not before his action's end (the game waits on him: the push is not cut by the gather);
//   9. (B8157, B8167: "contact at longer actions") on no tick is a piece that rides or goes on drawn over
//      INSIDE_M inside a thing that stands at rest on the table (a glass, a bottle, the ashtray, a die, the
//      lighter: not a card, not money), by its own turned outline, its lower face.
// WHAT THIS DOES NOT SHOW: how the push looks (nothing here is a picture); a pot split between the player and a
// man; the pot the dealer wins himself; any seed but 2; the film tier. (The pot a man wins: the second
// describe, B8053.) Ticks are asserted; nothing is timed.
// MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import type { Thing } from "../src/core/world";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { STEPS } from "../src/scenes/table/handsteps";
import { kindOf, qTurn, qUnit } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
/** The three built men and the table of the rough tier, built into one root as the page builds them. */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  return {
    // The table's own group: its instanced meshes and the objects of the things that have one are its children.
    root: (every! as THREE.InstancedMesh).parent as THREE.Object3D,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

const SEED = 2;
const DEALER = config.game.dealer as ManName;
/** The stamp waits this many ticks at the most for the man to begin the move's action (handsteps.ts, stampMen): three puppet steps. */
const WAIT_TICKS = Math.round((clockNumbers().tickHz / clockNumbers().puppetStepHz) * 3);
/** A piece that rides goes across the felt as the giver's hold goes, to within this in a tick, metres. */
const RIDE_WITH_M = 0.001;
/** How deep in a thing that stands a point of a piece may be drawn (tests/table.potstep, the same). */
const INSIDE_M = 0.001;
type V3 = readonly [number, number, number];
/** The piece's lower face as it is drawn: 7 by 5 points of its box, turned as it is. */
const pointsOf = (t: Thing, p: V3, q: Thing["q"]): [number, number, number][] => {
  const K = kindOf(t.kind);
  const out: [number, number, number][] = [];
  const u = qUnit(q);
  for (let a = 0; a <= 6; a++) {
    for (let b = 0; b <= 4; b++) {
      const l = qTurn(u, [K.size[0] * (a / 6 - 0.5), -K.size[1] / 2, K.size[2] * (b / 4 - 0.5)]);
      out.push([p[0] + l[0], p[1] + l[1], p[2] + l[2]]);
    }
  }
  return out;
};
/** How deep the deepest of `pts` is inside `g` as it stands (its box, or its round outline), metres; 0 when none is. */
const deepIn = (pts: readonly V3[], g: Thing): number => {
  const K = kindOf(g.kind);
  const q = qUnit(g.q);
  const back: Thing["q"] = [-q[0], -q[1], -q[2], q[3]];
  let deep = 0;
  for (const p of pts) {
    const l = qTurn(back, [p[0] - g.p[0], p[1] - g.p[1], p[2] - g.p[2]]);
    const under = K.size[1] / 2 - l[1];
    const side = K.shape === "disc" ? K.size[0] / 2 - Math.hypot(l[0], l[2]) : Math.min(K.size[0] / 2 - Math.abs(l[0]), K.size[2] / 2 - Math.abs(l[2]));
    const d = Math.min(under, side);
    if (d > deep) deep = d;
  }
  return deep;
};
const stands = (g: Thing): boolean => g.where === "table" && g.heldBy === null && !g.data.path && g.kind !== "card" && g.kind !== "stack" && g.kind !== "roll" && !(kindOf(g.kind).flat && kindOf(g.kind).size[1] < 0.002);
/** Every piece is at rest this many ticks after pot_pushed. */
const LANDED_BY = 240;
/** The night is read no further than this many ticks (seed 2: the first pot Vince wins alone is pushed on tick 33,796). */
const TICKS_MOST = 36000;

interface Pot {
  endedAt: number; pushedAt: number; to: readonly string[]; handEndedAt: number;
  early: number[]; start: number; until: number; args: readonly (string | number)[];
  pieces: Set<string>; stamps: Set<string>; alone: string[]; touch: number; letGo: number;
  rides: Map<string, number>; movedBeforeTouch: string[]; notWith: string[]; rideOff: number;
  moved: number; movedNotPushing: string[]; over: string[]; longest: number; lastMove: number; notLanded: string[];
  inside: string[]; deepest: number; wayTicks: number;
}

/** Steps the night to the end of the first pot that goes to `to` alone and reads it. */
const readPot = async (to: string): Promise<Pot | null> => {
  await readTheList();
  const scene = await sceneOf();
  try {
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    let endedAt = -1;
    let pot: Pot | null = null;
    let early: number[] = [];
    const before = new Map<string, readonly [number, number, number]>();
    const holdBefore = new Map<string, readonly [number, number, number]>();
    while (world.tick < TICKS_MOST && !world.game.over) {
      n.engine.step(1);
      const tick = world.tick;
      const man = world.men[DEALER];
      for (const e of world.game.happenings) {
        if (e.kind === "pot_ended") { endedAt = tick; early = []; }
        if (e.kind === "pot_pushed" && e.to.length === 1 && e.to[0] === to) {
          pot = { endedAt, pushedAt: tick, to: e.to, handEndedAt: -1, early, start: -1, until: -1, args: [], pieces: new Set(), stamps: new Set(), alone: [], touch: -1, letGo: -1, rides: new Map(), movedBeforeTouch: [], notWith: [], rideOff: 0, moved: 0, movedNotPushing: [], over: [], longest: 0, lastMove: -1, notLanded: [], inside: [], deepest: 0, wayTicks: 0 };
        }
        if (e.kind === "pot_pushed") endedAt = -1;
        if (e.kind === "hand_ended" && pot && pot.handEndedAt < 0) pot.handEndedAt = tick;
      }
      if (endedAt >= 0 && !pot && man.action === "push the pot" && man.actionSince === tick) early.push(tick);
      if (!pot) continue;
      scene.draw(world, SEED);
      const pushing = man.action === "push the pot";
      if (pushing && pot.start < 0) { pot.start = man.actionSince; pot.until = man.actionUntil; pot.args = [...man.args]; }
      const list = world.things.list as Thing[];
      for (const t of list) {
        if (t.data.mvKind !== "pot" || Number(t.data.mvFirst) < pot.pushedAt) continue;
        pot.pieces.add(t.id);
        if (typeof t.data.mvAction === "string") pot.stamps.add(`${String(t.data.mvSeat)} "${t.data.mvAction}" since ${String(t.data.mvSince)}`);
        const d = drawnOnMove(world, t, tick);
        const at = d ? d.p : t.p;
        const on = typeof t.data.mvAction === "string" ? stepsOnMove(list, t) : null;
        if (typeof t.data.mvAction === "string" && (!on || on.alone) && !pot.alone.includes(t.id)) pot.alone.push(t.id);
        if (on && !on.alone) { pot.touch = on.steps.touch; pot.letGo = on.steps.letGo; }
        const b = before.get(t.id);
        const riding = d?.part === "rides";
        if (d && (d.part === "rides" || d.part === "goes")) {
          pot.wayTicks += 1;
          const pts = pointsOf(t, d.p, d.q);
          for (const g of list) {
            if (!stands(g) || Math.hypot(g.p[0] - d.p[0], g.p[2] - d.p[2]) > 0.3) continue;
            const deep = deepIn(pts, g);
            if (deep > pot.deepest) pot.deepest = deep;
            if (deep > INSIDE_M) pot.inside.push(`${t.id} ${d.part} in ${g.id} at tick ${tick} (+${tick - pot.pushedAt}): ${(deep * 1000).toFixed(2)} mm, drawn at ${d.p.map((x) => (x * 1000).toFixed(1)).join(", ")}, it at ${g.p.map((x) => (x * 1000).toFixed(1)).join(", ")}`);
          }
        }
        if (riding) pot.rides.set(t.id, (pot.rides.get(t.id) ?? 0) + 1);
        const hold = riding && on && tick >= on.steps.touch && tick <= on.steps.letGo ? on.steps.holdAt(tick) : null;
        if (b) {
          const step = Math.hypot(at[0] - b[0], at[1] - b[1], at[2] - b[2]);
          if (step > 1e-6) {
            pot.moved += 1;
            pot.lastMove = tick;
            if (!pushing) pot.movedNotPushing.push(`${t.id} at tick ${tick}`);
            if (pot.touch < 0 || tick < pot.touch) pot.movedBeforeTouch.push(`${t.id} at tick ${tick}`);
            if (step > pot.longest) pot.longest = step;
            if (step > STEPS.stepMostM) pot.over.push(`${t.id} at tick ${tick}: ${(step * 1000).toFixed(1)} mm`);
          }
          const hb = holdBefore.get(t.id);
          if (hold && hb) {
            const off = Math.hypot(at[0] - b[0] - (hold[0] - hb[0]), at[2] - b[2] - (hold[2] - hb[2]));
            if (off > pot.rideOff) pot.rideOff = off;
            if (off > RIDE_WITH_M) pot.notWith.push(`${t.id} at tick ${tick}: ${(off * 1000).toFixed(2)} mm from the hold's step`);
          }
        }
        before.set(t.id, [at[0], at[1], at[2]]);
        if (hold) holdBefore.set(t.id, [hold[0], hold[1], hold[2]]);
        else holdBefore.delete(t.id);
        if (tick === pot.pushedAt + LANDED_BY && (t.where !== "table" || t.heldBy !== null || t.data.path === true || (d !== null && d.part !== "landed"))) pot.notLanded.push(`${t.id}: ${d ? d.part : "on a path"}`);
      }
      if (tick >= pot.pushedAt + LANDED_BY && pot.handEndedAt >= 0) return pot;
    }
    return pot;
  } finally {
    scene.dispose();
  }
};

/** Reads the first pot `to` wins alone and holds it to the eight points of the header. */
const pushedTo = async (to: string): Promise<void> => {
    const pot = await readPot(to);
    expect(pot, `a pot ${to} wins alone`).not.toBeNull();
    const p = pot!;
    const rides = [...p.pieces].map((id) => p.rides.get(id) ?? 0);
    console.log(
      `MEASURED rough, night.first, seed ${SEED}, the three men built: pot_ended ${p.endedAt}, pot_pushed ${p.pushedAt} (+${p.pushedAt - p.endedAt}) to ${p.to.join("+")}; ${DEALER} began "push the pot" ${p.early.length} times before pot_pushed; began it on ${p.start} (+${p.start - p.pushedAt}), until ${p.until}, args ${JSON.stringify(p.args)}; ${p.pieces.size} pieces, stamps: ${[...p.stamps].join(" | ")}; ${p.alone.length} alone; the giver's touch ${p.touch} (+${p.touch - p.pushedAt}), let go ${p.letGo} (+${p.letGo - p.pushedAt}); ride ticks ${Math.min(...rides)} to ${Math.max(...rides)}; ${p.movedBeforeTouch.length} piece-ticks moved before the touch; farthest from the hold's own step across in a tick ${(p.rideOff * 1000).toFixed(3)} mm; ${p.moved} piece-ticks moved, ${p.movedNotPushing.length} of them while he does not play it; longest step ${(p.longest * 1000).toFixed(2)} mm; last step ${p.lastMove} (+${p.lastMove - p.pushedAt}); ${p.notLanded.length} not landed ${LANDED_BY} ticks after; hand_ended ${p.handEndedAt} (+${p.handEndedAt - p.pushedAt}).`,
    );
    console.log(`MEASURED the same pot to ${to}: ${p.wayTicks} piece-ticks riding or going on; ${p.inside.length} over 1 mm inside a thing that stands, deepest ${(p.deepest * 1000).toFixed(2)} mm. ${p.inside.slice(0, 6).join(" | ")}`);
    // 1 and 2.
    expect(p.early, `ticks ${DEALER} began "push the pot" between pot_ended and pot_pushed`).toEqual([]);
    expect(p.start, `the tick ${DEALER} began "push the pot"`).toBeGreaterThanOrEqual(p.pushedAt);
    expect(p.start - p.pushedAt, "ticks from pot_pushed to his start").toBeLessThanOrEqual(WAIT_TICKS);
    expect(p.args, "his push's args").toContain(to);
    // 3.
    expect(p.pieces.size, "pieces of the pot").toBeGreaterThan(3);
    expect([...p.stamps], "the pieces' stamps").toEqual([`${DEALER} "push the pot" since ${p.start}`]);
    // 4.
    expect(p.alone, "pieces with no steps of his giver").toEqual([]);
    expect(p.touch, "the giver's touch").toBeGreaterThan(p.start);
    expect(p.letGo, "the giver's let go").toBeGreaterThan(p.touch);
    // 5.
    expect(p.movedBeforeTouch.slice(0, 8), "piece-ticks moved before the touch").toEqual([]);
    expect(Math.min(...rides), "the fewest ticks a piece rides his hand").toBeGreaterThan(0);
    expect(p.notWith.slice(0, 8), "ride ticks not with the hold's step").toEqual([]);
    // 6.
    expect(p.moved, "piece-ticks moved").toBeGreaterThan(p.pieces.size);
    expect(p.movedNotPushing.slice(0, 8), "piece-ticks moved while he does not play it").toEqual([]);
    expect(p.over.slice(0, 8), "steps over 60 mm").toEqual([]);
    // 7.
    expect(p.notLanded.slice(0, 8), `pieces not at rest ${LANDED_BY} ticks after pot_pushed`).toEqual([]);
    // 8.
    expect(p.handEndedAt, "hand_ended").toBeGreaterThanOrEqual(p.until);
    // 9.
    expect(p.inside.slice(0, 8), "piece-ticks inside a thing that stands while the piece rides or goes on").toEqual([]);
};

describe("the pot the player wins is pushed to him by the dealer's hands (B8045)", () => {
  it(`night.first, seed ${SEED}, the three men built, the first pot the player wins alone: the dealer begins "push the pot" as the pot is pushed and not before, every piece is stamped with it, rides his hand and moves only while he plays it, none steps over 60 mm, each lands, and the hand does not end before his push does`, async () => {
    await pushedTo("You");
  }, 600000);
});

// EVERY POT IS THE DEALER'S TO PUSH (the lead's B8053, Dec 15, 2026: "stage all pot pushes by Sal with a
// separate regression"). WHAT WAS SO: a pot a man won was stamped to the winner, whose giver gives no steps for
// a pot: its pieces went alone while the dealer played his push beside them. NOW the table stamps every pot to
// the dealer (index.ts, byOf). The same eight points, for the first pot Vince wins alone and the first Donnie
// wins alone. NOT SHOWN: the pot the dealer wins himself (his "pull in the pot"), a split pot.
describe("a pot a man wins is pushed to him by the dealer's hands (B8053)", () => {
  for (const man of ["Vince", "Donnie"] as const) {
    it(`night.first, seed ${SEED}, the three men built, the first pot ${man} wins alone: the same eight points`, async () => {
      await pushedTo(man);
    }, 600000);
  }
});
