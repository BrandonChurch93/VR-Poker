import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { type InputSource, type Thing, type Vec3 } from "../../src/core/world";
import { add, lerp3, norm, qAxis, qMul, rot, scale, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { litresOf, POUR } from "../../src/scenes/table/pour";
import { kindOf, qTurn } from "../../src/scenes/table/kinds";
import { release } from "../../src/scenes/table/queries";
import { halfOf, SIM, supportOf, tipped } from "../../src/scenes/table/things";
import { handsPress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";

const id = "bought.1", clock = clockNumbers();
const volume = (t: Thing) => Number(t.data.fill) * litresOf(t.kind) + Number(t.data.neck ?? 0);
const wet = (t: Thing) => [0, 1, 2, 3].reduce((sum, i) => sum + Number(t.data["wet" + i + "L"] ?? 0), 0);
const up = (t: Thing) => qTurn(t.q, [0, 1, 0]);
const speed = (t: Thing) => Math.hypot(t.v[0], t.v[2]);
const pose = (t: Thing) => ({ up: up(t), tip: tipped(t), half: halfOf(t), p: [...t.p],
  v: [...t.v], where: t.where, held: t.heldBy, asleep: t.asleep, volume: volume(t) });

// The input route is from B15689. Both branch samples below are copies of
// real states; the running night gets only paid input and ordinary play.
it("Vince releases the paid whiskey on the side it left the hand on, without driving it through play", async () => {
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
  expect(w.shop.kept).toMatchObject([{ id, man: "Vince", since, away: false }]);
  expect(t.heldBy).toBe("left");
  expect(behind).toBeGreaterThan(0);
  const held = structuredClone(w.things);
  const ordinary = held.list.find(x => x.id === id)!;
  const heldPose = pose(ordinary);
  expect(heldPose.up[1]).toBeLessThan(.5);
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
  expect([mismatch, hidden]).toEqual([-1, before]);
  // Inspect the boundary before solver contact, not a sampled frame label.
  const copy = { ...w, things: structuredClone(w.things), shop: structuredClone(w.shop) };
  stepBought(copy, atReturn, clock);
  const bought = copy.things.list.find(x => x.id === id)!;
  release(held, id, [...bought.v], [0, 0, 0]);
  const radius = kindOf(t.kind).size[0] / 2;
  const errors = new Set<string>();
  const check = (ok: boolean, why: string) => { if (!ok) errors.add(why); };
  check(t.kind === "whiskey_bottle" && Math.abs(radius - .046) < 1e-9, "physical whiskey");
  check(ordinary.heldBy === null && tipped(ordinary) && up(ordinary)[1] < .5, "ordinary side release");
  check(bought.heldBy === null && bought.owner === "You" && !bought.data.broken &&
    volume(bought) === before && speed(bought) > 0 && bought.v[1] === 0, "intact level return");
  check(up(bought).every((x,i) => Math.abs(x - up(ordinary)[i]!) < 1e-8), "same true up");
  check(tipped(bought) === tipped(ordinary) && tipped(bought) === (up(bought)[1] < .5), "release side flag");
  check(halfOf(bought) === halfOf(ordinary) && halfOf(bought) === radius, "release half-height");
  const expectedSpeed = Math.max(0, speed(bought) - .08 * SIM.gravity / clock.tickHz);
  let first, settled, firstClear, last;
  let quiet = 0, moving = 0, dripping = 0, peakError = 0, peakLoss = 0;
  let prev = before, out = 0, maxR = 0;
  const impacts: unknown[] = [];
  const poker = new Set(["card", "stack", "bill", "roll"]);
  const displaced = new Set<string>();
  for (let i = 0; i < 240 && quiet < 12; i++) {
    const tick = w.tick;
    const near = w.things.list.filter(g => poker.has(g.kind) && g.where === "table" && g.asleep &&
      !g.data.path && Math.hypot(g.p[0] - t.p[0], g.p[2] - t.p[2]) < .2)
      .map(g => ({ g, p: [...g.p] }));
    step();
    for (const { g, p } of near) if (!g.heldBy && !g.data.path && g.where === "table" &&
      Math.hypot(g.p[0] - p[0]!, g.p[2] - p[2]!) > 1e-6 &&
      Math.hypot(t.p[0] - p[0]!, t.p[2] - p[2]!) < .13) displaced.add(g.id);
    for (const e of w.things.happened)
      if ((e.id === id || e.on === id) && ["hit","struck","tipped","left_table","broke"].includes(e.what))
        impacts.push({ tick, ...e });
    maxR = Math.max(maxR, Math.hypot(t.p[0], t.p[2]));
    check(t.where === "table" && t.data.on === "felt" && !t.data.broken && t.heldBy === null &&
      t.owner === "You" && t.data.sipTick !== tick, "safe return over felt");
    const support = supportOf(w.things.list, t);
    const clear = Math.abs(support - TABLE.feltY) < 1e-7;
    const height = t.p[1] - support;
    const frame = { tick, ...pose(t), support, height, speed: speed(t) };
    last = frame;
    if (i === 0) {
      first = frame;
      check(Math.abs(speed(t) - expectedSpeed) < 1e-7, "side drag");
    }
    if (clear && t.where === "table") {
      firstClear ??= frame;
      check(Math.abs(height - radius) < 1e-7, "clear support thickness");
    }
    check(tipped(t) && up(t)[1] < .5, "side retained");
    if (!t.asleep) moving++;
    else {
      settled ??= frame;
      check(clear && Math.abs(height - radius) < 1e-7 && Math.abs(up(t)[1]) < 1e-7, "settled thickness and pose");
    }
    quiet = t.asleep ? quiet + 1 : 0;
    // wetL is the continuous episode, not the four recycled drawing spots.
    // This clear lane must spill on the felt, never into a poker neighbour.
    const loss = prev - volume(t);
    if (t.data.wetTick === tick) out = Number(t.data.wetL);
    if (loss > 0) dripping++;
    check(loss > 0 && loss <= POUR.flowLps[t.kind]! / clock.tickHz + 1e-10 &&
      t.data.pourTick === tick && t.data.wetTick === tick && t.data.wetOn === "felt" &&
      t.data.pourInTick !== tick, "metered continued spill");
    peakError = Math.max(peakError, Math.abs(volume(t) + out - before));
    peakLoss = Math.max(peakLoss, loss);
    prev = volume(t);
  }
  check(!!firstClear && !!settled && quiet === 12 && moving > 0 && dripping > 1, "settles on clear table");
  check(peakError < 1e-10 && out > 0, "mass conserved through rest");
  check(maxR + radius <= TABLE.feltRadius && impacts.length === 0 && !displaced.size, "no skid or collateral");
  check(paid.length === 1 && !w.shop.kept?.some(k => k.id === id), "no second debit or hold");
  console.log("B15731", JSON.stringify({ paid, since, away, atReturn, heldPose, ordinary: pose(ordinary),
    bought: pose(bought), expectedSpeed, first, firstClear, settled, last, quiet, moving, dripping,
    peakError, peakLoss, out, maxR, impacts, displaced: [...displaced], errors: [...errors] }));
  expect([...errors]).toEqual([]);
}, 40_000);
