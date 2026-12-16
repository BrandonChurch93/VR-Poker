// VINCE TURNS HIS HELD CARDS FACE DOWN ON "PRIVATE." (the lead's ask of Dec 15, 2026, 11:56 PM MT: "finish Vince's
// held-fan privacy behavior on the B8.01 attempted card grab during a real deal, face down, keep all five and
// their ownership, validate on both tiers"; script/moments.json, B8.m01: B8.01, act "turns them face down").
//
// WHAT IS PLAYED: the real night (preset hand.deal, seed 1987: the game, the table, the men, the talk, the shop),
// the made-up player playing the player's moves, to the first tick Vince holds the five cards dealt to him in his
// fan. Then a hand of the player's that names nothing goes to the middle card of that fan, closes on it, opens and
// goes back (20 mm a tick), as a tracked hand or a controller does. Nothing is written into the world by the test
// in that night: the closing is told by the table, heard by the shop, answered by the talk.
//
// MEASURED before the mend (Dec 16, 2026, 12:05 AM MT, this night): the closing told ("grabbed" on card.32, Vince's),
// the hand holding nothing, B8.01 said by Vince 129 ticks after it (after Sal's line then being said had ended),
// and his five standing in his fan to the end of the 420 ticks read: nothing turned them down.
//
// HELD HERE:
//   - the world: from the tick after B8.01 starts his five are his row's, face down, and lie there within the
//     fan's own way (FAN_WAY_TICKS and the ticks his body steps); the same five things, each in its own slot,
//     `owner` and `data.seat` Vince on every tick; the hand holds nothing on any tick; no card of his goes more
//     than 60 mm in a tick by the world's own place; they are still down when the line is over;
//   - BOTH TIERS, AS DRAWN (rough, the headset's, and film): built Vince and the table drawn at every tick of the
//     way; each of the five ends drawn at its place in his row face down, turns no more than 30 degrees in a tick,
//     and takes no step over 60 mm on a tick his left hold stood; the world is the same on both tiers;
//   - the step's own rule, on that world after the night's reading: a fan in the middle of its way up goes down
//     from where it had got to; a turn begun while he says it leaves the cards down; another line, another
//     speaker, a tick outside the line, a cut line and a card in a hand lay nothing.
// NOT SHOWN HERE: what Vince's body does with his left hand (the men's: no performance of his names B8.01, his hand
// keeps the pose of what he plays, empty); when the talk says the line (it waited for Sal's line here, the
// script has "cuts in": the talk's); a closing at the place his fan is DRAWN (MEASURED below, printed: the world
// has his fan at the seat's fixed hold, not in his drawn hand; the table tells a closing by the world's place).
// Ticks are read, nothing is timed. Headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Inputs, InputSource, Stage, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
import { FACE_DOWN_LINES, FAN_WAY_TICKS, rowCardPose, stepFaceDownLines, stepFanWays, takeRowUp, type LineSaid } from "../src/scenes/table/cards";
import { fanAimOf } from "../src/scenes/table/fanhold";
import { gripPointOf } from "../src/scenes/table/queries";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const SEED = 1987;
const MAN = "Vince";
const LINE = "B8.01";
type Tier = "rough" | "film";
/** B528: no thing goes further than this in a tick, metres. */
const STEP_MOST_M = 0.06;
/** A step of a drawn card is the table's own where his left hold went no further than this in the tick, metres (tests/table.fansteps.test.ts). */
const HOLD_STILL_M = 0.005;
/** The lead's B1037 (2): no card on a way between a man's row and his hand turns more than this in a tick, degrees. */
const TURN_MOST_DEGREES = 30;
/** Ticks of a way with his body stepping one tick in four: the way stands on those (cards.ts, stepFanWays). */
const WAY_TICKS_MOST = FAN_WAY_TICKS + Math.ceil(FAN_WAY_TICKS / 3) + 2;
/** The hand's own step toward the card and back, metres a tick. */
const HAND_STEP_M = 0.02;
/** Ticks the fingers stay closed. */
const CLOSED_TICKS = 30;
/** Ticks read after the line is over. */
const AFTER_LINE = 60;

const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const hisCards = (world: World): Thing[] => world.things.list.filter((t) => t && t.kind === "card" && t.data.seat === MAN).sort((a, b) => Number(a.data.slot) - Number(b.data.slot));

/** Built Vince and the table of one tier, built into one root as the page builds them. */
const sceneOf = async (tier: Tier) => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const vince = await builtVince({
    standIn: (): never => {
      throw new Error("a stand-in was asked for: the built file did not load");
    },
    load: async () => {
      const body = await parseGlb(join(repo, "public", "assets", "men", `vince-body.${tier}.glb`));
      return joinVince({ config, body: body.scene, animations: body.animations, tier });
    },
  })(VINCE, stage, ctx);
  expect(builtVinceState().drawn, `${tier}: Vince is built`).toBe("built");
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  const cards = every! as THREE.InstancedMesh;
  const hold = builtVinceState().man!.body.holds.L as THREE.Object3D;
  const m = new THREE.Matrix4();
  return {
    /** The five as drawn on the world's tick: each card's place and turn, and his left hold's place. */
    draw(world: World, ids: readonly string[]) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier, diagnostic: "none", captions: false };
      vince.draw(world, f);
      tableSystem.draw!(world, f);
      cards.updateWorldMatrix(true, false);
      const rows = cards.userData.rows as string[];
      const at = new Map<string, { p: Vec3; q: THREE.Quaternion }>();
      for (let r = 0; r < cards.count; r++) {
        const id = rows[r] ?? "";
        if (!ids.includes(id)) continue;
        cards.getMatrixAt(r, m);
        m.premultiply(cards.matrixWorld);
        at.set(id, { p: [m.elements[12]!, m.elements[13]!, m.elements[14]!], q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)) });
      }
      const h = hold.getWorldPosition(new THREE.Vector3());
      return { at, hold: [h.x, h.y, h.z] as Vec3 };
    },
    dispose() {
      vince.dispose?.();
    },
  };
};

interface Played {
  tier: Tier;
  ids: string[];
  /** The tick his five stood in his fan, the way up over; the closing hand starts on the next. */
  fanTick: number;
  grabbed: { tick: number; id: string; on: string }[];
  /** Ticks a hand of the player's held anything of Vince's, and ticks it held anything at all while it went to the cards and back. */
  heldHis: number;
  line: { startTick: number; endTick: number } | null;
  /** By ticks from the line's start: his five as the world has them. */
  world: { spots: string; owners: string; seats: string; slots: string; faceUp: string; where: string; onWay: number }[];
  worldStepMost: number;
  /** The first count from the line's start on which the five lie in his row with no way left. */
  lieAt: number | null;
  /** The cards that were his at the fan's tick and are not his five on some later tick read. */
  lost: string[];
  drawn: {
    /** From the world's place of his fan's middle card to where it is drawn, the tick before the line, metres. */
    fanFromWorld: number;
    stepMost: number;
    stepMostAt: string;
    /** Steps over STEP_MOST_M on ticks his hold stood. */
    over: number;
    turnMost: number;
    /** Each card's drawn place and turn against its row's, once it lies: metres and degrees, the most. */
    endOffM: number;
    endOffDegrees: number;
    ticks: number;
  };
  /** The world itself, left at the last tick read: the step's own rows are read on it. */
  after: World;
}

const play = async (tier: Tier): Promise<Played> => {
  const scene = await sceneOf(tier);
  try {
    const night = startNight({ preset: "hand.deal", seed: SEED, autoplay: true });
    const world = night.engine.world;
    let fan = false;
    for (let i = 0; i < 3000 && !fan; i++) {
      night.engine.step(1);
      const h = hisCards(world);
      fan = h.length === 5 && h.every((t) => t.data.spot === "fan" && !t.data.path && typeof t.data.fanUp !== "number");
    }
    expect(fan, "Vince held no fan of five in 3,000 ticks of the hand").toBe(true);
    const five = hisCards(world);
    const ids = five.map((t) => t.id);
    const fanTick = world.tick;
    const target: Vec3 = [...five[2]!.p] as Vec3;
    // The closing hand: the scripted hands' own rest and head, the left wrist led so its grip point comes to the card.
    const base = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    let from: Vec3 | null = null;
    const source = {
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = base.at(tick, w);
        const h = inputs.hands.left;
        const o = gripPointOf({ p: [0, 0, 0], q: h.wrist.q });
        // RESTATED Dec 16, 2026 (the lead's B8309: "let the live target replace the invisible one ONLY where the
        // drawn fan and the man exist"): the hand is led to where his middle card is drawn on the tick (fanhold.ts,
        // `fanAimOf`), not to the card's own place in the world, where a closing is no longer told while the man is
        // there (tests/table.fanaim.test.ts). What is asked of the closing, the line and the turn is as it was.
        const card = w.things.list.find((t) => t && t.id === ids[2]);
        const seen = (card ? fanAimOf(w.things.list, w.men, tick)(card) : null) ?? target;
        const to: Vec3 = [seen[0] - o[0], seen[1] - o[1], seen[2] - o[2]];
        if (from === null) from = [...h.wrist.p] as Vec3;
        const n = Math.max(1, Math.ceil(dist(to, from) / HAND_STEP_M));
        const k = tick - fanTick;
        const back = k > n + CLOSED_TICKS + 10 ? Math.min(1, (k - n - CLOSED_TICKS - 10) / n) : 0;
        const s = back > 0 ? 1 - back : Math.min(1, k / n);
        h.wrist = { p: [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s, from[2] + (to[2] - from[2]) * s], q: h.wrist.q };
        const closed = k >= n + 4 && k < n + 4 + CLOSED_TICKS ? 1 : 0;
        h.pinch = closed;
        h.curl = [closed, closed, closed, closed, closed];
        h.tracked = true;
        delete (h as { holds?: string | null }).holds;
        return inputs;
      },
    } as unknown as InputSource;
    night.setSource(source);

    const got: Played = {
      tier,
      ids,
      fanTick,
      grabbed: [],
      heldHis: 0,
      line: null,
      world: [],
      worldStepMost: 0,
      lieAt: null,
      lost: [],
      drawn: { fanFromWorld: 0, stepMost: 0, stepMostAt: "", over: 0, turnMost: 0, endOffM: 0, endOffDegrees: 0, ticks: 0 },
      after: world,
    };
    const lost = new Set<string>();
    const places = (): Map<string, Vec3> => new Map(ids.map((id) => [id, [...world.things.list.find((t) => t && t.id === id)!.p] as Vec3]));
    let was = places();
    let drawnWas: ReturnType<typeof scene.draw> | null = scene.draw(world, ids);
    let end = Infinity;
    for (let i = 0; i < 1200 && world.tick < end; i++) {
      night.engine.step(1);
      for (const h of world.things.happened) if (h.what === "grabbed") got.grabbed.push({ tick: world.tick, id: h.id, on: String(h.on) });
      for (const side of ["left", "right"] as const) {
        const held = world.hands[side].holds;
        if (held !== null && (ids.includes(held) || world.things.list.find((t) => t && t.id === held)?.owner === MAN)) got.heldHis++;
      }
      const his = hisCards(world);
      for (const id of ids) if (!his.some((t) => t.id === id)) lost.add(id);
      const now = places();
      for (const id of ids) got.worldStepMost = Math.max(got.worldStepMost, dist(now.get(id)!, was.get(id)!));
      was = now;
      if (got.line === null) {
        const said = world.talk.speaking.find((l) => l.lineId === LINE && l.speaker === MAN);
        if (said) {
          got.line = { startTick: said.startTick, endTick: said.endTick };
          end = said.endTick + AFTER_LINE;
          // The tick before the line's first step of the table: where the fan is drawn against where the world has it.
          if (drawnWas) got.drawn.fanFromWorld = dist(drawnWas.at.get(ids[2]!)!.p, target);
        }
      }
      // Drawn at every tick up to the line and through the way down (the drawer keeps nothing: tests/table.fansteps.test.ts).
      const count = got.line ? world.tick - got.line.startTick : -1;
      const drawn = count <= WAY_TICKS_MOST + 8 ? scene.draw(world, ids) : null;
      if (drawn && drawnWas && got.line) {
        got.drawn.ticks++;
        const holdWent = dist(drawn.hold, drawnWas.hold);
        for (const id of ids) {
          const a = drawnWas.at.get(id)!;
          const b = drawn.at.get(id)!;
          const d = dist(a.p, b.p);
          if (holdWent <= HOLD_STILL_M) {
            if (d > got.drawn.stepMost) {
              got.drawn.stepMost = d;
              got.drawn.stepMostAt = `tick ${world.tick} (+${count}), ${id}`;
            }
            if (d > STEP_MOST_M) got.drawn.over++;
          }
          got.drawn.turnMost = Math.max(got.drawn.turnMost, (a.q.angleTo(b.q) * 180) / Math.PI);
        }
      }
      drawnWas = drawn;
      if (got.line) {
        const onWay = his.filter((t) => typeof t.data.fanUp === "number").length;
        got.world.push({
          spots: his.map((t) => `${String(t.data.spot)}${t.data.path ? "~" : ""}`).join(),
          owners: his.map((t) => String(t.owner)).join(),
          seats: his.map((t) => String(t.data.seat)).join(),
          slots: his.map((t) => Number(t.data.slot)).join(),
          faceUp: his.map((t) => (t.data.faceUp === true ? "up" : "down")).join(),
          where: his.map((t) => t.where).join(),
          onWay,
        });
        if (got.lieAt === null && his.length === 5 && onWay === 0 && his.every((t) => t.data.spot === "row" && t.where === "table")) {
          got.lieAt = count;
          const lying = scene.draw(world, ids);
          for (const t of his) {
            const row = rowCardPose(MAN, Number(t.data.slot), false);
            const d = lying.at.get(t.id)!;
            got.drawn.endOffM = Math.max(got.drawn.endOffM, dist(d.p, row.p));
            got.drawn.endOffDegrees = Math.max(got.drawn.endOffDegrees, (d.q.angleTo(new THREE.Quaternion(row.q[0], row.q[1], row.q[2], row.q[3])) * 180) / Math.PI);
          }
        }
      }
    }
    got.lost = [...lost];
    return got;
  } finally {
    scene.dispose();
  }
};

const lineAt = (tick: number, more: Partial<LineSaid> = {}): LineSaid => ({ lineId: LINE, speaker: MAN, startTick: tick, endTick: tick + 72, cutTick: null, ...more });

describe("B8.01 (Vince, B8.m01): a hand closes on the fan he holds in a dealt hand, and he turns his cards face down", () => {
  const got = {} as Record<Tier, Played>;
  beforeAll(async () => {
    got.rough = await play("rough");
    got.film = await play("film");
  }, 240_000);

  test("the script: the line each row of FACE_DOWN_LINES names is that seat's, and its act is to turn his cards face down", () => {
    const moments = JSON.parse(readFileSync(join(repo, "script", "moments.json"), "utf8")) as unknown;
    const found: { id: string; speaker: string; act: string }[] = [];
    const walk = (v: unknown): void => {
      if (Array.isArray(v)) return void v.forEach(walk);
      if (!v || typeof v !== "object") return;
      const o = v as Record<string, unknown>;
      if (typeof o.id === "string" && typeof o.act === "string" && /face down/.test(o.act) && /turn/.test(o.act)) found.push({ id: o.id, speaker: String(o.speaker ?? o.who ?? ""), act: o.act });
      Object.values(o).forEach(walk);
    };
    walk(moments);
    expect(Object.keys(FACE_DOWN_LINES)).toEqual([LINE]);
    expect(FACE_DOWN_LINES[LINE]).toBe(MAN);
    const row = found.find((f) => f.id === LINE);
    expect(row?.act, `the script's rows whose act turns cards face down: ${found.map((f) => f.id).join(", ") || "none"}`).toBe("turns them face down");
    expect(row!.speaker).toMatch(/Vince/);
  });

  test("the closing is told once on a card of his held fan, the hand holds nothing of his, and Vince says B8.01", () => {
    const g = got.rough;
    console.log(
      `MEASURED seed ${SEED}, hand.deal: Vince's five (${g.ids.join(", ")}) in his fan at tick ${g.fanTick}; the table's "grabbed" ${g.grabbed.map((r) => `${r.id} on ${r.on} at tick ${r.tick}`).join("; ") || "none"}; ${LINE} from tick ${g.line?.startTick} to ${g.line?.endTick}; the hand held a thing of his ${g.heldHis} ticks.`,
    );
    expect(g.grabbed.map((r) => r.on)).toEqual([MAN]);
    expect(g.ids).toContain(g.grabbed[0]!.id);
    expect(g.heldHis).toBe(0);
    expect(g.line, `${LINE} was not said`).not.toBeNull();
    expect(g.line!.startTick).toBeGreaterThan(g.grabbed[0]!.tick);
  });

  test("from the tick after the line starts his cards are his row's, face down, and lie there within the fan's own way; they are down when the line is over", () => {
    const g = got.rough;
    const rows = g.world;
    console.log(`MEASURED seed ${SEED}: the five lie in his row ${g.lieAt} ticks after ${LINE} starts (the way ${FAN_WAY_TICKS} ticks and the ticks his body steps); the world's largest step of a card of his in a tick ${(g.worldStepMost * 1000).toFixed(1)} mm; read to ${rows.length - 1} ticks after the start.`);
    expect(rows[0]!.spots, "on the line's first tick the table has not stepped on it yet").toBe("fan,fan,fan,fan,fan");
    for (let k = 1; k < rows.length; k++) {
      expect([k, rows[k]!.spots, rows[k]!.faceUp]).toEqual([k, "row,row,row,row,row", "down,down,down,down,down"]);
    }
    expect(g.lieAt).not.toBeNull();
    expect(g.lieAt!).toBeGreaterThanOrEqual(FAN_WAY_TICKS);
    expect(g.lieAt!).toBeLessThanOrEqual(WAY_TICKS_MOST);
    for (let k = g.lieAt!; k < rows.length; k++) expect([k, rows[k]!.where, rows[k]!.onWay]).toEqual([k, "table,table,table,table,table", 0]);
    expect(rows.length - 1).toBeGreaterThanOrEqual(g.line!.endTick - g.line!.startTick + AFTER_LINE - 1);
    expect(g.worldStepMost).toBeLessThanOrEqual(STEP_MOST_M);
  });

  test("all five are kept and are his: the same five things, one in each slot, owner and seat Vince on every tick read", () => {
    const g = got.rough;
    expect(g.lost, "cards of his fan that were not his on a later tick").toEqual([]);
    for (const [k, row] of g.world.entries()) {
      expect([k, row.owners, row.seats, row.slots]).toEqual([k, "Vince,Vince,Vince,Vince,Vince", "Vince,Vince,Vince,Vince,Vince", "0,1,2,3,4"]);
    }
    const his = hisCards(g.after);
    expect(his.map((t) => t.id).sort()).toEqual([...g.ids].sort());
    expect(his.every((t) => t.heldBy === null && t.owner === MAN)).toBe(true);
  });

  test.each(["rough", "film"] as const)("%s, as drawn: each card ends at its place in his row face down, turns no more than 30 degrees in a tick and takes no step over 60 mm where his hold stood", (tier) => {
    const g = got[tier];
    const d = g.drawn;
    console.log(
      `MEASURED ${tier}, seed ${SEED}: ${d.ticks} ticks drawn from the line's start; the largest step of a card with his hold still ${(d.stepMost * 1000).toFixed(1)} mm (${d.stepMostAt}), over ${STEP_MOST_M * 1000} mm ${d.over}; the largest turn in a tick ${d.turnMost.toFixed(1)} degrees; lying, drawn ${(d.endOffM * 1000).toFixed(2)} mm and ${d.endOffDegrees.toFixed(2)} degrees from the row's place face down; before the line his fan's middle card is drawn ${(d.fanFromWorld * 1000).toFixed(0)} mm from the world's place of it.`,
    );
    expect(d.ticks).toBeGreaterThanOrEqual(FAN_WAY_TICKS);
    expect(d.over).toBe(0);
    expect(d.turnMost).toBeLessThanOrEqual(TURN_MOST_DEGREES);
    expect(d.endOffM).toBeLessThan(0.001);
    expect(d.endOffDegrees).toBeLessThan(1);
  });

  test("the world is the same on both tiers: the same ticks, the same rows", () => {
    expect([got.film.fanTick, got.film.line, got.film.lieAt, got.film.grabbed, got.film.ids]).toEqual([got.rough.fanTick, got.rough.line, got.rough.lieAt, got.rough.grabbed, got.rough.ids]);
    expect(got.film.world).toEqual(got.rough.world);
  });

  test("the step's own rule: nothing is laid by another line, another speaker, a tick outside the line, a cut line or with a card in a hand; a fan on its way up goes down from where it had got to; a turn begun in the line leaves the cards down", () => {
    const things = got.rough.after.things;
    const his = () => hisCards(got.rough.after);
    const spots = () => his().map((t) => String(t.data.spot)).join();
    const tick = got.rough.after.tick + 10;
    /** How far a card is from its slot's place in his row, on the flat, metres. */
    const offRow = (t: Thing): number => {
      const row = rowCardPose(MAN, Number(t.data.slot), false).p;
      return Math.hypot(t.p[0] - row[0], t.p[2] - row[2]);
    };
    expect(spots()).toBe("row,row,row,row,row");
    // Taken up, the whole way gone: the fan stands.
    takeRowUp(things, MAN);
    for (let i = 0; i < FAN_WAY_TICKS + 2; i++) stepFanWays(things);
    expect(his().every((t) => t.data.spot === "fan" && typeof t.data.fanUp !== "number")).toBe(true);
    stepFaceDownLines(things, [lineAt(tick, { lineId: "B8.03" })], tick);
    stepFaceDownLines(things, [lineAt(tick, { speaker: "Donnie" })], tick);
    stepFaceDownLines(things, [lineAt(tick + 1)], tick);
    stepFaceDownLines(things, [lineAt(tick - 72)], tick);
    stepFaceDownLines(things, [lineAt(tick - 5, { cutTick: tick })], tick);
    stepFaceDownLines(things, [], tick);
    stepFaceDownLines(things, null, tick);
    expect(spots(), "none of those lays his fan").toBe("fan,fan,fan,fan,fan");
    his()[1]!.heldBy = "left";
    stepFaceDownLines(things, [lineAt(tick)], tick);
    expect(spots(), "a card of his fan in a hand: the fan waits").toBe("fan,fan,fan,fan,fan");
    his()[1]!.heldBy = null;
    // Laid, then a turn of his begun while the line is said: taken up by the game's step and laid again in the same step.
    stepFaceDownLines(things, [lineAt(tick)], tick);
    expect(spots()).toBe("row,row,row,row,row");
    for (let i = 0; i < FAN_WAY_TICKS + 2; i++) stepFanWays(things);
    takeRowUp(things, MAN);
    stepFaceDownLines(things, [lineAt(tick)], tick + 20);
    stepFanWays(things);
    expect(spots()).toBe("row,row,row,row,row");
    expect(Math.max(...his().map(offRow)), "a card off its place in his row after a turn begun in the line").toBeLessThan(1e-9);
    expect(Math.max(...his().map((t) => t.p[1] - rowCardPose(MAN, Number(t.data.slot), false).p[1])), "a card left up over his row").toBeLessThan(0.003);
    expect(his().every((t) => typeof t.data.fanUp !== "number" && t.data.faceUp !== true)).toBe(true);
    // In the middle of its way up: down from where it had got to.
    takeRowUp(things, MAN);
    for (let i = 0; i < 5; i++) stepFanWays(things);
    const mid = his().map((t) => [...t.p]);
    expect(his().every((t) => t.data.fanUp === 5)).toBe(true);
    stepFaceDownLines(things, [lineAt(tick + 100)], tick + 101);
    expect(spots()).toBe("row,row,row,row,row");
    expect(his().every((t) => t.data.fanUp === 5), "the way it had gone up is kept on the tick it is laid").toBe(true);
    // The table's step goes on to the ways in the same tick (index.ts): the card's step of that tick is one tick of the way down.
    stepFanWays(things);
    expect(his().every((t) => t.data.fanUp === 4)).toBe(true);
    let most = Math.max(...his().map((t, i) => dist(t.p, mid[i]!)));
    expect(most, "a card's step on the tick it was laid from the middle of its way").toBeGreaterThan(0);
    for (let i = 0; i < 6; i++) {
      const before = his().map((t) => [...t.p]);
      stepFanWays(things);
      most = Math.max(most, ...his().map((t, j) => dist(t.p, before[j]!)));
    }
    expect(most).toBeLessThanOrEqual(STEP_MOST_M);
    expect(his().every((t) => typeof t.data.fanUp !== "number")).toBe(true);
    expect(Math.max(...his().map(offRow)), "a card off its place in his row at the end of its way down").toBeLessThan(1e-9);
    expect(his().map((t) => t.id).sort()).toEqual([...got.rough.ids].sort());
    expect(his().every((t) => t.owner === MAN)).toBe(true);
  });
});
