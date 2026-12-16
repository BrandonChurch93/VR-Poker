// A ROLL THE GAME HAS BROKEN AND THE PLAYER'S REAL HAND (the lead's B8733, B8740, Dec 16, 2026: "a surrendered roll
// cannot be picked up from the moment it is committed through removal ... Test both normal held and returning or
// broken in-flight roll with actual hand input, no false grip or double-payout").
//
// The real engine, the real table and game, seed 2, the hands unit fed by the mouse through the hands' own port
// (src/hands/table-port.ts), as tests/hands.bet has it. At the player's first ante:
//   1. NORMAL. The pointer goes to his roll where it lies and presses: the port offers it, a hand holds it, the
//      table has it held by that hand. He lets it go: it lies, his, worth what it was.
//   2. BROKEN, ON ITS WAY. The table breaks that roll (`breakRoll`, CONSTRUCTED here: on this night the game does
//      not break it this early; the break itself is the table's own call, the same the game's `roll_broken` makes).
//      The pointer follows the roll and presses on every tick from the break until the roll is away: the port never
//      offers it, no hand says it holds it, the table never has it held, it goes away, its change is made once and
//      the player's worth on the table is the same on every tick.
//
// What it does NOT show: a break the game itself makes with the roll in a real hand (NOT RUN: tick 21476 of seed 5);
// a roll on its way home after a refused bet caught by a hand; tracked hands; anything in a headset. Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { BOUND, HOVER, mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { breakRoll, moneyOf, moneySpotOf, worthOf } from "../src/scenes/table/money";

const hz = config.clock.tickHz;
const clock = clockNumbers();

const bench = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  const step = (n = 1) => engine.step(n);
  let x = 0;
  let y = -0.2;
  const point = (p: Vec3): boolean => {
    const s = mouse.screenOf(p);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    x = s[0];
    y = s[1];
    mouse.push(world.tick, { type: "move", x, y });
    return true;
  };
  const to = (p: Vec3, seconds: number): boolean => {
    const s = mouse.screenOf(p);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const steps = Math.max(1, Math.round(seconds * hz));
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= steps; i++) {
      x = x0 + ((s[0] - x0) * i) / steps;
      y = y0 + ((s[1] - y0) * i) / steps;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const holder = (id: string): HandSide | null => (world.hands.left.holds === id ? "left" : world.hands.right.holds === id ? "right" : null);
  const until = (what: string, seconds: number): boolean => {
    for (let i = 0; i < hz * seconds; i++) {
      const p = world.game.pending;
      if (p?.actor === "You" && p.what === what) return true;
      step(1);
    }
    return false;
  };
  return { world, mouse, step, to, point, holder, until };
};

describe("a roll the game has broken and the player's real hand (B8733, B8740)", () => {
  it("the roll that lies is offered, taken and laid down as ever; broken and on its way it is not offered, no hand says it holds it, it goes away, its change is made once and his worth is the same on every tick", () => {
    HOVER.onArm = true;
    BOUND.on = false;
    const b = bench();
    const { world } = b;
    expect(b.until("ante", 120)).toBe(true);
    b.step(30);
    const list = () => world.things.list as Thing[];
    const roll = list().find((t) => t.kind === "roll" && t.owner === "You")!;
    const worth = () => worthOf(moneyOf(world.things, "You"));
    const before = worth();
    const offered = () => (tablePort.near(world, [roll.p[0], roll.p[1], roll.p[2]], 0.3, "right").some((s) => s.id === roll.id) || tablePort.all(world).some((s) => s.id === roll.id));

    // 1. NORMAL: offered, taken, laid down.
    const home: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
    expect(offered()).toBe(true);
    for (const seconds of [0.3, 0.15, 0.1]) {
      b.to(tablePort.shape(world, roll.id)!.p, seconds);
      b.step(12);
    }
    b.mouse.push(world.tick, { type: "down" });
    for (let i = 0; i < 300 && b.holder(roll.id) === null; i++) b.step(1);
    b.step(30);
    const by = b.holder(roll.id);
    const heldNormal = { by, heldBy: roll.heldBy, where: roll.where };
    b.mouse.push(world.tick, { type: "up" });
    for (let i = 0; i < 400 && (i < 30 || world.hands.left.holds !== null || world.hands.right.holds !== null); i++) b.step(1);
    b.step(120);
    const laid = { heldBy: roll.heldBy, where: roll.where, path: roll.data.path === true, spot: moneySpotOf(roll), owner: roll.owner, mm: Math.hypot(roll.p[0] - home[0], roll.p[2] - home[2]) * 1000 };
    console.log(`BROKENROLL 1 (seed 2, mouse): offered where it lies yes; taken by the ${String(by)} hand, the table has it held by ${String(heldNormal.heldBy)}, where ${heldNormal.where}; let go: held by ${String(laid.heldBy)}, where ${laid.where}, on a way ${laid.path}, spot ${laid.spot}, owner ${String(laid.owner)}, ${laid.mm.toFixed(1)} mm from where it lay; his worth ${before} to ${worth()}`);
    expect(by).not.toBeNull();
    expect([heldNormal.heldBy, heldNormal.where]).toEqual([by, "hand"]);
    expect([laid.heldBy, laid.where, laid.path, laid.spot, laid.owner]).toEqual([null, "table", false, "pile", "You"]);
    expect(worth()).toBe(before);

    // 2. BROKEN, ON ITS WAY: the pointer is on it and presses on every tick.
    for (const seconds of [0.3, 0.15, 0.1]) {
      b.to(tablePort.shape(world, roll.id)!.p, seconds);
      b.step(12);
    }
    const stacksBefore = list().filter((t) => t.kind === "stack" && t.owner === "You" && moneySpotOf(t) === "pile").length;
    const F = world.tick;
    const made = breakRoll(world.things, "You", F, clock);
    let ticks = 0;
    let offeredTicks = 0;
    let handSays = 0;
    let tableHeld = 0;
    let off = 0;
    let pointed = 0;
    let awayFrom = -1;
    let airTicks = 0;
    for (let k = 0; k < 200; k++) {
      if (roll.where !== "away") {
        ticks++;
        if (roll.where === "air") airTicks++;
        if (offered()) offeredTicks++;
        if (b.point([roll.p[0], roll.p[1], roll.p[2]])) pointed++;
        b.mouse.push(world.tick, { type: k % 6 === 5 ? "up" : "down" });
      } else if (awayFrom < 0) {
        awayFrom = world.tick;
        b.mouse.push(world.tick, { type: "up" });
      }
      b.step(1);
      if (b.holder(roll.id) !== null) handSays++;
      if (roll.heldBy !== null || roll.where === "hand") tableHeld++;
      if (worth() !== before) off++;
    }
    const stacksAfter = list().filter((t) => t.kind === "stack" && t.owner === "You" && moneySpotOf(t) === "pile").length;
    const rolls = list().filter((t) => t.kind === "roll" && t.id.startsWith("roll.You."));
    console.log(`BROKENROLL 2 (seed 2, mouse; the break CONSTRUCTED on tick ${F}): ticks from the break to away ${ticks}, in the air ${airTicks}, the pointer on it ${pointed}; offered by the port ${offeredTicks}; ticks a hand says it holds it ${handSays}; ticks the table has it held ${tableHeld}; away from +${awayFrom - F}; change made ${made.length}, his stacks ${stacksBefore} to ${stacksAfter}; rolls of his ${rolls.length}, not away ${rolls.filter((t) => t.where !== "away").length}; his worth ${before} on every tick but ${off}`);
    expect(airTicks).toBeGreaterThan(10);
    expect(pointed).toBeGreaterThan(10);
    expect(offeredTicks).toBe(0);
    expect(handSays).toBe(0);
    expect(tableHeld).toBe(0);
    expect(off).toBe(0);
    expect(roll.where).toBe("away");
    expect(stacksAfter - stacksBefore).toBe(made.length);
    expect([rolls.length, rolls.filter((t) => t.where !== "away").length]).toEqual([1, 0]);
  }, 120_000);
});
