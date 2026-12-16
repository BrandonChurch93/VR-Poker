// THE MOUSE'S LEAN (the lead's B8062, B8064, B8077, B8085: a bounded, reversible lean; "no fake reach"; "not an
// unbounded wrist"). Only pointer moves, the button and the keys of src/hands/mouse-keys.json are given. The key E
// held leans the head and both shoulders toward what the pointer is on; a press still ends within the arm's length
// of the leaned shoulder; the key let go, he sits back with what he took. A man's own thing is closed on for real
// and the table tells it (src/scenes/table/queries.ts, sayGrabbed); what lies past arm + lean is not reached.
// By ticks, never by seconds.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandInput, HandSide, Inputs, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { BODY } from "../src/hands/reach";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST, controllerHands } from "../src/hands/sources/controllers";
import { MOUSE_LEAN, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { HAND } from "../src/scenes/table/queries";

const hz = config.clock.tickHz;
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];

/** A night at the player's ante with the mouse for his hands, and the mouse's doings by pointer, button and key. */
const night = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++) engine.step(1);
  expect(world.game.pending?.actor).toBe("You");
  const thing = (id: string) => world.things.list.find((t) => t.id === id)!;
  const leanNow = (): Vec3 => [world.hands.head.p[0] - seatHead[0], world.hands.head.p[1] - seatHead[1], world.hands.head.p[2] - seatHead[2]];
  const read = { leanMost: 0, headNearest: Infinity, grabbed: [] as { id: string; on: string }[] };
  const run = (n: number) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      read.leanMost = Math.max(read.leanMost, Math.hypot(...leanNow()));
      // the eyes enter nothing: the head's ball against every free thing and every man
      for (const t of tablePort.all(world)) read.headNearest = Math.min(read.headNearest, dist(world.hands.head.p, t.p) - Math.max(t.radius, t.halfHeight, t.halfLength ?? 0));
      for (const b of tablePort.solids(world)) if (b.kind === "ball") read.headNearest = Math.min(read.headNearest, dist(world.hands.head.p, b.c) - b.r);
      for (const r of world.things.happened) if ((r.what as string) === "grabbed") read.grabbed.push({ id: r.id, on: String(r.on) });
    }
  };
  let x = 0;
  let y = -0.2;
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (to: Vec3, ticks: number): boolean => {
    const s = mouse.screenOf(to);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      run(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: codeOf(what), down });
  const button = (down: boolean) => mouse.push(world.tick, { type: down ? "down" : "up" });
  const leanedShoulder = (side: HandSide): Vec3 => {
    const S = shoulderOf(side, config);
    const by = leanNow();
    return [S[0] + by[0], S[1] + by[1], S[2] + by[2]];
  };
  /** Points at the thing, leans to it where asked, points again from the leaned head, presses for `ticks`; the farthest the wrist was from its leaned shoulder meanwhile. */
  const pressOn = (id: string, side: HandSide, lean: boolean, ticks = 90) => {
    expect(point(thing(id).p, 24)).toBe(true);
    run(10);
    if (lean) key("lean", true);
    run(hz);
    expect(point(thing(id).p, 18)).toBe(true);
    run(10);
    expect(point(thing(id).p, 6)).toBe(true);
    run(10);
    const was: Vec3 = [...thing(id).p];
    read.grabbed = [];
    button(true);
    let wristMost = 0;
    let closed = false;
    /** How far the thing was moved before any hand had it (the table's push of a hand that comes across). */
    let pushed = 0;
    for (let i = 0; i < ticks; i++) {
      run(1);
      wristMost = Math.max(wristMost, dist(world.hands[side].wrist.p, leanedShoulder(side)));
      closed ||= world.hands[side].pinch >= 0.9;
      if (thing(id).heldBy === null) pushed = Math.max(pushed, dist(thing(id).p, was));
      if (world.hands[side].holds !== null) break;
    }
    return { wristMost, closed, was, pushed, grabbed: [...read.grabbed] };
  };
  return { engine, world, mouse, thing, leanNow, read, run, point, key, button, pressOn };
};

describe("the mouse's lean", () => {
  it("losing the pointer and the lean and tip keys keeps the bottle but stops the pour", () => {
    const n = night();
    n.pressOn("whiskey_bottle", "right", true);
    n.run(hz);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    n.key("tip", true);
    n.run(hz);
    const upright = () => rot(n.thing("whiskey_bottle").q, [0, 1, 0])[1];
    expect(upright()).toBeLessThan(0.9);
    n.key("lean", false);
    n.key("tip", false);
    n.mouse.push(n.world.tick, { type: "cancel" });
    n.mouse.push(n.world.tick, { type: "move", x: -0.9, y: 0.1 });
    n.run(2 * hz);
    expect(Math.hypot(...n.leanNow())).toBeLessThan(1e-9);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    expect(upright()).toBeGreaterThan(0.999);
  });

  it("the whiskey bottle stands past the arm: pressed from the seat it is not taken; with E held he leans to it, takes it within the arm of the leaned shoulder, and sits back with it in his hand", () => {
    const seat = night();
    const far = dist(seat.thing("whiskey_bottle").p, shoulderOf("right", config));
    expect(far).toBeGreaterThan(ARM_M);
    const not = seat.pressOn("whiskey_bottle", "right", false);
    expect(seat.world.hands.right.holds).toBe(null);
    expect(seat.world.hands.left.holds).toBe(null);
    expect(not.wristMost).toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(seat.read.leanMost).toBeLessThan(1e-9);
    expect(BODY.withHead).toBe(false);

    const n = night();
    const glassFill = Number(n.thing("glass.You").data.fill);
    const got = n.pressOn("whiskey_bottle", "right", true);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    // the hand comes over the bottle's top, not across it: the bottle is not pushed, and his glass beside it stands full
    expect(got.pushed).toBeLessThan(0.005);
    expect(Number(n.thing("glass.You").data.fill)).toBe(glassFill);
    expect(rot(n.thing("glass.You").q, [0, 1, 0])[1]).toBeGreaterThan(0.999);
    expect(got.wristMost).toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(n.read.leanMost).toBeGreaterThan(0.05);
    expect(n.read.leanMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 1e-6);
    expect(BODY.withHead).toBe(true);
    // he sits back: the key let go, the head is back over the seat within the ticks its speed needs, the bottle in his hand, upright
    n.key("lean", false);
    n.run(Math.ceil((MOUSE_LEAN.mostM / MOUSE_LEAN.mPerSecond) * hz) + 2);
    expect(Math.hypot(...n.leanNow())).toBeLessThan(1e-9);
    expect(BODY.withHead).toBe(false);
    n.run(hz);
    expect(n.world.hands.right.holds).toBe("whiskey_bottle");
    expect(n.thing("whiskey_bottle").heldBy).toBe("right");
    expect(n.read.headNearest).toBeGreaterThanOrEqual(MOUSE_LEAN.headM - 1e-6);
    console.log(`the mouse's lean, MEASURED (seed 2, at his ante): the bottle ${far.toFixed(3)} m from the seat's right shoulder (the arm ${ARM_M.toFixed(2)}); not taken from the seat; with E the head went ${n.read.leanMost.toFixed(3)} m at the most, the wrist ${got.wristMost.toFixed(3)} m from the leaned shoulder at the most, the bottle pushed ${(got.pushed * 1000).toFixed(1)} mm before the hold, taken and still in the hand after he sat back; the head's ball came no nearer a thing or a man than ${(n.read.headNearest * 1000).toFixed(0)} mm`);
  });

  it("the pot: a stack of it lies past the arm from the seat and is taken by leaning", () => {
    const n = night();
    const pot = n.world.things.list.find((t) => t.kind === "stack" && t.where === "table" && (t.owner === null || t.owner === "pot") && Math.hypot(t.p[0], t.p[2]) < 0.2)!;
    expect(pot).toBeDefined();
    expect(dist(pot.p, shoulderOf("right", config))).toBeGreaterThan(ARM_M);
    const got = n.pressOn(pot.id, "right", true);
    expect(n.world.hands.right.holds).toBe(pot.id);
    expect(got.wristMost).toBeLessThanOrEqual(ARM_M + 1e-6);
  });

  it("a man's own thing is closed on for real, by leaning: Donnie's stack by the right hand and Vince's glass by the left are told by the table and stay his; Sal's roll is past arm and lean and is not reached from the seat", () => {
    const told: string[] = [];
    for (const [id, side, man] of [
      ["stack.Donnie.0", "right", "Donnie"],
      ["glass.Vince", "left", "Vince"],
    ] as const) {
      const n = night();
      if (side === "left") {
        n.key("switch", true);
        n.run(1);
        n.key("switch", false);
        n.run(20);
      }
      const far = dist(n.thing(id).p, shoulderOf(side, config));
      expect(far).toBeGreaterThan(ARM_M);
      const got = n.pressOn(id, side, true);
      // the hand closed there, within its arm; the hold is refused; one row names the man; his thing has not moved
      expect(got.closed || got.grabbed.length > 0).toBe(true);
      expect(got.wristMost).toBeLessThanOrEqual(ARM_M + 1e-6);
      expect(got.grabbed.length).toBe(1);
      expect(got.grabbed[0]!.on).toBe(man);
      expect(n.thing(got.grabbed[0]!.id).owner).toBe(man);
      expect(n.world.hands[side].holds).toBe(null);
      expect(dist(n.thing(id).p, got.was)).toBeLessThan(1e-9);
      told.push(`${id} at ${far.toFixed(3)} m: row on ${got.grabbed[0]!.on} (${got.grabbed[0]!.id}), wrist ${got.wristMost.toFixed(3)} m from the leaned shoulder`);
    }
    const n = night();
    const far = dist(n.thing("roll.Sal.0").p, shoulderOf("right", config));
    expect(far).toBeGreaterThan(ARM_M + MOUSE_LEAN.mostM + HAND.grabRadiusM);
    const got = n.pressOn("roll.Sal.0", "right", true);
    expect(got.grabbed.length).toBe(0);
    expect(got.wristMost).toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(n.read.leanMost).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 1e-6);
    console.log(`a man's thing by the leaning mouse, MEASURED: ${told.join("; ")}; roll.Sal.0 at ${far.toFixed(3)} m from the seat's shoulder: no row (arm ${ARM_M.toFixed(2)} + lean ${MOUSE_LEAN.mostM} m is the seat's limit)`);
  });

  it("Sal's money by a controller: the grip brought to his roll by a body that is there, the trigger pulled from open, is the same closing and the table tells it on Sal", () => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, systems });
    const world = engine.world;
    for (let i = 0; i < hz * 120 && !(world.game.pending?.actor === "You"); i++) engine.step(1);
    const roll = world.things.list.find((t) => t.id === "roll.Sal.0")!;
    const was: Vec3 = [...roll.p];
    // the wrist level, its grip point 3 cm over the roll's place; the grip pose is the wrist's less GRIP_TO_WRIST
    const wrist: Vec3 = [roll.p[0] - HAND.gripOffset[0], roll.p[1] + 0.03 - HAND.gripOffset[1], roll.p[2] - HAND.gripOffset[2]];
    const grip: Vec3 = [wrist[0] - GRIP_TO_WRIST[0], wrist[1] - GRIP_TO_WRIST[1], wrist[2] - GRIP_TO_WRIST[2]];
    const idle: HandInput = { tracked: true, wrist: { p: [-0.25, 0.9, 0.6], q: [0, 0, 0, 1] }, pinch: 0, curl: [0.1, 0.1, 0.1, 0.1, 0.1], joints: null };
    const head = { p: [0, 1.25, 0.3] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] };
    const first: Inputs = { tick: world.tick, head, hands: { left: idle, right: idle }, presses: [] };
    const from = world.tick;
    engine.setSource(
      controllerHands(
        (tick) => ({
          head,
          left: { grip: { p: [-0.25, 0.9, 0.6], q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 },
          right: { grip: { p: grip, q: [0, 0, 0, 1] }, trigger: tick - from >= 30 ? 1 : 0, squeeze: 0 },
        }),
        first,
      ),
    );
    const rows: { id: string; on: string; tick: number }[] = [];
    // (the hands' system brings a wrist that jumps there over some ticks; the trigger is pulled when it has come)
    for (let i = 0; i < 60; i++) {
      engine.step(1);
      for (const r of world.things.happened) if ((r.what as string) === "grabbed") rows.push({ id: r.id, on: String(r.on), tick: world.tick - from });
    }
    expect(rows.length).toBe(1);
    expect(rows[0]!.on).toBe("Sal");
    expect(world.hands.right.holds).toBe(null);
    expect(roll.owner).toBe("Sal");
    console.log(`Sal's money by a controller's trigger at his roll, MEASURED: one row on ${rows[0]!.on} (${rows[0]!.id}) ${rows[0]!.tick} ticks after the source was set (the trigger from tick 30); the open hand coming in pushed the roll ${(dist(roll.p, was) * 1000).toFixed(1)} mm; a headset is UNKNOWN`);
  });
});
