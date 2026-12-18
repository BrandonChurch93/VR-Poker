import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../src/core/world";
import { add, sub, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../src/hands/math";
import { HAND } from "../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../src/shop/touch";
import { getHouseCardLayout } from "../src/shop/card";
import { graspPose, restPose } from "../src/hands/poses";
import { shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { flameAtOf, litLighterOf } from "../src/shop/uses";
import { workingEnd } from "../src/shop/things";
import { cigarStep, newCigarMemory, CIGAR } from "../src/shop/cigar";
import { emptyWorld } from "../src/core/world";
import { makeThing } from "../src/scenes/table/things";
import { litLighter } from "../src/sound/things";
import { isLighterOpen } from "../src/scenes/table/lighterdraw";
import { usePress } from "../src/shop/gags";

// A live night with the page's timings. No presses except in the explicitly mixed script test.
beforeAll(async () => { console.log((await readTheList()).said); });

const play = (side: HandSide, bought: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0], lost = false;
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: lost && s === side ? null : { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource(xr);
  const scriptedFrame = (...presses: string[]) => {
    night.setSource({ name: "scripted", at: (tick, world) => ({ ...xr.at(tick, world), presses }) });
    engine.step(1);
    night.setSource(xr);
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      engine.step(1);
    }
  };
  let id = "lighter";
  if (bought) {
    move(side, wrist[side], 30, [0, 0, -0.26]);
    for (const goal of ["open", "lighter", "buy", "back"]) {
      const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
      const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
      const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
      const q = qMul(qAxis([0, 0, 1], side === "left" ? -0.63 : 0.63), qAxis([1, 0, 0], -0.70));
      const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
      const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
      move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
      move(side, at(0.0002), 8);
      expect(fingerOnCard(w, side, face, state).touching).toBe(true);
      move(side, at(0.055), 8);
    }
    const delivery = () => w.things.list.find(t => t.kind === "lighter" && t.id.startsWith("bought"));
    for (let i = 0; i < 2400 && !delivery()?.asleep; i++) engine.step(1);
    expect(w.shop.bought.map(b => b.item)).toEqual(["lighter"]);
    expect(delivery()?.asleep).toBe(true);
    id = delivery()!.id;
  } else engine.step(60);

  const take = (s: HandSide, target: string) => {
    const g = graspPose(s, config, tablePort.shape(w, target)!), shoulder = shoulderOf(s, config);
    const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
    move(s, { ...g, p: add(g.p, [0, 0.1, 0]) }, 45, body);
    move(s, g, 12);
    engine.step(5);
    squeeze[s] = 1;
    engine.step(24);
    expect(w.hands[s].holds).toBe(target);
    expect(w.hands[s].gripBlend).toBe(1);
    move(s, { ...g, p: add(g.p, [0, 0.12, 0]) }, 18);
    engine.step(10);
    expect(w.shop.lighterLit).not.toBe(true);
    return g;
  };
  const start = take(side, id);
  return { engine, w, id, squeeze, trigger, take, scriptedFrame, lose: () => { lost = true; },
    lower: () => { move(side, start, 18); engine.step(12); },
    park: () => move(side, { ...start, p: add(shoulderOf(side, config), [0, -0.15, -0.18]) }, 48) };
};

for (const side of ["right", "left"] as const) for (const bought of [false, true]) {
  const ways = bought ? ["next", "second"] as const : ["next", "second", "trigger up", "grip up", "lost", "place", "no flick"] as const;
  for (const way of ways) it(`${side} ${bought ? "bought" : "table"} lighter: ${way}`, () => {
    const { engine, w, id, squeeze, trigger, lose, lower } = play(side, bought);
    if (way === "place") lower();
    const flick = way !== "no flick";
    trigger[side] = flick ? 1 : 0;
    engine.step(1);
    const at = w.tick;
    expect(w.hands[side].holds).toBe(id);
    expect(w.shop.lighterLit === true).toBe(flick);
    // Either button alone keeps the actual grip. Only the release of the thing shuts it.
    if (way === "trigger up") trigger[side] = 0;
    if (way === "grip up") squeeze[side] = 0;
    const wait = way === "second" ? 1 : way === "trigger up" || way === "grip up" ? 11 : 0;
    for (let i = 0; i < wait; i++) {
      engine.step(1);
      expect(w.hands[side].holds).toBe(id);
      expect(w.shop.lighterLit).toBe(true);
    }
    if (way === "lost") lose();
    else trigger[side] = squeeze[side] = 0;
    let out = -1, off = -1;
    for (let i = 0; i < 120; i++) {
      engine.step(1);
      if (out < 0 && !w.hands[side].holds) out = w.tick;
      if (off < 0 && !w.shop.lighterLit) off = w.tick;
    }
    const item = w.things.list.find(t => t.id === id)!;
    console.log("XR-LIGHTER", JSON.stringify({ side, id, way, at, out, off, end: w.tick, lit: w.shop.lighterLit, where: item.where, asleep: item.asleep, held: item.heldBy }));
    if (way !== "lost") expect(out).toBe(at + wait + 1);
    expect(out).toBeGreaterThan(at);
    expect(item.heldBy).toBeNull();
    expect(item.asleep).toBe(true);
    expect(item.where).toBe("table");
    expect(off >= out && off <= out + 3, "lid closes within three ticks of release (shop.lightershut)").toBe(true);
    expect(w.shop.lighterLit).not.toBe(true);
  }, 30000);
}

for (const drop of ["left", "right"] as const) it(`only the left lighter was flicked; release the ${drop} one first`, () => {
  const { engine, w, id, trigger, squeeze, take, park } = play("left", true);
  park();
  take("right", "lighter");
  expect(w.hands.left.holds).toBe(id);
  trigger.left = 1;
  engine.step(1);
  trigger.left = 0;
  engine.step(12);
  expect(w.shop.lighterLit).toBe(true);
  squeeze[drop] = 0;
  engine.step(4);
  const other = drop === "left" ? "right" : "left";
  expect(w.hands[drop].holds).toBeNull();
  expect(w.hands[other].holds).toBe(other === "left" ? id : "lighter");
  console.log("XR-TWO", JSON.stringify({ drop, tick: w.tick, lit: w.shop.lighterLit }));
  expect(w.shop.lighterLit).toBe(drop !== "left");
  squeeze[other] = 0;
  engine.step(4);
  expect(w.shop.lighterLit).not.toBe(true);
}, 30000);

it("buy, flick, release next tick, play on and pick up the same lighter again", () => {
  const { engine, w, id, trigger, squeeze, take } = play("right", true);
  const item = w.things.list.find(t => t.id === id)!;
  trigger.right = 1;
  engine.step(1);
  const flick = w.tick;
  expect(w.shop.lighterLit).toBe(true);
  const openAt = w.sound.events.find(e => e.id === "lighter.open")!.at!;
  expect(dist(openAt, item.p)).toBeLessThan(0.001);
  trigger.right = squeeze.right = 0;
  engine.step(1);
  expect(w.hands.right.holds).toBeNull();
  expect(w.shop.lighterLit).toBe(false);
  expect(w.shop).not.toHaveProperty("lighterThing");
  expect(isLighterOpen(item)).toBe(false);
  for (let i = 0; i < 360; i++) {
    engine.step(1);
    expect(w.shop.lighterLit).toBe(false);
    expect(litLighterOf(w)).toBeNull();
    expect(litLighter(w)).toBeNull();
    expect(isLighterOpen(item)).toBe(false);
  }
  expect(item.asleep).toBe(true);
  const count = w.sound.events.length;
  take("right", id);
  const rows = w.sound.events.filter(e => e.id.startsWith("lighter.")).map(e => [e.tick, e.id, e.action, e.source]);
  console.log("XR-RETAKE", JSON.stringify({ flick, now: w.tick, held: w.hands.right.holds, lit: w.shop.lighterLit, open: isLighterOpen(item), rows }));
  expect(w.hands.right.holds).toBe(id);
  expect(isLighterOpen(item)).toBe(false);
  expect(w.sound.events.slice(count).filter(e => e.id.startsWith("lighter."))).toEqual([]);
  expect(rows.filter(r => r[1] === "lighter.close")).toHaveLength(1);
  expect(rows.filter(r => r[1] === "lighter.flame" && r[2] === "stop")).toHaveLength(1);
  expect(rows.filter(r => r[2] === "play" && r[1] !== "lighter.open").every(r => r[3] === "thing:" + id)).toBe(true);
}, 30000);

for (const side of ["left", "right"] as const) it(`two lighters: lid, flame and sound belong to the ${side} hand's item`, () => {
  const { engine, w, id, trigger, take, park } = play("left", true);
  park();
  take("right", "lighter");
  expect(w.hands.left.holds).toBe(id);
  const target = w.hands[side].holds!;
  trigger[side] = 1;
  engine.step(1);
  const flick = w.tick;
  const read = () => ({
    tick: w.tick, flame: litLighterOf(w)?.id, audio: litLighter(w)?.id,
    open: w.things.list.filter(t => t.kind === "lighter" && isLighterOpen(t)).map(t => t.id),
  });
  const first = read();
  const owner = w.things.list.find(t => t.id === target)!;
  const openAt = w.sound.events.find(e => e.id === "lighter.open")!.at!;
  const openingGap = dist(openAt, owner.p);
  trigger[side] = 0;
  engine.step(12);
  const held = read();
  const sounds = w.sound.events.filter(e => e.id.startsWith("lighter.") && e.action === "play").map(e => [e.tick, e.id, e.source]);
  console.log("XR-OWNER", JSON.stringify({ side, target, flick, first, held, sounds, openingGap }));
  expect.soft(openingGap).toBeLessThan(0.001);
  expect.soft(flameAtOf(w)).toEqual(workingEnd(owner)!.at);
  expect(first.open).toEqual([target]);
  expect(held.open).toEqual([target]);
  expect([first.flame, first.audio, held.flame, held.audio]).toEqual([target, target, target, target]);
  expect(sounds.length).toBeGreaterThan(0);
  expect(sounds.filter(r => r[1] !== "lighter.open").every(r => r[2] === "thing:" + target)).toBe(true);
}, 30000);

it("script fallback, no lighter, and a cigar at the unlit off-hand lighter", () => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.shop.lighterLit = true;
  expect(litLighter(w)).toBeNull();
  expect(flameAtOf(w)).toBeNull();
  const a = makeThing(w.things, "lighter", [0.2, 1, 0.3], { id: "lighter" });
  const b = makeThing(w.things, "lighter", [-0.2, 1, 0.3], { id: "bought.1" });
  expect(litLighterOf(w)).toBe(a);
  expect(litLighter(w)).toBe(a);
  a.heldBy = "right"; b.heldBy = "left";
  w.hands.right.holds = a.id; w.hands.left.holds = b.id;
  const cigar = makeThing(w.things, "cigar", sub(a.p, CIGAR.foot), { id: "made.1" });
  cigar.data.made = cigar.id;
  w.shop.lighterThing = b.id;
  expect(cigarStep(w, undefined, 1, newCigarMemory(), false).lighted).toBe(false);
  w.shop.lighterThing = a.id;
  expect(cigarStep(w, undefined, 2, newCigarMemory(), false).lighted).toBe(true);
  a.where = "away";
  expect(flameAtOf(w)).toBeNull();
  expect(litLighter(w)).toBeNull();
});

it("both controllers flick on one frame; the first accepted hand owns the single flame", () => {
  const { engine, w, id, trigger, take, park, squeeze } = play("left", true);
  park();
  take("right", "lighter");
  trigger.left = trigger.right = 1;
  engine.step(1);
  console.log("XR-BOTH", JSON.stringify({ tick: w.tick, id, owner: w.shop.lighterThing, sounds: w.sound.events.filter(e => e.id.startsWith("lighter.")).map(e => [e.id, e.source]) }));
  expect(w.shop.lighterThing).toBe(id);
  expect(w.sound.events.filter(e => e.id === "lighter.strike")).toHaveLength(1);
  trigger.left = trigger.right = squeeze.right = 0;
  engine.step(2);
  expect(w.shop.lighterThing).toBe(id);
  squeeze.left = 0;
  engine.step(1);
  expect(w.shop.lighterLit).toBe(false);
  expect(w.shop).not.toHaveProperty("lighterThing");
}, 30000);

it("mixed script: a miss then successful controller flick in one tick, then an unowned script flame", () => {
  const { engine, w, id, trigger, scriptedFrame } = play("right", false);
  const blast = usePress({ item: "extinguisher", kind: "squeeze", men: ["Sal"] });
  const release = usePress({ item: "extinguisher", kind: "release" });
  const flick = usePress({ item: "lighter", kind: "flick" });
  scriptedFrame("shop.buy:extinguisher");
  engine.step(1600);
  expect(w.things.list.some(t => t.kind === "extinguisher")).toBe(true);
  expect(w.hands.right.holds).toBe(id);
  scriptedFrame(blast);
  expect(w.shop.blast?.until).toBeNull();
  trigger.right = 1;
  scriptedFrame(flick, release);
  const sounds = w.sound.events.filter(e => e.tick === w.tick - 1).map(e => e.id);
  console.log("XR-MIXED", JSON.stringify({ tick: w.tick, id, owner: w.shop.lighterThing, sounds }));
  expect(sounds).toContain("lighter.miss");
  expect(sounds).toContain("lighter.open");
  expect(w.shop.lighterThing).toBe(id);
  trigger.right = 0;
  scriptedFrame(blast, release, flick);
  expect(w.shop.lighterLit).toBe(true);
  expect(w.shop).not.toHaveProperty("lighterThing");
  engine.step(5);
  expect(w.shop).not.toHaveProperty("lighterThing");
}, 30000);

it("a script replaces a hand flame between two held lighters without inheriting its id", () => {
  const { engine, w, id, trigger, squeeze, take, park, scriptedFrame } = play("left", true);
  scriptedFrame("shop.buy:extinguisher");
  engine.step(1600);
  park();
  take("right", "lighter");
  trigger.left = 1;
  engine.step(1);
  expect(w.shop.lighterThing).toBe(id);
  trigger.left = 0;
  scriptedFrame(usePress({ item: "lighter", kind: "flick" }));
  expect(w.shop.lighterThing, "an already-lit wick was not replaced").toBe(id);
  scriptedFrame(usePress({ item: "extinguisher", kind: "squeeze", men: ["Sal"] }),
    usePress({ item: "extinguisher", kind: "release" }), usePress({ item: "lighter", kind: "flick" }));
  expect(litLighterOf(w)?.id, "on the replacement tick").toBe("lighter");
  expect(w.shop).not.toHaveProperty("lighterThing");
  engine.step(5);
  console.log("XR-SCRIPT", JSON.stringify({ tick: w.tick, previous: id, hasOwner: "lighterThing" in w.shop, fallback: litLighterOf(w)?.id }));
  expect(w.shop).not.toHaveProperty("lighterThing");
  expect(litLighterOf(w)?.id).toBe("lighter");
  expect(litLighter(w)?.id).toBe("lighter");
  expect(w.things.list.filter(t => t.kind === "lighter" && isLighterOpen(t)).map(t => t.id)).toEqual(["lighter"]);
  squeeze.left = 0;
  engine.step(2);
  expect(litLighterOf(w)?.id, "letting go of the old lighter").toBe("lighter");
  squeeze.right = 0;
  engine.step(1);
  expect(w.shop.lighterLit, "letting go of the one now lit").toBe(false);
  expect(w.things.list.filter(t => t.kind === "lighter" && isLighterOpen(t))).toEqual([]);
}, 30000);
