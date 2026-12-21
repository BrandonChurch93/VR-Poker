import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { noTurn, stillInputs, type Inputs, type InputSource, type Vec3, type World } from "../../src/core/world";
import { add, lerp3, rot } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { hold, makeThing, release } from "../../src/scenes/table";
import { handsPress } from "../../src/shop/gags";
import { placeOf } from "../../src/sound/places";

const start = () => startNight({ preset: "night.later", seed: 1987 });
const incoming = (w: Readonly<World>, since: number, ids: string[]) =>
  w.sound.events.slice(since).filter(s => s.action === "play" && ids.includes(s.id));
const crown = (w: Readonly<World>, man: "Sal" | "Donnie", x = 0) => {
  const h = w.men[man].headDrawn!;
  return add(h.p, rot(h.q, [x, h.halfM[1] + 0.02, 0]));
};

it.each([0.5, 0])("glass fill %s: one sound at the actual table hit, on that tick", fill => {
  const { engine } = start();
  engine.step(300);
  const w = engine.world;
  const eye = w.hands.head.p;
  const from: Vec3 = [eye[0] / 2, eye[1] - 0.2, eye[2] - 0.35];
  const to = w.men.Sal.headDrawn!.p, t = 0.35;
  const glass = makeThing(w.things, "glass", from, { owner: "You" });
  glass.data.fill = fill;
  expect(hold(w.things, glass.id, "right", { p: from, q: noTurn() })).toBeTruthy();
  release(w.things, glass.id, [(to[0] - from[0]) / t, (to[1] - from[1]) / t + 9.81 * t / 2, (to[2] - from[2]) / t]);
  w.hands.more.right.lastHeld = glass.id;
  w.hands.more.right.letGoAt = w.tick;
  const since = w.sound.events.length;
  let hit: { tick: number; at: Vec3 } | undefined;
  for (let i = 0; i < 90; i++) {
    const tick = w.tick;
    engine.step(1);
    const row = w.things.happened.find(r => r.id === glass.id && r.what === "hit" && r.on === "Sal");
    if (row && !hit) hit = { tick, at: [...row.at] };
  }
  expect(hit).toBeDefined();
  expect(hit!.at).not.toEqual(placeOf("seat:Sal", w, config));
  const sounds = incoming(w, since, ["liquid.thrown", "liquid.poured", "hit.body"]);
  expect(sounds).toMatchObject([{ ...hit, id: fill ? "liquid.thrown" : "hit.body", source: "Sal" }]);
  console.log("physical glass", fill, hit, sounds[0]!.id);
});

it("a tracked hand resting on Donnie's drawn crown: sound at the real wrist", () => {
  const n = start(), w = n.engine.world;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []) as unknown as { at(t: number, world: Readonly<World>): Inputs };
  let target: Vec3 | undefined, count = 0;
  n.setSource({
    name: "scripted", gripBlend: 1,
    at(t: number, world: Readonly<World>) {
      const input = hands.at(t, world), hand = input.hands.right;
      if (target) hand.wrist = { ...hand.wrist, p: lerp3(hand.wrist.p, target, Math.min(++count / 40, 1)) };
      return input;
    },
  } as unknown as InputSource);
  n.engine.step(30);
  target = crown(w, "Donnie");
  const since = w.sound.events.length;
  const wrists = new Map<number, Vec3>();
  for (let i = 0; i < 80; i++) {
    const tick = w.tick;
    n.engine.step(1);
    wrists.set(tick, [...w.hands.more.right.real.p]);
  }
  const sounds = incoming(w, since, ["hair.ruffle", "hit.head_pat"]);
  expect(sounds).toMatchObject([{ id: "hair.ruffle", source: "Donnie" }]);
  const s = sounds[0]!;
  expect(s.at).toEqual(wrists.get(s.tick));
  expect(s.at).not.toEqual(placeOf("seat:Donnie", w, config));
  console.log("tracked wrist", s.tick, s.id, s.at);
});

// Isolate the shop step after a real night has drawn the head. Control just the
// wrist samples and speed so a brush completes outside, not at rest inside.
const controlled = () => {
  const { engine, set } = start();
  engine.step(30);
  const w = engine.world as World;
  const since = w.sound.events.length;
  const step = (...presses: string[]) => {
    const tick = w.tick;
    const input = stillInputs(tick, config);
    input.presses.push(...presses);
    set.shop.step(w, input, tick, engine.ctx);
    w.tick++;
    return tick;
  };
  return { w, step, since, shop: set.shop.engine() };
};

it.each([false, true])("Sal, tonic %s: retain the final crown sample on retreat", tonic => {
  const { w, step, since, shop } = controlled();
  if (tonic) {
    const grown = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    expect(grown.effect.events[0]?.event).toBe("use.tonic.grow.sal");
  }
  const first = crown(w, "Sal", -0.01), last = crown(w, "Sal", 0.01);
  const away = add(last, [0, 0.4, 0]);
  const sample = (p: Vec3) => {
    Object.assign(w.hands.more.right, { real: { p, q: noTurn() }, v: [0.6, 0, 0], blockedBy: null, letGoAt: -1 });
    return step();
  };
  sample(first);
  sample(last);
  const tick = sample(away);
  const id = tonic ? "hair.ruffle" : "hit.head_pat";
  expect(incoming(w, since, ["hit.head_pat", "hair.ruffle"])).toMatchObject([{ id, tick, source: "Sal", at: last }]);
  console.log("brush", tick, id, { first, last, away });
});

it("unlocated press and nonfinite glass hit both retain the named seat", () => {
  const { w, step, since } = controlled();
  const seat = placeOf("seat:Sal", w, config);
  expect(seat).not.toBeNull();
  const pat = step(handsPress({ kind: "head_pat", man: "Sal" }));
  const glass = makeThing(w.things, "glass", [0, 1, 0], { owner: "You" });
  w.hands.more.right.lastHeld = glass.id;
  w.hands.more.right.letGoAt = pat;
  w.things.happened.push({ what: "hit", id: glass.id, on: "Sal", speed: 3, at: [NaN, 1, 0] });
  const hit = step();
  expect(incoming(w, since, ["hit.head_pat", "hit.body"])).toMatchObject([
    { id: "hit.head_pat", source: "Sal", tick: pat, at: seat },
    { id: "hit.body", source: "Sal", tick: hit, at: seat },
  ]);
  console.log("seat fallback", pat, hit, seat);
});
