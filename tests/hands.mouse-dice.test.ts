// THE DICE ROLLED OUT ON THE FELT BY THE MOUSE ALONE (kit/02-SUBJECT.md, "Rolls the dice", C7; the lead's B8726).
// The table says a die's rest (the talk's dice.roll, dice.seven) only of a die a hand let go in the air faster
// than DICE.throwSpeed with no place named (src/scenes/table/dice.ts). MEASURED before this, mouse and keys only:
// the button's up over the felt laid both dice at a place and no rest was said; T tipped the hand with the dice
// in it. Now (src/hands/sources/mouse.ts, ROLL_OUT): the dice carried, the pointer on no man, T: the hand draws
// back and goes forward inside the arm and lets them go; they fly and roll by the table's own rule. Every bar is
// by ticks and the table's own rows; metres are printed as measures. The dice are the room's own pair, taken by E
// and a press; nothing is bought and no move is given to the game by the test.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { ROLLED_KINDS, ROLL_OUT, THROWN_KINDS, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
/** The most a wrist may go in one tick (the lead's B1455, 2). */
const STEP_MOST_M = 0.055;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const f = (v: Readonly<Vec3>) => v.map((x) => x.toFixed(3)).join(", ");

/** A night in which the mouse leans (E), takes the room's dice by a press, and sits back with them. */
const withDice = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);
  /** The table's rows of the dice and the things the talk was given, from the start; the wrists once `watch` is on. */
  const rows: { tick: number; what: string; cue: string; id: string; on: string }[] = [];
  const told: string[] = [];
  const read = { wristMost: 0, stepMost: 0 };
  const last: Record<HandSide, Vec3 | null> = { left: null, right: null };
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const h of world.things.happened as { what: string; cue?: string; id?: string; on?: string }[]) {
        if (String(h.id ?? "").startsWith("dice.")) rows.push({ tick: world.tick, what: h.what, cue: String(h.cue ?? ""), id: String(h.id), on: String(h.on ?? "") });
      }
      for (const m of world.hands.moves as { do: string; name?: string }[]) if (m.do === "thing" && String(m.name).startsWith("dice.")) told.push(String(m.name));
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        read.wristMost = Math.max(read.wristMost, dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]));
        const was = last[side];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        last[side] = [p[0], p[1], p[2]];
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const dice = () => world.things.list.filter((t) => t.kind === "die");
  const holder = (thing: string): HandSide | null => (world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null);
  step(120);
  const first = dice()[0]!;
  expect(dice().length, "the room's pair").toBe(2);
  // the pointer on a die, E, a press takes it (and the one beside it), E up: he sits back with them
  expect(point(first.p, 24), "the dice are in the seat's picture").toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(first.p, 18);
  step(10);
  point(first.p, 6);
  step(10);
  down();
  for (let i = 0; i < 120 && holder(first.id) === null; i++) step(1);
  expect(holder(first.id), "a hand took the die").not.toBeNull();
  key("lean", false);
  step(90);
  expect(dice().every((t) => t.where === "hand"), "both dice are in the hand").toBe(true);
  watch = true;
  const headOf = (man: "Sal" | "Vince" | "Donnie"): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  return { world, id: first.id, hand: holder(first.id)!, step, point, key, up, down, dice, holder, headOf, rows, told, read };
};

beforeAll(async () => {
  await readTheList();
});

/** A place on the felt before the player, in the seat's picture and inside the arm. */
const FELT: Vec3 = [0.05, 0.74, 0.3];

describe("the dice are rolled out on the felt by T, the mouse alone (B8726; kit/02, C7)", () => {
  it("the die is the thing rolled out, and it is still one of the things thrown at a man", () => {
    expect([...ROLLED_KINDS]).toEqual(["die"]);
    expect(THROWN_KINDS).toContain("die");
    expect(ROLL_OUT.speed / config.clock.tickHz).toBeLessThanOrEqual(STEP_MOST_M);
  });

  it("carried over the felt, the pointer on no man, T: both dice leave the hand, roll and lie on the felt with a face; the table says each rest and the talk hears dice.roll; the wrist on the arm", () => {
    const n = withDice();
    expect(n.point(FELT, 30)).toBe(true);
    n.step(30);
    const from = n.dice().map((t) => [t.p[0], t.p[1], t.p[2]] as Vec3);
    const r0 = n.rows.length;
    n.key("tip", true);
    let left = -1;
    let speed = 0;
    for (let i = 1; i <= 360; i++) {
      if (i === 20) n.key("tip", false);
      n.step(1);
      if (left < 0 && n.holder(n.id) === null) {
        left = i;
        const t = n.dice()[0]!;
        speed = Math.hypot(t.v[0], t.v[1], t.v[2]);
      }
    }
    const rests = n.rows.slice(r0).filter((r) => r.cue === "die.rest");
    const lies = n.dice();
    const layout = tablePort.layout(n.world);
    console.log(
      `MEASURED the dice rolled out by T from the ${n.hand} hand: left it ${left} ticks after the key at ${speed.toFixed(2)} m/s; ` +
        `${lies.map((t, i) => `${t.id} from (${f(from[i]!)}) to (${f(t.p)}), ${dist(from[i]!, t.p).toFixed(3)} m, ${Math.hypot(t.p[0], t.p[2]).toFixed(3)} m from the table's middle (felt ${layout.feltRadius}), face ${t.data.face}`).join("; ")}; ` +
        `rests ${rests.map((r) => `${r.id} on ${r.on} tick ${r.tick}`).join(", ") || "none"}; the talk was given ${n.told.join(", ") || "nothing"}; ` +
        `wrist at most ${n.read.wristMost.toFixed(3)} m (arm ${ARM_M.toFixed(3)}); largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm`,
    );
    expect(left, "the hand let them go").toBeGreaterThan(0);
    expect(n.world.hands.left.holds === null && n.world.hands.right.holds === null, "in no hand").toBe(true);
    expect(rests.map((r) => r.id).sort()).toEqual(lies.map((t) => t.id).sort());
    for (const r of rests) expect(r.on).toBe("felt");
    for (const t of lies) {
      expect(t.where).toBe("table");
      expect(t.asleep).toBe(true);
      expect([1, 2, 3, 4, 5, 6]).toContain(t.data.face);
      expect(Math.hypot(t.p[0], t.p[2])).toBeLessThan(layout.feltRadius ?? layout.tableRadius);
    }
    expect(n.told).toContain("dice.roll");
    expect(n.told).not.toContain("dice.off_table");
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the button's up over the felt lays them as before: no rest is said and the talk hears no roll", () => {
    const n = withDice();
    expect(n.point(FELT, 30)).toBe(true);
    n.step(30);
    const r0 = n.rows.length;
    n.up();
    n.step(300);
    const rests = n.rows.slice(r0).filter((r) => r.cue === "die.rest");
    console.log(`MEASURED the dice laid by the button's up: ${n.dice().map((t) => `${t.id} at (${f(t.p)}) ${t.where}`).join("; ")}; rests ${rests.length}; the talk was given ${n.told.join(", ") || "nothing"}`);
    expect(n.world.hands.left.holds === null && n.world.hands.right.holds === null).toBe(true);
    for (const t of n.dice()) expect(t.where).toBe("table");
    expect(rests).toEqual([]);
    expect(n.told).toEqual([]);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);

  it("the button still down after the roll, the pointer brought onto a die that lies: no hand takes it and it is not pushed; the button's up and a new press takes it (B8743)", () => {
    // the button has been down since the take (withDice): it is not let go before, in or after the roll
    const n = withDice();
    expect(n.point(FELT, 30)).toBe(true);
    n.step(30);
    n.key("tip", true);
    n.step(20);
    n.key("tip", false);
    n.step(340);
    expect(n.dice().every((t) => t.where === "table" && t.asleep), "both dice lie").toBe(true);
    const S = shoulderOf(n.hand, config);
    const die = n.dice().sort((a, b) => dist(a.p, S) - dist(b.p, S))[0]!;
    const lay: Vec3 = [die.p[0], die.p[1], die.p[2]];
    expect(n.point(lay, 24), "the die that lies is in the seat's picture").toBe(true);
    let held = 0;
    let moved = 0;
    for (let i = 0; i < 180; i++) {
      n.step(1);
      if (n.world.hands.left.holds !== null || n.world.hands.right.holds !== null) held++;
      moved = Math.max(moved, dist(die.p, lay));
    }
    n.up();
    n.step(20);
    n.key("lean", true);
    n.step(60);
    n.point(die.p, 12);
    n.step(10);
    n.down();
    let took = -1;
    for (let i = 1; i <= 240 && took < 0; i++) {
      n.step(1);
      if (n.holder(die.id) !== null) took = i;
    }
    n.key("lean", false);
    console.log(`MEASURED the button still down after the roll, the pointer on ${die.id} at (${f(lay)}) for 180 ticks: a hand held a thing on ${held} of them; the die moved ${(moved * 1000).toFixed(1)} mm at most; after the button's up and a new press (E held) the ${n.holder(die.id)} hand took it in ${took} ticks`);
    expect(held, "ticks a hand held a thing, the button never let go").toBe(0);
    expect(moved, "the die that lies is not pushed, metres").toBeLessThanOrEqual(0.005);
    expect(took, "a new press takes it").toBeGreaterThan(0);
  }, 300_000);

  it("the pointer on Vince, T: not rolled out; the dice are still in the hand", () => {
    const n = withDice();
    expect(n.point(n.headOf("Vince"), 30)).toBe(true);
    n.step(30);
    const r0 = n.rows.length;
    n.key("tip", true);
    n.step(20);
    n.key("tip", false);
    n.step(120);
    expect(n.holder(n.id), "still held").toBe(n.hand);
    expect(n.rows.slice(r0).filter((r) => r.cue === "die.rest")).toEqual([]);
    expect(n.told).toEqual([]);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    expect(n.read.stepMost).toBeLessThanOrEqual(STEP_MOST_M);
  }, 300_000);
});
