import { expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Quat, type Thing, type Vec3 } from "../src/core/world";
import { add, cross, dot, lerp3, norm, qAxis, qMul, qNorm, qSlerp, rot, sub } from "../src/hands/math";
import { jointsOf } from "../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { makeRoomEffects } from "../src/scenes/room/effects";
import { secondsToTicks } from "../src/shop/catalog";
import { newWorkMemory } from "../src/shop/hears";
import { firstProp, stepPropFrost } from "../src/shop/propfrost";
import { nozzleOf } from "../src/shop/stream";
import { readTheList } from "../src/sound/testing/listread";
import { SERVED_BY_TICKS } from "./shop.collection-helper";

const prop = (kind: string, p: Vec3, id = kind): Thing => ({
  id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false,
  where: "air", heldBy: null, owner: "You", data: {},
});
const hornAt = (p: Vec3) => {
  const t = prop("extinguisher", [0, 0, 0]);
  t.p = sub(p, nozzleOf(t)!.from);
  return t;
};

it("only the first exposed physical surface; no lateral, backward, shielded or pre-delivery hits", () => {
  const w = emptyWorld(config, 1), horn = hornAt([0, 1, 0]);
  const hit = (...list: Thing[]) => {
    w.things.list = [horn, ...list];
    return firstProp(w, horn)?.id ?? null;
  };
  const die = prop("die", [0, 1, .4]);
  const front = prop("glass", [0, 1, .2]);
  expect(hit(die, front)).toBe("glass");
  expect(hit(front, die)).toBe("glass");
  expect(hit(prop("die", [.04, 1, .4]))).toBe("die");
  for (const at of [[.12, 1, .4], [0, 1, -.4], [0, 1, 2.1]] as Vec3[]) expect(hit(prop("die", at))).toBeNull();
  for (const kind of ["stack", "roll", "bill", "quarter", "card", "house_card", "ranking_card", "bottle_rocket"])
    expect(hit(die, prop(kind, [0, 1, .2])), kind).toBeNull();
  expect(hit(die, { ...front, heldBy: "left", where: "hand" })).toBeNull();
  expect(hit(die, { ...front, owner: "Sal" })).toBeNull();
  expect(hit(die, { ...front, where: "away" })).toBe("die");
  expect(hit(die, { ...front, data: { path: true } })).toBeNull();
  expect(hit(prop("camera", [0, 1, .2]))).toBeNull();
  const ball = prop("ball", [0, 1, .2], "bought.1");
  ball.data = { item: "ball", bought: ball.id };
  expect(hit(ball)).toBeNull();
  w.shop.bought.push({ uid: ball.id, item: "ball", tick: 1 });
  expect(hit(ball)).toBe(ball.id);
  w.shop.gone.push(ball.id);
  expect(hit(ball)).toBeNull();
  w.things.list = [prop("die", [0, .4, .7])];
  expect(firstProp(w, hornAt([0, .4, -.7]))).toBeNull();
});

it("one local patch rotates and travels with its prop, shrinks, vanishes on deadline or removal, and resets", () => {
  const w = emptyWorld(config, 1), horn = hornAt([0, 1, 0]), die = prop("die", [0, 1, .25]);
  w.things.list = [die];
  const mark = firstProp(w, horn)!;
  expect(mark.at[2]).toBeCloseTo(-.008, 8);
  expect(mark.normal).toEqual([0, 0, -1]);
  w.shop.propFrost = [{ ...mark, until: 400 }];
  const root = new THREE.Group(), fx = makeRoomEffects(root);
  fx.set(w, 100);
  const patch = fx.group.getObjectByName("room.effect.propFrost.die")!;
  expect(fx.group.parent).toBe(root);
  const full = patch.scale.x;
  expect(full).toBeGreaterThan(0);
  expect(full).toBeLessThan(.008);
  die.where = "hand";
  die.heldBy = "left";
  die.p = [.23, 1.15, .28];
  die.q = qAxis([0, 1, 0], Math.PI / 2);
  const snapshot = structuredClone(w.things.list);
  stepPropFrost(w, 399, newWorkMemory().squeezing, config);
  fx.set(w, 399);
  expect(patch.position.x).toBeCloseTo(.23 - .008, 8);
  expect(patch.position.z).toBeCloseTo(.28, 8);
  expect(patch.scale.x).toBeGreaterThan(0);
  expect(patch.scale.x).toBeLessThan(full);
  fx.set(w, 400);
  expect(patch.visible).toBe(false);
  expect(fx.group.parent).toBeNull();
  expect(w.things.list).toEqual(snapshot);
  fx.set(w, 100);
  expect(patch.visible).toBe(true);
  die.where = "away";
  stepPropFrost(w, 200, newWorkMemory().squeezing, config);
  expect(w.shop).not.toHaveProperty("propFrost");
  fx.set(w, 200);
  expect(patch.visible).toBe(false);
  fx.dispose();
});

it("paid finger purchase, pin, sky miss, continuous squeeze on the starting whiskey and exact thaw", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, shop = n.set.shop;
  const source = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  let hand: "left" | "right" = "right", turn: Quat | undefined, place: Vec3 | undefined;
  n.setSource({ name: source.name, at(tick, world) {
    const input = source.at(tick, world);
    if (turn && place) {
      const h = input.hands[hand];
      h.wrist = { p: place, q: qMul(turn, h.wrist.q) };
      h.joints = jointsOf(hand, h.wrist, h.pinch, h.curl);
    }
    return input;
  } });
  const paid: number[] = [];
  const step = () => {
    engine.step(1);
    const { hands, presses } = engine.lastInputs!;
    if (presses.length || hands.left.holds !== undefined || hands.right.holds !== undefined) throw Error("not finger input");
    for (const e of w.game.happenings) if (e.kind === "money_spent") paid.push(e.dollars);
  };
  const wait = (ready: () => boolean, limit: number) => {
    for (let i = 0; i < limit && !ready(); i++) step();
    expect(ready()).toBe(true);
  };
  const play = (...steps: ScriptStep[]) => {
    source.add(steps);
    wait(() => source.idle(), 1200);
    expect(source.skipped).toEqual([]);
  };
  const tap = (target: Extract<ScriptStep, { do: "tap_card" }>["target"]): ScriptStep => ({ do: "tap_card", hand: "right", target });
  wait(() => w.game.pending?.actor === "You", 1800);
  play(tap("open"), tap({ category: "Bad ideas" }), tap({ item: "extinguisher" }), tap("buy"), tap("back"));
  wait(() => w.shop.bought.length === 1, SERVED_BY_TICKS);
  step();
  const tank = w.things.list.find(t => t.id === w.shop.bought[0].uid)!;
  hand = tank.p[0] < 0 ? "left" : "right";
  play({ do: "take", hand, thing: tank.id }, { do: "wait", seconds: .3 }, { do: "squeeze", hand });
  expect(w.shop.blast).toBeNull();
  expect(w.shop).not.toHaveProperty("propFrost");
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const before = structuredClone(bottle), temper = { ...w.shop.temper };
  const tool = () => ({ id: tank.id, kind: tank.kind, ...w.hands.more[hand].thing! });
  const start = w.hands[hand].wrist.p.slice() as Vec3, nozzle = nozzleOf(tool())!;
  const raised: Vec3 = [hand === "left" ? -.12 : .16, 1.2, .57];
  const move = (to: Quat) => {
    const from = turn ?? [0, 0, 0, 1], p = place ?? start;
    for (let i = 1; i <= 40; i++) {
      turn = qSlerp(from, to, i / 40);
      place = lerp3(p, raised, i / 40);
      step();
      expect(w.hands[hand].holds).toBe(tank.id);
    }
  };
  // Start above the bottle on its own bearing. Tilting from the default grip
  // instead would pass through Sal during the sweep, a legitimate man hit.
  let aim: Quat = [0, 0, 0, 1];
  for (let i = 0; i < 6; i++) {
    const u = rot(aim, nozzle.along), v = norm(sub(bottle.p, add(raised, rot(aim, sub(nozzle.from, start)))));
    aim = qMul(qNorm([...cross(u, v), 1 + dot(u, v)]), aim);
  }
  move(qMul(qAxis([1, 0, 0], .65), aim));
  source.add([{ do: "squeeze", hand, seconds: 3 }]);
  wait(() => w.shop.blast?.until === null, 60);
  const since = w.shop.blast!.since;
  for (let i = 0; i < 12; i++) step();
  expect(w.shop).not.toHaveProperty("propFrost");
  console.log("clear", JSON.stringify({ since, tick: w.tick, nozzle: nozzleOf(tool()), marks: w.shop.propFrost ?? [] }));
  move(aim);
  const ticks = secondsToTicks(config.shop.frostThawSeconds, config);
  const until = () => w.shop.propFrost?.find(m => m.id === bottle.id)?.until;
  console.log("aim", JSON.stringify({ since, hand, start, raised, nozzle: nozzleOf(tool()), bottle: bottle.p, hit: firstProp(w, tool()), marks: w.shop.propFrost }));
  expect(until()).toBe(w.tick + ticks);
  const first = until()!;
  for (let i = 0; i < 12; i++) step();
  expect(until()).toBe(first + 12);
  wait(() => source.idle(), 230);
  const released = w.shop.blast!.until!, deadline = released - 1 + ticks;
  expect(until()).toBe(deadline);
  wait(() => w.tick === deadline - 1, ticks);
  expect(until()).toBe(deadline);
  step();
  expect(w.tick).toBe(deadline);
  expect(w.shop).not.toHaveProperty("propFrost");
  expect(bottle).toEqual(before);
  expect(w.shop.temper).toEqual(temper);
  expect(shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher."))).toEqual([]);
  expect(paid).toEqual([40]);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const heard = shop.heardByHands().filter(e => e.what.startsWith("extinguisher.")).map(e => e.what);
  expect(heard).toEqual(["extinguisher.pull_pin", "extinguisher.squeeze", "extinguisher.release"]);
  const sound = w.sound.events.filter(e => /^ext\.(start|blast|end)$/.test(e.id) && e.action !== "set").map(e => [e.id, e.action]);
  expect(sound).toEqual([["ext.start", "play"], ["ext.blast", "play"], ["ext.blast", "stop"], ["ext.end", "play"]]);
  console.log("thaw", JSON.stringify({ since, released, ticks, deadline, expired: w.tick, paid, heard, sound }));
}, 60000);
