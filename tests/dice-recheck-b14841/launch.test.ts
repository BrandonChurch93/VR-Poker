// Only inputs change. No invented contacts, release stamps, grip history or world writes.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { throwsHeard } from "../../src/shop/hears";

type Route = "room" | "abort" | "airborne";
function run(route: Route) {
  const paid = route === "airborne";
  // Keep the paid offset and source timing of B14830; interrupt only AFTER release.
  // For the two room routes issue the same right-hand toss with no purchase.
  const n = startNight({ preset: "night.later", seed: 1987,
    ...(paid ? {} : { mode: "live" as const, byHands: true, autoplay: false }) });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const keys = pokerKeys(), choices: Record<string, string> = { ante: "a", turn: "ab", draw: "d", show: "s" };
  const side = paid ? "left" : "right";
  let count = 0, edge = -1, asked = -1, play = false;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      if (paid && ++count === 31) input.presses.push("shop.buy:dice");
      const hand = input.hands[side];
      if (edge < 0 && world.hands[side].holds !== null && hand.holds === null) edge = tick;
      if (edge >= 0 && ((route === "abort" && tick === edge) ||
          (paid && tick > edge && tick <= edge + 15))) hand.tracked = false;
      const { view, pending, stepNumber } = world.game;
      if (play && pending?.actor === "You" && view && asked !== stepNumber &&
          (view.handNumber === 1 || pending.what === "ante")) {
        const key = [...(choices[pending.what] ?? "")].map(k => keys.press(world, k)).find(Boolean);
        if (key) { input.presses.push(key); asked = stepNumber; }
      }
      return input;
    },
  };
  n.setSource(source);
  const pair = () => w.things.list.filter(t => t.kind === "die" &&
    (paid ? t.id.startsWith("bought") : t.data.pair === "dice"));
  if (paid) {
    for (let i = 0; i < 2400 && !pair()[0]?.asleep; i++) engine.step(1);
    engine.step(120);
  } else engine.step(30);
  const dice = pair();
  expect(dice).toHaveLength(2);
  const first = dice[0]!, mate = dice[1]!;
  if (!paid) expect(dice.map(t => t.id).sort()).toEqual(["dice.0", "dice.1"]);
  const eyes = tablePort.layout(w).menEyes.Donnie;
  hands.add([{ do: "take", hand: side, thing: first.id },
    { do: "toss", hand: side, toward: [eyes[0], eyes[2] + (paid ? .260 : 0)] },
    { do: "rest", hand: side }]);
  let held = 0, release = -1, ended = -1, next = -1, lost = 0;
  const hits: { tick: number; id: string; tracked: boolean }[] = [];
  const read: [number, string, number][] = [];
  const history = new Set<string>(), flights = new Map<string, number>();
  const stamps: unknown[] = [];
  for (let i = 0; i < (route === "room" ? 20000 : 900); i++) {
    const tick = w.tick;
    engine.step(1);
    const h = w.hands[side], m = w.hands.more[side];
    if (h.holds === first.id && mate.data.with === first.id && dice.every(d => d.heldBy === side)) held++;
    if (edge >= 0 && !h.tracked) lost++;
    if (m.letGoAt === tick && m.lastHeld === first.id) {
      expect(release).toBe(-1);
      release = tick;
      expect(h.tracked).toBe(route !== "abort");
      expect(dice.every(d => d.heldBy === null)).toBe(true);
      stamps.push(...dice.map(d => [d.id, d.data.throwTick, d.data.thrown]));
    }
    if (route === "abort" && dice.some(d => d.data.thrown || typeof d.data.throwTick === "number"))
      throw Error("tracking-loss drop became a throw at " + tick);
    for (const row of w.things.happened) {
      if (row.what === "hit" && row.on === "Donnie" && dice.some(d => d.id === row.id))
        hits.push({ tick, id: row.id, tracked: h.tracked });
    }
    // Supply a map like the shop does: never take the no-map compatibility path.
    for (const a of throwsHeard(w, tick, config.clock.tickHz, history, flights))
      if (dice.some(d => d.id === a.thing)) read.push([tick, a.thing, a.letGoAt]);
    if (route !== "room") continue;
    if (i === 899) play = true;
    for (const e of w.game.happenings) if (e.kind === "hand_ended" && ended < 0) ended = tick;
    if (w.game.view?.handNumber === 2 && w.game.view.stage === "before_draw" &&
        w.game.pending?.actor === "You" && w.game.pending.what === "turn") {
      next = tick;
      break;
    }
  }
  const heard = shop.heardByHands().filter(h => h.by === "throw" && h.what === "dice.throw_at_man");
  const events = shop.dispatchedEvents().filter(e => e.event.startsWith("hands.throw."));
  const rest = dice.map(d => d.data.restTick);
  console.log("B14841", JSON.stringify({ route, side, held, edge, release, lost, stamps, hits, read, heard, events, rest, ended, next }));
  expect(held).toBeGreaterThan(0);
  expect(release).toBeGreaterThan(0);
  expect(release).toBe(edge);
  expect(lost).toBe(paid ? 15 : route === "abort" ? 1 : 0);
  if (route === "abort") {
    expect([read, heard, events]).toEqual([[], [], []]);
    return;
  }
  expect(stamps).toEqual(dice.map(d => [d.id, release, true]));
  for (const t of rest) expect(t).toBeGreaterThan(release);
  expect(hits.length).toBeGreaterThan(0);
  const strike = hits[0]!;
  expect(read).toEqual([[strike.tick, strike.id, release]]);
  expect(heard.map(h => h.tick)).toEqual([strike.tick]);
  expect(events.map(e => [e.raisedTick, e.event])).toEqual([[strike.tick, "hands.throw.donnie"]]);
  if (paid) {
    expect(hits.map(h => [h.id, h.tracked])).toEqual([[mate.id, false]]);
    expect(strike.tick).toBeGreaterThan(release);
  } else {
    expect(ended).toBeGreaterThan(strike.tick);
    expect(next).toBeGreaterThan(ended);
  }
}

it("right, room dice: a real hit is heard once through the next hand's first turn", () => run("room"), 120000);
it("right, same room swing: tracking loss on the release sample aborts both dice", () => run("abort"), 60000);
it("left, paid: tracking loss AFTER launch does not cancel a companion-only impact", () => run("airborne"), 60000);
