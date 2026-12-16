// SAL'S FAN IS WHERE HIS LIVE HAND CARRIES IT (the lead's B8820: "no free cards where the live hand is carrying,
// including that first handoff").
//
// 1 and 2 need no body: the arm's file (src/scenes/table/fanhold.salarm.json, the turns of the bones from his
//   body down to his left hold) lays the hold where the place and turn tables have it on every step of every
//   performance, and it stays small.
// 3 and 4 are read from a night as it is drawn (his built body and the table's cards): the port's place of every
//   card of his fan against the card as drawn, on the ticks his drawer mixes two poses bone by bone and on the
//   first ticks of his own exchange.
// 5 to 7 are read the same way on a CUT SIP'S WAY HOME (the lead's B8930, B8949: "the pure port follows the drawn
//   hand, not vice versa"): his drawer lifts his empty left hand over his standing glass there (his sip.ts,
//   `clearGlassOnRelease`) and carries his wrist straight (his man.ts, `straight`), and his fan is in that hand
//   or is taken up in it. Every tick of the windows is read, the first and the last step of the ease with them.
// 8 and 9 are read the same way on the REAL DEALS OF THE DRAW THAT BEGIN INSIDE A CUT SIP'S EASE (the lead's B9228):
//   the card that is actually visible at his hand there is on its way down to his row, and the port has it; past
//   the way down no card of his is at his hand, so there is no fan to carry through such a deal.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, Vec3, World } from "../src/core/world";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { FAN_WAY_TICKS, fanUpOf, salLaysCardsDown, showSinceOf, spotOf } from "../src/scenes/table/cards";
import { headPlanAt } from "../src/scenes/sal/built/headdrawn";
import { rollBreakIn } from "../src/scenes/sal/built/rollbreak";
import { fanAimIn, salArmHoldOn, salHoldNodeAt } from "../src/scenes/table/fanhold";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import salArm from "../src/scenes/table/fanhold.salarm.json";
import salPlaces from "../src/scenes/table/fanhold.sal.json";
import salTurns from "../src/scenes/table/fanhold.salturn.json";
import { readTheList } from "../src/sound/testing/listread";

/** tests/table.fanaim.test.ts, BARS.Sal.p99: metres. Held here on EVERY card tick read, not on 99 in 100. */
const BAR_M = 0.028;
/** The arm's file against the tables: the tables are written to 0.1 mm and to 5 places of a turn. */
const SAME_MM = 0.15;
const SAME_DEG = 0.05;
/** The arm's file in bytes, MEASURED Dec 16, 2026: 104,942 (the same turns as plain numbers a step: 1,227,680). */
const ARM_BYTES_MOST = 112_000;

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (m * 1000).toFixed(1);

describe("Sal's arm file: his left hold from the turns of his bones", () => {
  const places = salPlaces as unknown as { home: number[]; clips: Record<string, number[][]> };
  const turns = salTurns as unknown as { home: number[]; clips: Record<string, number[][]> };
  const arm = salArm as unknown as { moving: number; rows: number; turns: string; home: number; clips: Record<string, number[]> };

  it("1. on every step of every performance the arm's file lays the hold, its turn and his wrist where the place and turn tables have them", () => {
    expect(Object.keys(arm.clips), "the same performances in the same order").toEqual(Object.keys(places.clips));
    let steps = 0;
    let mostHold = 0;
    let mostWrist = 0;
    let mostTurn = 0;
    const off: string[] = [];
    for (const [name, rows] of Object.entries(places.clips)) {
      expect(arm.clips[name]!.length, `${name}: the same count of steps`).toBe(rows.length);
      for (const [step, row] of rows.entries()) {
        const laid = salArmHoldOn(name, step);
        expect(laid, `${name} step ${step}: a row`).not.toBeNull();
        const q = turns.clips[name]![step]!;
        const hold = far(laid!.hold, [row[0]! / 1000, row[1]! / 1000, row[2]! / 1000]) * 1000;
        const wrist = far(laid!.wrist, [row[3]! / 1000, row[4]! / 1000, row[5]! / 1000]) * 1000;
        const dot = Math.min(1, Math.abs(laid!.turn[0] * q[0]! + laid!.turn[1] * q[1]! + laid!.turn[2] * q[2]! + laid!.turn[3] * q[3]!) / Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!));
        const turn = (2 * Math.acos(dot) * 180) / Math.PI;
        steps += 1;
        mostHold = Math.max(mostHold, hold);
        mostWrist = Math.max(mostWrist, wrist);
        mostTurn = Math.max(mostTurn, turn);
        if (hold > SAME_MM || wrist > SAME_MM || turn > SAME_DEG) off.push(`${name} step ${step}: hold ${hold.toFixed(2)} mm, wrist ${wrist.toFixed(2)} mm, turn ${turn.toFixed(3)} degrees`);
      }
    }
    console.log(`MEASURED the arm's file against the place and turn tables on ${steps} steps of ${Object.keys(places.clips).length} performances: the hold ${mostHold.toFixed(3)} mm off at the most, his wrist ${mostWrist.toFixed(3)} mm, the hold's turn ${mostTurn.toFixed(4)} degrees`);
    expect(steps).toBeGreaterThan(5000);
    expect(off.slice(0, 12), `steps off the tables (${off.length})`).toEqual([]);
  });

  it("2. the arm's file stays small: every distinct row of turns once, 16 bits a number", () => {
    const bytes = readFileSync(new URL("../src/scenes/table/fanhold.salarm.json", import.meta.url)).length;
    const steps = Object.values(arm.clips).reduce((n, rows) => n + rows.length, 0);
    const named = new Set(Object.values(arm.clips).flat());
    console.log(`MEASURED fanhold.salarm.json: ${bytes} bytes; ${arm.rows} distinct rows of ${arm.moving} turns for ${steps} steps`);
    expect(bytes).toBeLessThanOrEqual(ARM_BYTES_MOST);
    expect(named.size, "every row is some step's, and none is written twice").toBe(arm.rows);
    expect(Math.max(...named), "no step names a row that is not there").toBe(arm.rows - 1);
    expect(arm.turns.length, "rows of 16-bit turns, base64").toBe(Math.ceil((arm.rows * arm.moving * 8) / 3) * 4);
  });
});

/** night.first, seed 2: his own exchange is on tick 6595, and he turns to a man from tick 7444 with his fan up. */
const SEED = 2;
const FROM = 6590;
const TO = 7480;

describe("Sal's fan in a night as drawn: the port is where his hand carries it", () => {
  let sal: { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
  let root: THREE.Group;
  let mesh: THREE.InstancedMesh;
  type Read = { n: number; most: number; at: string; over: string[] };
  const read = { mix: { n: 0, most: 0, at: "", over: [] } as Read, givenUp: { n: 0, most: 0, at: "", over: [] } as Read, all: { n: 0, most: 0, at: "", over: [] } as Read, moved: 0 };

  beforeAll(async () => {
    await readTheList();
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    sal = (await builtSal({
      standIn: (): never => {
        throw new Error("a stand-in was asked for: the built files did not load");
      },
      load: () => joinSalFromDisk("rough"),
    })(SAL, stage, ctx)) as never;
    expect(builtSalState().drawn, "Sal is built").toBe("built");
    await tableSystem.build!(stage, ctx);
    root.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
    });
    expect(mesh, "the table's one mesh of cards").toBeTruthy();

    const drawnAt = (id: string): Vec3 => {
      const rows = mesh.userData.rows as string[];
      const place = (mesh.userData.place as (row: number) => number[])(rows.indexOf(id));
      return [place[12]!, place[13]!, place[14]!];
    };
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world: World = n.engine.world;
    const node = new THREE.Vector3();
    let was: Vec3 | null = null;
    const add = (r: Read, off: number, at: string): void => {
      r.n += 1;
      if (off > r.most) {
        r.most = off;
        r.at = at;
      }
      if (off > BAR_M) r.over.push(`${at}: ${mm(off)} mm`);
    };
    while (world.tick < TO && !world.game.over) {
      n.engine.step(1);
      const tick = world.tick;
      if (tick < FROM) continue;
      const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      tableSystem.draw!(world, f);
      root.updateMatrixWorld(true);
      // (his built left hold as drawn: a tick on which it has gone over 5 mm since the tick before is a tick of a mix or of a step)
      root.getObjectByName("sal_hold_L")!.getWorldPosition(node);
      const now: Vec3 = [node.x, node.y, node.z];
      const going = was !== null && far(now, was) > 0.005;
      was = now;
      const aim = fanAimIn(world, tick);
      const s = world.men.Sal;
      for (const t of world.things.list) {
        if (t.kind !== "card" || t.data.seat !== "Sal" || spotOf(t) !== "fan" || t.data.path || showSinceOf(t) !== null) continue;
        const port = aim(t);
        if (!port) continue;
        const off = far(port, drawnAt(t.id));
        const at = `tick ${tick} ${t.id}, he: ${s.action} ${s.variant ?? ""} +${tick - s.actionSince}`;
        add(read.all, off, at);
        if (going) add(read.mix, off, at);
        if (typeof t.data.swapFrom === "number") add(read.givenUp, off, at);
      }
      if (going) read.moved += 1;
    }
  }, 600_000);
  afterAll(() => sal?.dispose?.());

  it(`3. night.first, seed ${SEED}, ticks ${FROM} to ${TO}: on every tick his left hold has gone over 5 mm, every card of his upright fan is within 28 mm of the port's place of it`, () => {
    console.log(`MEASURED his upright fan, the port against the card as drawn: ${read.all.n} card ticks in all, the most ${mm(read.all.most)} mm (${read.all.at}); on the ${read.moved} ticks his hold has gone over 5 mm: ${read.mix.n} card ticks, the most ${mm(read.mix.most)} mm (${read.mix.at})`);
    expect(read.moved, "ticks on which his hold goes with his fan up").toBeGreaterThanOrEqual(40);
    expect(read.mix.over.slice(0, 12), `card ticks over 28 mm while his hand goes (${read.mix.over.length})`).toEqual([]);
    expect(read.all.over.slice(0, 12), `card ticks over 28 mm (${read.all.over.length})`).toEqual([]);
  });

  it("4. the first handoff: a card he gives up in his own exchange is at the port where his hand still holds it, from the first tick", () => {
    console.log(`MEASURED the cards he gives up, waiting in his hand: ${read.givenUp.n} card ticks, the most ${mm(read.givenUp.most)} mm (${read.givenUp.at})`);
    expect(read.givenUp.n, "card ticks of a card he gives up, still in his fan").toBeGreaterThanOrEqual(3);
    expect(read.givenUp.over.slice(0, 12), `card ticks over 28 mm (${read.givenUp.over.length})`).toEqual([]);
  });
});

/**
 * night.first: the cut sips whose way home his left hand walks past his standing glass, by seed (MEASURED Dec 16,
 * 2026, his built body drawn on every tick of three nights of 30,000 ticks). Seed 5: sips cut at 13940 and 29716
 * (his fan taken up on 13986; in his hand from 29720), and one cut by a roll he breaks on 22944 (his drawer lays
 * a plan for his arms there and clears nothing). Seed 2: sips cut near 5068 and 26376.
 */
const HOME: readonly { seed: number; windows: readonly (readonly [number, number])[]; cardTicks: number; nodeTicks: number; roll: readonly [number, number] | null }[] = [
  { seed: 5, windows: [[13936, 14016], [29712, 29792]], cardTicks: 300, nodeTicks: 90, roll: [22940, 23000] },
  { seed: 2, windows: [[5060, 5140], [26368, 26448]], cardTicks: 60, nodeTicks: 30, roll: null },
];
/** What his plan hands the clearing on a tick (the men's plan.ts, `Plan.glassClear`, their 22afef7e704d): undefined on a line without it, and rows 5 to 7 are red there. */
const clearNamed = (plan: unknown): boolean => !!(plan as { glassClear?: unknown }).glassClear;
/** The port's turn of his hold against the node's as drawn, degrees. MEASURED with the clearing laid: 1.9 at most; not laid: 23.7. */
const HOME_TURN_DEG = 5;

describe("Sal's fan on a cut sip's way home, as drawn: the port goes over his glass with his hand", () => {
  type Read = { n: number; most: number; at: string; over: string[] };
  const fresh = (): Read => ({ n: 0, most: 0, at: "", over: [] });
  const reads = HOME.map((c) => ({ seed: c.seed, cards: fresh(), node: fresh(), turn: fresh(), top: c.windows.map(() => 0), firstLast: [] as string[], roll: fresh() }));
  /** His drawer's own height for his hold over the glass (his sip.ts, `minClearY`). */
  const CLEAR_Y = TABLE.feltY + kindOf("glass").size[1] + 0.095;

  beforeAll(async () => {
    await readTheList();
    for (let c = 0; c < HOME.length; c += 1) {
      const { seed, windows, roll } = HOME[c]!;
      const read = reads[c]!;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = (await builtSal({
        standIn: (): never => {
          throw new Error("a stand-in was asked for: the built files did not load");
        },
        load: () => joinSalFromDisk("rough"),
      })(SAL, stage, ctx)) as unknown as { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
      expect(builtSalState().drawn, "Sal is built").toBe("built");
      await tableSystem.build!(stage, ctx);
      let mesh: THREE.InstancedMesh | null = null;
      root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
      });
      expect(mesh, "the table's one mesh of cards").toBeTruthy();
      const drawnAt = (id: string): Vec3 => {
        const rows = mesh!.userData.rows as string[];
        const place = (mesh!.userData.place as (row: number) => number[])(rows.indexOf(id));
        return [place[12]!, place[13]!, place[14]!];
      };
      const add = (r: Read, off: number, at: string, bar: number, unit: string): void => {
        r.n += 1;
        if (off > r.most) {
          r.most = off;
          r.at = at;
        }
        if (off > bar) r.over.push(`${at}: ${unit === "mm" ? mm(off) : off.toFixed(1)} ${unit}`);
      };
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const last = Math.max(...windows.map((w) => w[1]), roll ? roll[1] : 0);
      const at = new THREE.Vector3();
      const turn = new THREE.Quaternion();
      let asked = false;
      while (world.tick < last && !world.game.over) {
        n.engine.step(1);
        const tick = world.tick;
        const w = windows.findIndex((x) => tick >= x[0] && tick <= x[1]);
        const inRoll = !!roll && tick >= roll[0] && tick <= roll[1];
        if (w < 0 && !inRoll) continue;
        const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
        sal.draw(world, f);
        tableSystem.draw!(world, f);
        root.updateMatrixWorld(true);
        const node = root.getObjectByName("sal_hold_L")!;
        node.getWorldPosition(at);
        node.getWorldQuaternion(turn);
        const s = world.men.Sal;
        const who = `seed ${seed} tick ${tick}, he: ${s.action} ${s.variant ?? ""} +${tick - s.actionSince}`;
        const plan = headPlanAt(s, tick, config);
        const port = salHoldNodeAt(s, tick, world);
        if (inRoll) {
          // (a roll he breaks over a cut sip: his drawer makes no clearing; the port lays none either)
          if (clearNamed(plan) && rollBreakIn(world.things.list, tick) && port) add(read.roll, Math.max(0, port.p[1] - at.y), who, BAR_M, "mm");
          continue;
        }
        if (at.y > read.top[w]!) read.top[w] = at.y;
        // (the ticks his drawer makes the clearing's call, the sip's own steps once the glass is down and the ease,
        // with a fan of his there: lying in his row, on its way to his hand, or in it. The port lays the
        // clearing for a fan alone.)
        const fan = world.things.list.some((t) => t.kind === "card" && t.data.seat === "Sal" && spotOf(t) === "fan");
        if (clearNamed(plan) && port && fan) {
          const off = far(port.p, [at.x, at.y, at.z]);
          add(read.node, off, who, BAR_M, "mm");
          add(read.turn, (2 * Math.acos(Math.min(1, Math.abs(port.q[0] * turn.x + port.q[1] * turn.y + port.q[2] * turn.z + port.q[3] * turn.w))) * 180) / Math.PI, who, HOME_TURN_DEG, "degrees");
          if (!asked) read.firstLast.push(`first ${who}: ${mm(off)} mm`);
          asked = true;
        } else if (asked) {
          asked = false;
          read.firstLast.push(`after the last, ${who}`);
        }
        const aim = fanAimIn(world, tick);
        for (const t of world.things.list) {
          if (t.kind !== "card" || t.data.seat !== "Sal" || spotOf(t) !== "fan" || t.data.path || showSinceOf(t) !== null) continue;
          const to = aim(t);
          if (to) add(read.cards, far(to, drawnAt(t.id)), `${who} ${t.id}`, BAR_M, "mm");
        }
      }
      sal.dispose?.();
    }
  }, 900_000);

  it("5. the real card: on every tick of the windows every card of his upright fan as drawn is within 28 mm of the port's place of it", () => {
    for (let c = 0; c < HOME.length; c += 1) {
      const r = reads[c]!;
      console.log(`MEASURED seed ${r.seed}, a cut sip's way home, the port against the card as drawn: ${r.cards.n} card ticks, the most ${mm(r.cards.most)} mm (${r.cards.at})`);
      expect(r.cards.n, `seed ${r.seed}: card ticks of his fan in the windows`).toBeGreaterThanOrEqual(HOME[c]!.cardTicks);
      expect(r.cards.over.slice(0, 12), `seed ${r.seed}: card ticks over 28 mm (${r.cards.over.length})`).toEqual([]);
    }
  });

  it("6. his hold itself: on every tick his drawer clears his hand over the glass with a fan of his there, the port's node is within 28 mm of sal_hold_L as drawn and turned as it is, and the drawn hold does go over the glass", () => {
    for (let c = 0; c < HOME.length; c += 1) {
      const r = reads[c]!;
      console.log(`MEASURED seed ${r.seed}, the port's node against sal_hold_L on the ticks of the clearing: ${r.node.n} ticks, the most ${mm(r.node.most)} mm (${r.node.at}); its turn the most ${r.turn.most.toFixed(1)} degrees (${r.turn.at}); the drawn hold's top in each window ${r.top.map(mm).join(", ")} mm (his drawer's height over the glass ${mm(CLEAR_Y)}); ${r.firstLast.join("; ")}`);
      expect(r.node.n, `seed ${r.seed}: ticks of the clearing with a fan of his there`).toBeGreaterThanOrEqual(HOME[c]!.nodeTicks);
      for (const top of r.top) expect(top, `seed ${r.seed}: the drawn hold goes up to his drawer's height over the glass`).toBeGreaterThanOrEqual(CLEAR_Y);
      expect(r.node.over.slice(0, 12), `seed ${r.seed}: ticks the node is over 28 mm off (${r.node.over.length})`).toEqual([]);
      expect(r.turn.over.slice(0, 12), `seed ${r.seed}: ticks the node's turn is over ${HOME_TURN_DEG} degrees off (${r.turn.over.length})`).toEqual([]);
    }
  });

  it("7. a roll he breaks over a cut sip: his drawer clears nothing under its plan, and the port lifts his hold nowhere over where it is drawn", () => {
    for (let c = 0; c < HOME.length; c += 1) {
      if (!HOME[c]!.roll) continue;
      const r = reads[c]!;
      console.log(`MEASURED seed ${r.seed}, the roll break over a cut sip: ${r.roll.n} ticks his plan names a clearing, the port's node over the drawn one by ${mm(r.roll.most)} mm at most (${r.roll.at})`);
      expect(r.roll.n, `seed ${r.seed}: ticks of the roll break with a clearing named`).toBeGreaterThanOrEqual(40);
      expect(r.roll.over.slice(0, 12), `seed ${r.seed}: ticks the port stands over 28 mm above his drawn hold (${r.roll.over.length})`).toEqual([]);
    }
  });
});

/**
 * night.first: the deals of the draw that begin inside a cut sip's ease (MEASURED Dec 16, 2026, the engine alone,
 * seeds 1 to 60 and 1987, 30,000 ticks each: 21 such deals, every one "deal the draw", none his own exchange).
 * A card of his is in his left hand or leaving it in three of them, and only on its way down: seed 2 (taken up
 * a third of the way when the deal begins), seeds 30 and 35 (a sip cut on its fourth tick, the fan two thirds
 * up). In the other 18 his fan lies in his row before the deal begins, seed 1987's among them: that is the deal
 * the port's node was read 161 to 218 mm off his drawn hold in, with no card of his at his hand.
 * `held`: the ticks from the deal's first on which a card of his is at his hand or leaving it.
 */
const DEALT: readonly { seed: number; deal: readonly [number, number]; held: number }[] = [
  { seed: 2, deal: [26416, 26496], held: 3 },
  { seed: 30, deal: [16440, 16520], held: 7 },
  { seed: 35, deal: [25912, 25992], held: 7 },
  { seed: 1987, deal: [27956, 28036], held: 0 },
];
/** A card's share of the way from his row to his hand under which it lies in his row (the way is stepped in ninths, three ticks in four: what is left of the sum at its end is not a card at his hand). */
const UP_NONE = 1e-6;
/** His plan on a tick is inside a cut sip's ease: it carries the cut sip, clears his hand home from it, or mixes a sip's pose under what he plays. */
const inCutSipEase = (plan: unknown): boolean => {
  const p = plan as { carryingCutSip?: boolean; glassClear?: unknown; homeStraight?: boolean; base: { name: string } | null; chain: { pose: { name: string } }[] };
  const sip = (pose: { name: string } | null): boolean => !!pose && pose.name.startsWith("sal.action.sip");
  return !!p.carryingCutSip || !!p.glassClear || !!p.homeStraight || sip(p.base) || p.chain.some((c) => sip(c.pose));
};

describe("Sal's fan through a deal of the draw begun inside a cut sip's ease, as drawn", () => {
  type Read = { n: number; most: number; at: string; over: string[] };
  const fresh = (): Read => ({ n: 0, most: 0, at: "", over: [] });
  const reads = DEALT.map((c) => ({ seed: c.seed, begun: "", cards: fresh(), heldTicks: 0, lastHeld: -1, late: [] as string[], up: [] as string[], notDown: [] as string[], ticks: 0, bare: fresh() }));

  beforeAll(async () => {
    await readTheList();
    for (let c = 0; c < DEALT.length; c += 1) {
      const { seed, deal } = DEALT[c]!;
      const read = reads[c]!;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = (await builtSal({
        standIn: (): never => {
          throw new Error("a stand-in was asked for: the built files did not load");
        },
        load: () => joinSalFromDisk("rough"),
      })(SAL, stage, ctx)) as unknown as { draw: (world: World, f: FrameInfo) => void; dispose?: () => void };
      expect(builtSalState().drawn, "Sal is built").toBe("built");
      await tableSystem.build!(stage, ctx);
      let mesh: THREE.InstancedMesh | null = null;
      root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") mesh = o as THREE.InstancedMesh;
      });
      expect(mesh, "the table's one mesh of cards").toBeTruthy();
      const drawnAt = (id: string): Vec3 => {
        const rows = mesh!.userData.rows as string[];
        const place = (mesh!.userData.place as (row: number) => number[])(rows.indexOf(id));
        return [place[12]!, place[13]!, place[14]!];
      };
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const at = new THREE.Vector3();
      let upWas = -1;
      while (world.tick < deal[1] - 1 && !world.game.over) {
        n.engine.step(1);
        const tick = world.tick;
        if (tick < deal[0]) continue;
        const s = world.men.Sal;
        const who = `seed ${seed} tick ${tick} (+${tick - deal[0]}), he: ${s.action} ${s.variant ?? ""} +${tick - s.actionSince}`;
        if (tick === deal[0]) read.begun = `${s.action} since ${s.actionSince} to ${s.actionUntil}, ${inCutSipEase(headPlanAt(s, tick, config)) ? "inside" : "outside"} a cut sip's ease`;
        read.ticks += 1;
        if (!salLaysCardsDown(s as never, tick)) read.notDown.push(who);
        const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
        sal.draw(world, f);
        tableSystem.draw!(world, f);
        root.updateMatrixWorld(true);
        const aim = fanAimIn(world, tick);
        let held = 0;
        let up = 0;
        for (const t of world.things.list) {
          if (t.kind !== "card" || t.data.seat !== "Sal" || t.where === "away") continue;
          // (at his hand or leaving it: upright in it, or on its way down to his row)
          const inHand = spotOf(t) === "fan" || fanUpOf(t) > UP_NONE;
          if (!inHand) continue;
          held += 1;
          up = Math.max(up, fanUpOf(t));
          if (t.data.path || showSinceOf(t) !== null) continue;
          const to = aim(t);
          if (to) add(read.cards, far(to, drawnAt(t.id)), `${who} ${t.id}, ${fanUpOf(t).toFixed(2)} up`);
        }
        if (held > 0) {
          read.heldTicks += 1;
          read.lastHeld = tick - deal[0];
          if (tick > deal[0] + FAN_WAY_TICKS) read.late.push(`${who}: ${held} cards`);
          // (the way goes one way: down)
          if (upWas >= 0 && up > upWas + UP_NONE) read.up.push(`${who}: ${upWas.toFixed(3)} to ${up.toFixed(3)}`);
          upWas = up;
        } else {
          // (no card of his at his hand: the port's node against his drawn hold is not a card's place. Read, not barred.)
          const port = salHoldNodeAt(s, tick, world);
          root.getObjectByName("sal_hold_L")!.getWorldPosition(at);
          if (port) add(read.bare, far(port.p, [at.x, at.y, at.z]), who);
        }
      }
      sal.dispose?.();
    }
    function add(r: Read, off: number, at: string): void {
      r.n += 1;
      if (off > r.most) {
        r.most = off;
        r.at = at;
      }
      if (off > BAR_M) r.over.push(`${at}: ${mm(off)} mm`);
    }
  }, 900_000);

  it("8. the real card: in every real deal of the draw begun inside a cut sip's ease, every card of his that is at his hand or leaving it is, as drawn, within 28 mm of the port's place of it", () => {
    for (let c = 0; c < DEALT.length; c += 1) {
      const r = reads[c]!;
      const { deal, held } = DEALT[c]!;
      console.log(`MEASURED seed ${r.seed}, the deal at ${deal[0]} (${r.begun}): ${r.heldTicks} ticks with a card of his at his hand or leaving it, the last +${r.lastHeld}; ${r.cards.n} card ticks, the port against the card as drawn the most ${mm(r.cards.most)} mm (${r.cards.at})`);
      expect(r.begun, `seed ${r.seed}: the trigger is there, a deal of the draw begun on this tick inside a cut sip's ease`).toBe(`deal the draw since ${deal[0]} to ${deal[1]}, inside a cut sip's ease`);
      expect(r.heldTicks, `seed ${r.seed}: ticks of the deal with a card of his at his hand or leaving it`).toBe(held);
      expect(r.cards.n, `seed ${r.seed}: card ticks read, five cards a tick`).toBe(held * 5);
      expect(r.cards.over.slice(0, 12), `seed ${r.seed}: card ticks over 28 mm (${r.cards.over.length})`).toEqual([]);
    }
    expect(reads.filter((r) => r.cards.n > 0).length, "real deals with a card of his visible at his hand").toBe(3);
  });

  it("9. no fan is carried through such a deal: he lays his cards down on every tick of it, the way never goes back up, and past the way down no card of his is at his hand", () => {
    for (let c = 0; c < DEALT.length; c += 1) {
      const r = reads[c]!;
      const { deal } = DEALT[c]!;
      console.log(`MEASURED seed ${r.seed}, the deal at ${deal[0]}: ${r.ticks} ticks read, ${r.bare.n} with no card of his at his hand; on those the port's node is ${mm(r.bare.most)} mm at most off sal_hold_L as drawn (${r.bare.at}), ${r.bare.over.length} ticks over 28 mm: no card is drawn or picked there`);
      expect(r.ticks, `seed ${r.seed}: every tick of the deal is read`).toBe(deal[1] - deal[0]);
      expect(r.notDown.slice(0, 12), `seed ${r.seed}: ticks of the deal he does not lay his cards down (${r.notDown.length})`).toEqual([]);
      expect(r.up.slice(0, 12), `seed ${r.seed}: ticks a card of his goes up again on its way down (${r.up.length})`).toEqual([]);
      expect(r.late.slice(0, 12), `seed ${r.seed}: ticks past the way down (${FAN_WAY_TICKS} ticks) with a card of his at his hand (${r.late.length})`).toEqual([]);
      expect(r.heldTicks + r.bare.n, `seed ${r.seed}: every tick is one or the other`).toBe(r.ticks);
    }
  });
});
