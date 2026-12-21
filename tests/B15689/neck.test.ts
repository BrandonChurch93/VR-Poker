import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, type InputSource, type Thing, type Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { stepBought } from "../../src/scenes/table/bought";
import { stepLiquids, tiltOf } from "../../src/scenes/table/glass";
import { TABLE } from "../../src/scenes/table/layout";
import { litresOf, lostByLean, POUR, stepPours } from "../../src/scenes/table/pour";
import { makeThing } from "../../src/scenes/table/things";
import { handsPress } from "../../src/shop/gags";
import { keepStep, newKeepMemory } from "../../src/shop/vincekeeps";
import { readTheList } from "../../src/sound/testing/listread";

const id = "bought.1", clock = clockNumbers();
const volume = (t: Thing) => Number(t.data.fill) * litresOf(t.kind) + Number(t.data.neck ?? 0);
const wet = (t: Thing) => [0, 1, 2, 3].reduce((sum, i) => sum + Number(t.data["wet" + i + "L"] ?? 0), 0);

// Scripted engine route adapted from whiskey-source. Buy, prime the temper
// by a fist press, then hold the actual pour through the take. No world edits.
it("keeps paid whiskey through the whole hold and meters the very first return tick", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const presses: string[] = [], paid: string[] = [];
  let lead: { tick: number; to: Vec3 } | undefined;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const v = hands.at(tick, world);
      v.presses.push(...presses.splice(0));
      if (lead) {
        const k = tick - lead.tick, h = v.hands.left, { p, q } = h.wrist;
        h.wrist = { p: lerp3(p, lead.to, Math.min(1, (k + 1) / 40)),
          q: k < 100 ? q : qMul(q, qAxis(rot(q, [0, 0, -1]), 2 * Math.PI / 3)) };
      }
      return v;
    },
  };
  night.setSource(input);
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      for (const e of w.game.happenings) if (e.kind === "money_spent") paid.push(e.what);
    }
  };
  step(30);
  presses.push("shop.buy:whiskey_bottle");
  for (let i = 0; i < 2400 && !w.shop.bought.length; i++) step();
  step(60);
  expect(w.shop.bought[0]).toMatchObject({ uid: id, item: "whiskey_bottle" });
  expect(paid).toEqual(["whiskey_bottle"]);
  const t = w.things.list.find(x => x.id === id)!;
  presses.push(handsPress({ kind: "fist", man: "Vince" }));
  hands.add([{ do: "take", hand: "left", thing: id }]);
  step(150);
  expect([w.shop.temper.Vince, t.heldBy]).toEqual([2, "left"]);
  const mid = w.men.Vince.headDrawn!.p;
  lead = { tick: w.tick, to: add(mid, scale(norm(sub(w.hands.head.p, mid)), .25)) };
  for (let i = 0; i < 1050 && !w.shop.taken?.includes(id); i++) step();
  const since = w.tick - 1, before = volume(t), behind = t.data.neck, fill = t.data.fill;
  const oldWet = wet(t), pour = t.data.pourTick;
  console.log("whiskey request", { since, before, behind, fill, tilt: tiltOf(t), kept: w.shop.kept, paid });
  expect(w.shop.kept).toMatchObject([{ id, man: "Vince", since, away: false }]);
  expect(t.heldBy).toBe("left");
  expect(behind).toBeGreaterThan(0);
  lead = undefined;
  const back = () => (w.shop as { back?: { id: string }[] }).back?.some(b => b.id === id);
  let mismatch = -1, away = 0, ended = false;
  for (let i = 0; i < 5000 && !back(); i++) {
    const pending = w.game.pending;
    if (i >= 120 && i % 60 === 0 && pending?.actor === "You")
      presses.push(pending.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' :
        pending.what === "draw" ? 'move:{"do":"knock"}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
    step();
    if (i === 0) expect(w.shop.kept).toMatchObject([{ id, man: "Vince", since, away: true }]);
    if (w.game.happenings.some(e => e.kind === "hand_ended")) ended = true;
    if (t.where === "away") away++;
    if (mismatch < 0 && (t.where !== "away" || t.data.neck !== behind || t.data.fill !== fill ||
        wet(t) !== oldWet || t.data.pourTick !== pour || w.things.happened.some(e => e.id === id && e.what === "spill")))
      mismatch = w.tick - 1;
  }
  expect([ended, back(), away >= 120]).toEqual([true, true, true]);
  const atReturn = w.tick, hidden = volume(t);
  step();
  const flow = before - volume(t);
  // The four drawing slots can be recycled. After this long gap, each
  // destination's current episode measures just the first tick.
  const landed = t.data.wetTick === atReturn ? Number(t.data.wetL) : 0;
  const caught = t.data.pourInTick === atReturn ? Number(t.data.pourL) : 0;
  console.log("whiskey return", { atReturn, away, hidden, mismatch, after: volume(t), flow, landed, caught });
  expect([mismatch, hidden]).toEqual([-1, before]);
  expect(t.where).not.toBe("away");
  expect(t.data.pourTick).toBe(atReturn);
  expect(flow).toBeGreaterThan(0);
  expect(flow).toBeLessThanOrEqual(POUR.flowLps[t.kind]! / clock.tickHz + 1e-10);
  expect(landed + caught).toBeCloseTo(flow, 10);
}, 45_000);

// Component fixtures, not engine purchases: real keepStep, table take and
// return, and a small partly drunk beer/whiskey with all liquid in transit.
function fixture(item = "beer") {
  const w = emptyWorld(config, 1987), mem = newKeepMemory();
  const kind = item === "beer" ? "beer_bottle" : item;
  w.shop.bought.push({ uid: id, item, tick: 5 });
  const t = makeThing(w.things, kind, [0, 1, .2], { id, owner: "You", where: "hand",
    q: qAxis([1, 0, 0], 1.595), data: { bought: id, item, fill: .1 / litresOf(kind), sealed: false } });
  t.heldBy = "left";
  const run = (tick: number) => {
    stepLiquids(w.things, lostByLean);
    stepPours(w.things, tick, clock.tickHz, w);
  };
  const keep = (tick: number, done = false) => {
    const k = keepStep(w, tick, mem, tick === 10 ? [id] : [], done, TABLE.feltY, TABLE.feltRadius);
    Object.assign(w.shop, { taken: [...k.taken], kept: structuredClone(mem.kept), back: k.back });
  };
  run(10);
  keep(10);
  stepBought(w, 11, clock);
  expect(t.where).toBe("away");
  return { w, t, keep, run };
}

it.each(["beer", "whiskey_bottle"])("preserves %s on request, acknowledgment and delayed return without double counting", item => {
  const { w, t, keep, run } = fixture(item);
  const initial = volume(t), spilled = wet(t);
  expect(initial + spilled).toBeCloseTo(.1, 12);
  expect(t.data.fill).toBe(0);
  expect(initial).toBeGreaterThan(.09);
  for (let tick = 11; tick <= 30; tick++) {
    run(tick);
    expect([volume(t), wet(t), t.data.pourTick]).toEqual([initial, spilled, 10]);
    keep(tick, tick === 30);
  }
  stepBought(w, 31, clock);
  run(31);
  expect(t.where).toBe("air");
  expect(t.data.pourTick).toBe(31);
  expect(volume(t)).toBeLessThan(initial);
  expect(volume(t) + wet(t)).toBeCloseTo(.1, 12);
  t.q = [0, 0, 0, 1];
  run(32);
  expect(t.data.neck).toBe(0);
  expect(volume(t) + wet(t)).toBeCloseTo(.1, 12);
});

const guards: Record<string, (r: ReturnType<typeof fixture>) => void> = {
  "ordinary hidden": ({ w }) => { delete w.shop.kept; },
  "no request": ({ w }) => { delete w.shop.taken; },
  "other order": ({ w }) => { w.shop.kept![0].id = "bought.2"; },
  "ambiguous": ({ w }) => { w.shop.kept!.push({ ...w.shop.kept![0] }); },
  "stale request": ({ w }) => { w.shop.kept![0].since = 9; },
  "wrong purchase": ({ w }) => { w.shop.bought[0].item = "ball"; },
  "unpaid": ({ w }) => { w.shop.bought.length = 0; },
  "invalid time": ({ w }) => { w.shop.kept![0].since = NaN; },
  "invalid position": ({ t }) => { t.p[0] = NaN; },
  "exceeds capacity": ({ t }) => { t.data.neck = 2; },
  "broken": ({ t }) => { t.data.broken = true; },
  "sealed": ({ t }) => { t.data.sealed = true; },
  "empty": ({ t }) => { t.data.neck = 0; },
};
it.each(Object.keys(guards))("does not reserve hidden liquid: %s", reason => {
  const row = fixture();
  guards[reason](row);
  row.run(11);
  expect(row.t.data.neck).toBe(0);
});
