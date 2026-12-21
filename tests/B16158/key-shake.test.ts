import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type Vec3 } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { makeThing } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { ctxOf } from "../../src/sound/testing/night";
import { KEYS_HAND, stepTaken } from "../../src/sound/things";

beforeAll(async () => { await readTheList(); });

// Same scripted pickup as hands.keys-grip. Only move the input wrist; the hand and table
// systems decide the ring's grip, speed and position, including through each reversal.
function shake(mode: "live" | "capture", side: HandSide) {
  const n = startNight({ preset: "night.later", seed: 1987, mode, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random);
  let aim: Vec3 | undefined;
  n.setSource({ name: "scripted", at(tick, world) {
    const input = hands.at(tick, world);
    if (aim) input.hands[side].wrist = { ...input.hands[side].wrist, p: [...aim] };
    return input;
  } });
  engine.step(150);
  const ring = w.things.list.find(t => t.id === "keys")!;
  const heard = () => w.sound.events.filter(e => e.action === "play" && e.id.startsWith("keys."));
  hands.add([{ do: "take", hand: side, thing: ring.id }, { do: "rest", hand: side }]);
  let pickup = -1;
  for (let i = 0; i < 300; i++) {
    const tick = w.tick;
    engine.step();
    if (pickup < 0 && ring.heldBy === side) pickup = tick;
  }
  expect(pickup).toBeGreaterThan(0);
  expect(heard().map(e => [e.tick, e.id])).toEqual([[pickup, "keys.handle"]]);
  const x = side === "left" ? -0.16 : 0.16;
  const poses = new Map<number, Vec3>();
  let peak = 0, reversals = 0, previous = 0;
  const move = (to: Vec3, count: number) => {
    const p = aim ?? w.hands[side].wrist.p;
    for (let i = 1; i <= count; i++) {
      aim = p.map((a, j) => a + (to[j] - a) * i / count) as Vec3;
      const tick = w.tick, last = ring.p[0];
      engine.step();
      const dx = (ring.p[0] - last) * config.clock.tickHz;
      peak = Math.max(peak, Math.abs(dx));
      if (Math.abs(dx) >= 0.9) {
        if (dx * previous < 0) reversals++;
        previous = dx;
      }
      if (ring.heldBy !== side || ring.where !== "hand" || w.hands[side].holds !== ring.id ||
          !w.hands[side].tracked || w.hands.moves.length) throw Error("grip or move changed at " + tick);
      poses.set(tick, [...ring.p]);
    }
  };
  move([x, 1.04, 0.53], 60);
  move([x + 0.12, 1.04, 0.53], 48);
  move([x, 1.04, 0.53], 48);
  expect(heard()).toHaveLength(1);
  const start = w.tick;
  for (let i = 0; i < 10; i++) move([x + (i % 2 ? 0 : 0.12), 1.04, 0.53], 6);
  const end = w.tick;
  move([x, 1.04, 0.53], 108);
  const rows = heard();
  console.log(JSON.stringify({ mode, side, pickup, start, end, peak, reversals, rows, grip: w.hands[side].grip }));
  expect(reversals).toBeGreaterThanOrEqual(6);
  expect(rows).toHaveLength(2);
  const cue = rows[1];
  expect(cue.tick).toBeGreaterThanOrEqual(start + 12);
  expect(cue.tick).toBeLessThan(end);
  expect(cue).toMatchObject({ id: KEYS_HAND.id, source: null, at: poses.get(cue.tick) });
  return rows;
}

it("B16158: one jingle for a deliberate shake, identical in live and capture", () => {
  const live = shake("live", "left");
  expect(shake("capture", "left")).toEqual(live);
  shake("live", "right");
}, 60_000);

it.each(["cooldown", "single", "tiny", "pause", "loss", "transfer", "pot", "auto", "exit", "reset", "recovery"])(
  "B16158: no shake from %s", reason => {
    const w = emptyWorld(config, 1987, "live"), ctx = ctxOf(1987);
    const ring = makeThing(w.things, "keys", [0, 1, 0.5], { id: "keys", owner: "You", where: "hand" });
    const grip = (side: HandSide) => {
      ring.heldBy = side;
      Object.assign(w.hands[side], { tracked: true, holds: ring.id, grip: "fist", gripBlend: 1 });
    };
    grip("left");
    const step = (dx = 0) => {
      ring.p[0] += dx;
      stepTaken(w, ctx);
      w.tick++;
    };
    const stroke = (d: number) => { for (let i = 0; i < 6; i++) step(d / 50); };
    step();
    expect(w.sound.events.map(e => e.id)).toEqual([KEYS_HAND.id]);
    if (reason !== "cooldown") for (let i = 0; i < 100; i++) step();
    if (reason === "tiny") {
      for (let i = 0; i < 24; i++) step(i % 2 ? 0.003 : -0.003);
    } else {
      stroke(1); stroke(-1);
      if (reason !== "single") {
        stroke(1);
        if (reason === "pause") for (let i = 0; i < 60; i++) step();
        if (reason === "loss") w.hands.left.tracked = false;
        if (reason === "transfer") { w.hands.left.holds = null; grip("right"); }
        if (reason === "pot") ring.data.spot = "pot";
        if (reason === "auto") w.hands.autoplay = true;
        if (reason === "exit") w.game.over = true;
        if (reason === "reset") { w.sound = { events: [] }; w.tick = 0; }
        if (reason === "recovery") w.hands.more.left.recoveryStep = true;
        stroke(-1);
      }
    }
    expect(w.sound.events.filter(e => e.tick > 0)).toEqual([]);
  });
