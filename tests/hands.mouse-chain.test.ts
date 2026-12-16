// THE LAMP'S CHAIN, BY THE REAL MOUSE (the lead's B8045, B8138). Seed 2, the player's first asking. The hands' port
// says where the handle hangs and the room's own numbers (TablePort.pulls, read only); a press on the handle sends
// the empty hand to pinch it and draw it down once, where the arm of the leaned shoulder reaches it (held E). The
// room reads the hand as it reads a tracked one (src/scenes/room/room.ts): a pinching wrist within its grabM.
//   - leaning, either hand: the room says the chain is held by that hand, one pull is counted, the lamp goes out,
//     the chain is let go, the hand names no hold on any tick, the game's pending move is the same, and with E let
//     go the head is back at the seat; a second press pulls again and the lamp comes on;
//   - from the seat (no lean): the handle is past the arm, the chain is not held and no pull is counted.
// Asserted by ticks and by the room's state; metres are printed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide } from "../src/core/world";
import { dist } from "../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { lampPlaces } from "../src/scenes/room/room";

const hz = config.clock.tickHz;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
const night = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  let x = 0;
  let y = -0.2;
  const move = (nx: number, ny: number, n: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + ((nx - x0) * i) / n;
      y = y0 + ((ny - y0) * i) / n;
      mouse.push(world.tick, { type: "move", x, y });
      engine.step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => {
    mouse.push(world.tick, { type: "key", code: code(what), down });
    engine.step(1);
  };
  const button = (type: "down" | "up") => {
    mouse.push(world.tick, { type });
    engine.step(1);
  };
  const onHandle = (n: number) => {
    const at = mouse.screenOf(lampPlaces(world.room).handle)!;
    move(at[0], at[1], n);
  };
  /** One press on the handle; what the room and the hand said over the ticks after. */
  const press = (side: HandSide) => {
    const pulls = world.room.lamp.pulls;
    const seen = { heldAt: -1, heldBy: null as HandSide | null, pulledAt: -1, letGoAt: -1, nearestM: Infinity, mostPullM: 0, named: [] as string[] };
    button("down");
    for (let i = 1; i <= 240; i++) {
      if (i === 20) mouse.push(world.tick, { type: "up" });
      engine.step(1);
      const l = world.room.lamp;
      seen.nearestM = Math.min(seen.nearestM, dist(world.hands[side].wrist.p, lampPlaces(world.room).handle));
      seen.mostPullM = Math.max(seen.mostPullM, l.chainPull);
      if (seen.heldAt < 0 && l.chainHeldBy !== null) {
        seen.heldAt = i;
        seen.heldBy = l.chainHeldBy;
      }
      if (seen.pulledAt < 0 && l.pulls > pulls) seen.pulledAt = i;
      if (seen.heldAt >= 0 && seen.letGoAt < 0 && l.chainHeldBy === null) seen.letGoAt = i;
      for (const s of ["left", "right"] as const) if (world.hands[s].holds !== null) seen.named.push(String(world.hands[s].holds));
    }
    return seen;
  };
  /** Looks up by one drag on empty space, so that the handle is in the picture. */
  const lookUp = () => {
    move(0.6, 0.5, 6);
    button("down");
    move(0.6, 0.95, 20);
    button("up");
    engine.step(5);
  };
  return { engine, world, mouse, key, onHandle, press, lookUp };
};

describe("the lamp's chain by the real mouse", () => {
  for (const side of ["right", "left"] as const)
    it(`held E and a press on the handle: the ${side} hand pulls the chain once, and again`, () => {
      const { engine, world, key, onHandle, press, lookUp } = night();
      if (side === "left") {
        key("switch", true);
        key("switch", false);
        engine.step(20);
      }
      const pending = JSON.stringify(world.game.pending);
      const seat = [...world.hands.head.p];
      lookUp();
      onHandle(20);
      key("lean", true);
      engine.step(60);
      onHandle(10);
      engine.step(10);
      expect(world.room.lamp.on).toBe(true);
      const first = press(side);
      console.log(`[mouse chain] ${side}: held +${first.heldAt}, pull +${first.pulledAt}, let go +${first.letGoAt}; wrist nearest ${first.nearestM.toFixed(3)} m, most pull ${first.mostPullM.toFixed(3)} m`);
      expect(first.heldBy, "the room says which hand has the chain").toBe(side);
      expect(first.pulledAt, "one pull is counted after the hand has the chain").toBeGreaterThan(first.heldAt);
      expect(first.letGoAt, "the chain is let go after the pull").toBeGreaterThan(first.pulledAt);
      expect(world.room.lamp.pulls).toBe(1);
      expect(world.room.lamp.on, "the lamp is asked out").toBe(false);
      expect(first.named, "the hand names no hold").toEqual([]);
      onHandle(10);
      engine.step(10);
      const second = press(side);
      expect(second.pulledAt, "a second press pulls again").toBeGreaterThan(0);
      expect(world.room.lamp.pulls).toBe(2);
      expect(world.room.lamp.on, "the lamp is asked on again").toBe(true);
      expect(JSON.stringify(world.game.pending), "the game's pending move is the same").toBe(pending);
      key("lean", false);
      engine.step(hz * 2);
      expect(dist(world.hands.head.p, seat as [number, number, number]), "E let go: the head is back at the seat").toBeLessThan(1e-6);
    });

  it("from the seat, no lean: the handle is past the arm, nothing is pulled", () => {
    const { world, onHandle, press, lookUp, engine } = night();
    lookUp();
    onHandle(20);
    engine.step(10);
    const seen = press("right");
    console.log(`[mouse chain] seat: wrist nearest ${seen.nearestM.toFixed(3)} m`);
    expect(seen.heldAt).toBe(-1);
    expect(seen.pulledAt).toBe(-1);
    expect(world.room.lamp.pulls).toBe(0);
    expect(world.room.lamp.on).toBe(true);
  });
});
