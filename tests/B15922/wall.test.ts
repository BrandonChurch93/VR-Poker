import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { letFly } from "../../src/scenes/table/things";
import { SOUND } from "../../src/sound/book";
import { rankedOf } from "../../src/sound/log";
import { readTheList } from "../../src/sound/testing/listread";

// Neither a use press for a bounce nor a pair of simultaneous impacts. Two
// independent live nights, the same purchases and flight, only the mover differs.
function observe(mover: 0 | 1) {
  const night = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world, shop = night.set.shop.engine();
  let buy = false;
  const prices: { tick: number; what: string; dollars: number }[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    input.head.p[2] -= .26;
    input.head.q = [Math.sin(-.5), 0, 0, Math.cos(-.5)];
    if (buy) input.presses.push("shop.buy:ball");
    buy = false;
    return input;
  } });
  const step = () => {
    night.engine.step(1);
    for (const event of w.game.happenings) if (event.kind === "money_spent") {
      prices.push({ tick: w.tick, what: event.what, dollars: event.dollars });
    }
  };
  const wait = (stage: string, predicate: () => boolean) => {
    for (let n = 0; n < 8000 && !predicate() && !w.game.over; n++) step();
    if (!predicate()) throw Error(JSON.stringify({ stage, tick: w.tick, prices, bought: w.shop.bought }));
  };
  wait("ante", () => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const delivers: number[] = [];
  for (const count of [1, 2]) {
    buy = true;
    step();
    wait("delivery " + count, () => w.shop.bought.length === count);
    delivers.push(w.tick);
  }
  const balls = () => w.things.list.filter(t => t.kind === "ball" && t.where !== "away");
  wait("both settled", () => balls().length === 2 && balls().every(t => t.asleep && !t.data.path));
  const order = w.shop.bought.map(b => b.uid);
  expect(prices.map(e => [e.what,e.dollars])).toEqual([["ball",10],["ball",10]]);
  expect(balls().map(t => t.id)).toEqual(order);
  expect(balls().map(t => t.data.bought)).toEqual(order);
  const active = balls()[mover]!, idle = balls()[1-mover]!;
  const delivered = balls().map(t => ({ id: t.id, where: t.where, at: [...t.p] }));
  const firstTick = w.tick;
  const hooksFrom = shop.sounds.length, eventsFrom = w.sound.events.length;

  // Deliberate launch conditions on the real delivered body; no input gesture
  // claim. Do not set the velocity or place again after release.
  active.p = [.14, 1.25, .79];
  letFly(active, [0,.25,4.5]);
  const launch = { tick: firstTick, p: [...active.p], v: [...active.v] };
  for (let i = 0; i < 25; i++) {
    const tick = w.tick;
    step();
    const hits = w.things.happened.filter(e => e.what === "hit" && e.on === "wall" && order.includes(e.id));
    if (!hits.length) continue;
    const hooks = shop.sounds.slice(hooksFrom).filter(s => s.id === "ball.wall");
    const events = w.sound.events.slice(eventsFrom).filter(e => e.id === "ball.wall");
    const report = { mover, prices, delivers, delivered, launch, tick, hits: structuredClone(hits),
      body: active.id, bodyAtSync: [...active.p], idle: idle.id, idleAtSync: [...idle.p],
      hooks: structuredClone(hooks), events: structuredClone(events),
      group: SOUND.get("ball.wall")?.group, rank: rankedOf("ball.wall") };
    console.log("WALL " + JSON.stringify(report));
    expect(hits.map(e => e.id)).toEqual([active.id]);
    expect(hits[0]!.speed).toBeGreaterThanOrEqual(.3);
    expect(idle.p).toEqual(delivered[1-mover]!.at);
    expect(hooks).toHaveLength(1);
    expect(hooks[0]?.source).toBe("ball");
    expect(events).toHaveLength(1);
    const e = events[0]!;
    expect(e).toMatchObject({ tick, action: "play", source: "ball", key: null, loop: false });
    expect(report.group).toBe("shop");
    expect(report.rank).toContain(e.take);
    expect(e.gain).toBeGreaterThan(0);
    expect(e.gain).toBeLessThanOrEqual(1);
    step();
    expect(active.p).not.toEqual(report.bodyAtSync);
    expect(e.at).toEqual(report.events[0]!.at);
    expect(w.sound.events.slice(eventsFrom).filter(row => row.id === e.id)).toHaveLength(1);
    return report;
  }
  throw Error(JSON.stringify({ prices, delivered, launch, end: active.p, tick: w.tick }));
}

it("places the later purchased ball's solitary wall impact on its own body, not an idle older ball", async () => {
  console.log((await readTheList()).said);
  const later = observe(1), control = observe(0);
  const [a, b] = [later.events[0]!, control.events[0]!];
  expect([a.tick,a.take,a.gain,a.rate]).toEqual([b.tick,b.take,b.gain,b.rate]);
  expect(b.at).toEqual(control.bodyAtSync);
  expect(a.at).toEqual(later.bodyAtSync);
  expect(a.at).not.toEqual(later.idleAtSync);
});
