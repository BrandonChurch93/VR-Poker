// The 1024x576 guest visit, night.first/5, original 60 Hz input ticks. The
// moves in this fixture are canvas coordinates, NOT new projections onto
// the things the player meant to take. Preserve the glides between presses.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Pose, Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { copyPose, dist, qAngle, qNorm, rot, sub } from "../src/hands/math";
import { depthInHeld } from "../src/hands/grips";
import { shownCurls } from "../src/hands/skeleton";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import actions from "./fixtures/gather-mouse.json";

beforeAll(async () => { await readTheList(); });

it("takes the second ten beside the glass without moving it before the lift or buying extra time", () => {
  const n = startNight({ preset: "night.first", seed: 5, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, v = gameViews["room.v1"], aspect = 1024 / 576;
  const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  let i = 0, heldAt = 0, firstReset = 0, firstBusy = 0, firstNudge = 0, firstBump = 0;
  const events: GameEvent[] = [], knocks: number[] = [], pushes: [number, number, string[]][] = [];
  const target = "stack.You.8";
  const first = "stack.You.11";
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const across = () => tablePort.pastTheLine(w).money.map(m => m.id).sort();
  const reading = () => w.hands.reading.find(r => r.input.do === "push_stacks");
  const since = 11478, deadline = since + Math.round(config.game.commitSeconds * config.clock.tickHz);
  let lay: Vec3 | undefined;
  let atRest: Pose | undefined, pickup: Pose | undefined;
  let still = 0, firstMotion = 0, mostSlip = 0, mostTurn = 0, deep = 0;
  const standing: { id: string; p: Vec3; fill: unknown }[] = [];
  while (w.tick < 15895) {
    const tick = w.tick;
    while (i < actions.length && actions[i][0] === tick) {
      const [, type, x, y] = actions[i++];
      if (type === "keydown" || type === "keyup") {
        mouse.push(tick, { type: "key", code: String(x), down: type === "keydown" });
      } else {
        // The page updates the pointer before the button changes.
        mouse.push(tick, { type: "move", x: Number(x) / 512 - 1, y: 1 - Number(y) / 288 });
        if (type === "pointerdown") mouse.push(tick, { type: "down" });
        else if (type === "pointerup") mouse.push(tick, { type: "up" });
        else if (type !== "pointermove") throw Error("unknown fixture action: " + type);
      }
    }
    // The game can move the money to the pot in the step that commits it.
    const due = tick === 12120 || tick === 12992;
    const before = due ? across() : [];
    n.engine.step(1);
    events.push(...w.game.happenings);
    for (const m of w.hands.moves) {
      if (m.do === "push_stacks" && tick >= 10698) pushes.push([tick, m.stacks, before]);
      if (m.do === "knock") knocks.push(tick);
    }
    if (w.tick === since + 1) {
      expect(deadline).toBe(11550);
      expect(reading()).toMatchObject({ sinceTick: since, commitTick: deadline, input: { stacks: 1 } });
      expect(across()).toEqual([first]);
      lay = [...thing(target).p];
      atRest = copyPose(thing(target));
      for (const t of w.things.list) if (t.id === "glass.You" || t.kind === "whiskey_bottle") {
        standing.push({ id: t.id, p: [...t.p], fill: t.data.fill });
      }
      expect(standing).toHaveLength(2);
    }
    if (!lay || w.tick > 12993) continue;
    for (const d of standing) {
      const t = thing(d.id);
      if (t.where !== "table" || t.data.fill !== d.fill || dist(t.p, d.p) > 1e-6 || rot(t.q, [0, 1, 0])[1] < 0.99999) {
        firstBump ||= w.tick;
      }
    }
    const hand = w.hands.right, more = w.hands.more.right;
    if (hand.holds === target && atRest) {
      pickup ??= copyPose(more.real);
      // Source quaternions are rounded. A dot product without normalization
      // can report motion even for two copies of the same input.
      if (!firstMotion && (dist(more.real.p, pickup.p) > 1e-6 || qAngle(qNorm(more.real.q), qNorm(pickup.q)) > 1e-5)) firstMotion = w.tick;
      if (!firstMotion) {
        still++;
        mostSlip = Math.max(mostSlip, dist(thing(target).p, atRest.p));
        mostTurn = Math.max(mostTurn, qAngle(qNorm(thing(target).q), qNorm(atRest.q)));
      }
      deep = Math.max(deep, depthInHeld("right", shownCurls(hand.pinch, hand.curl), more.thingInHand!, tablePort.shape(w, target)!, false, more.around ?? 0));
    }
    if (heldAt || w.tick > deadline) continue;
    if (w.hands.right.holds === target) {
      heldAt = w.tick;
      expect(reading()?.sinceTick).toBe(tick);
      continue;
    }
    if (tablePort.playerThingsBusy(w, "money")) firstBusy ||= w.tick;
    if (dist(thing(target).p, lay) > 1e-6) firstNudge ||= w.tick;
    const r = reading();
    if (r?.sinceTick !== since || r.commitTick !== deadline || across().join(",") !== first) firstReset ||= w.tick;
  }
  expect(i).toBe(633);
  // These are independent: a correct payout must not hide a contact, a
  // premature restart of the clock, or an unintended check along the way.
  expect.soft(firstBusy, "busy money before the grip (world tick)").toBe(0);
  expect.soft(firstNudge, "stack moved before the grip (world tick)").toBe(0);
  expect.soft(firstReset, "pending wager changed before the grip (world tick)").toBe(0);
  expect.soft(firstBump, "glass or bottle disturbed (world tick)").toBe(0);
  expect(still).toBeGreaterThanOrEqual(Math.round(config.hands.checks.blendInSeconds * config.clock.tickHz));
  expect(firstMotion).toBe(heldAt + still);
  expect.soft(mostSlip * 1000, "cash slid under a stationary wrist (mm)").toBeLessThan(0.01);
  expect.soft(mostTurn, "cash turned under a stationary wrist (rad)").toBeLessThan(0.0001);
  expect.soft(deep * 1000, "skin inside the ten (mm)").toBeLessThanOrEqual(config.hands.checks.skinDeepMm);
  expect(heldAt).toBeGreaterThan(11513);
  // World counter is raw tick + 1. At 11550 the existing one-ten read
  // has not committed yet; after this it cannot be rescued by a pickup.
  expect(heldAt).toBeLessThanOrEqual(deadline);
  expect.soft(knocks, "only the deliberate Space press at the draw (raw tick)").toEqual([9277]);
  expect(pushes).toEqual([
    [12120, 4, ["stack.You.10", first, target, "stack.You.9"]],
    [12992, 2, ["stack.You.6", "stack.You.7"]],
  ]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(events.flatMap(e => e.kind === "move" && e.seat === "You" && e.round === "after_draw"
    ? [[e.tick, e.move, e.dollars]] : [])).toEqual([[12120, "raise", 40], [12992, "call", 20]]);
  expect(events.filter(e => e.kind === "pot_ended")).toMatchObject([{ endedBy: "showdown", winners: ["Donnie"], potDollars: 280 }]);
  const end = events.find(e => e.kind === "hand_ended")!;
  expect(end.dollarsAfter).toEqual({ You: 110, Donnie: 390, Vince: 190, Sal: 110 });
  expect(Object.values(end.dollarsAfter).reduce((a, b) => a + b, 0)).toBe(800);
  expect(events.some(e => e.kind === "ante_called" && e.hand === 2)).toBe(true);
}, 300_000);
