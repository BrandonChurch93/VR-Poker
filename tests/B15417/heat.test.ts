// B15417. Acquire both items as in flowing-mist/led. Unlike that case,
// wait for a dry, targeted Sal shot before actually closing the index.
import { beforeAll, expect, it } from "vitest";
import type { Mesh, MeshStandardMaterial } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3, World } from "../../src/core/world";
import { add, dist, lerp3, sub } from "../../src/hands/math";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FLAME_REACH_M } from "../../src/shop/hears";
import { aimedTurn } from "../shop.spray-aim";
import { USES_LOOK } from "../../src/shop/uses";
import { ShopEngine } from "../../src/shop/engine";
import { readTheList } from "../../src/sound/testing/listread";
import { manInStream } from "../../src/shop/stream";
import { isSalCigarExtinguished } from "../../src/scenes/room/effects";
import { builtPuffAt, seatSal } from "../../src/scenes/sal/built/man";
import { builtPaths, joinFromDisk, repoPath } from "../../src/scenes/sal/built/testing";
import { plainName } from "../../src/scenes/sal/built/wear";

beforeAll(async () => { await readTheList(); });

async function actor(tier: "rough" | "film") {
  const paths = builtPaths(tier);
  for (const part of ["body", "head"] as const)
    expect(paths[part]).toBe(repoPath("public", "assets", "men", "sal-" + part + "." + tier + ".glb"));
  const built = await joinFromDisk(tier);
  seatSal(built, config);
  const materials = new Set<MeshStandardMaterial>();
  built.head.own!.node.traverse(o => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
      if (plainName(m.name) === "clay_ember") materials.add(m as MeshStandardMaterial);
  });
  expect(materials.size).toBeGreaterThan(0);
  const embers = Array.from(materials, m => ({ m, base: m.emissiveIntensity, version: m.version }));
  for (const { base } of embers) expect(base).toBeGreaterThan(0);
  return { tier, built, embers };
}

type Actor = Awaited<ReturnType<typeof actor>>;
const width = Math.round(USES_LOOK.fireSeconds * config.clock.tickHz);
const stamp = (w: World) => (w.shop as { salEmberAt?: number }).salEmberAt;

// Compare against exactly the normal puff on this face at this tick, not
// an idle reference from a different performance.
function read(w: World, a: Actor) {
  const out = isSalCigarExtinguished(w, w.tick, config);
  const { now, face } = a.built.drawAt(w, w.tick);
  const puff = Math.min(1, Math.max(0, builtPuffAt(now), (face.shapes.mouthPucker ?? 0) * 2));
  return a.embers.map(({m, base, version}) => {
    const lit = m.emissiveIntensity;
    expect(m.version).toBe(version);
    expect(lit).toBeLessThanOrEqual(base + 8 + 1e-6);
    if (out) expect(lit).toBe(0);
    return lit - (out ? 0 : base + 8 * puff);
  });
}

it("a real flame aimed at lit Sal heats both built embers briefly, not on delayed G4.08", async () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let buy = false, working = false, flick = false, squeeze = false, to: Vec3 | null = null, aim = false;
  night.setSource({
    name: "scripted",
    at(tick, world) {
      const i = hands.at(tick, world);
      if (buy) { i.presses.push("shop.buy:hairspray"); buy = false; }
      if (working) {
        i.hands.left.pinch = +flick;
        i.hands.right.pinch = +squeeze;
      }
      if (to) {
        i.hands.right.wrist.p = to;
        if (aim) i.hands.right.wrist.q = aimedTurn(world, "right", to, "Sal") ?? i.hands.right.wrist.q;
      }
      return i;
    },
  });
  engine.step(30);
  buy = true;
  const served = () => w.things.list.find(t => t.kind === "hairspray" && t.asleep && t.data.bought === t.id);
  for (let i = 0; i < 2400 && !served(); i++) engine.step(1);
  const id = served()!.id;
  engine.step(120);
  for (const [hand, thing] of [["left", "lighter"], ["right", id]] as const) {
    hands.add([{ do: "take", hand, thing }]);
    engine.step(150);
    expect(w.hands[hand].holds).toBe(thing);
  }
  working = true;
  engine.step(12); // Open the fingers after the grips have settled.
  flick = true;
  engine.step(8);
  flick = false;
  engine.step(72);
  expect(w.shop.lighterLit).toBe(true);
  expect(w.shop.lighterThing).toBe("lighter");
  const gap = () => dist(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p);
  expect(gap()).toBeGreaterThan(FLAME_REACH_M);
  const actors = [await actor("rough"), await actor("film")];
  const start: Vec3 = [...w.hands.right.wrist.p];
  const end = add(start, add(sub(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p), [0, .05, 0]));
  const target = () => manInStream(w, {kind: "hairspray", ...w.hands.more.right.thing!});
  const trace: unknown[] = [];
  let hit = -1, line = -1;
  const peaks = actors.map(a => a.embers.map(() => 0));
  try {
    for (let i = 1; i <= 40; i++) {
      to = lerp3(start, end, i / 40);
      aim = i >= 20;
      engine.step(1);
    }
    // Track the actual held can, not the wrist, when the grip turns.
    for (let i = 0; i < 30 && (gap() > FLAME_REACH_M || target() !== "Sal"); i++) {
      const correction = add(sub(w.hands.more.left.thing!.p, w.hands.more.right.thing!.p), [0, .05, 0]);
      to = add(to!, lerp3([0,0,0], correction, .25));
      engine.step(1);
    }
    trace.push({aim: target(), gap: gap(), cash: w.game.view!.seats.You.dollars});
    expect(w.hands.right.holds).toBe(id);
    expect(w.hands.left.holds).toBe("lighter");
    expect(gap()).toBeLessThanOrEqual(FLAME_REACH_M);
    expect(target()).toBe("Sal");
    expect(isSalCigarExtinguished(w,w.tick)).toBe(false);
    hit = w.tick;
    squeeze = true;
    engine.step(1);
    squeeze = false;
    const fire = night.set.shop.dispatchedEvents().filter(e => e.event.startsWith("use.hairspray.fire"));
    expect(fire.map(e => [e.event,e.raisedTick])).toEqual([["use.hairspray.fire", hit], ["use.hairspray.fire.sal", hit]]);
    expect(w.shop.marks.Sal.sootUntil).toBeGreaterThan(hit);
    const first = stamp(w);
    for (let age = 1; age <= width + 12; age++) {
      if (age > 1) engine.step(1);
      const gains = actors.map((a,i) => read(w,a).map((gain,j) => {
        peaks[i][j] = Math.max(peaks[i][j], gain);
        expect(gain).toBeGreaterThanOrEqual(-1e-6);
        if (age >= width) expect(gain).toBeCloseTo(0,6);
        return gain;
      }));
      if ([1, 10, 21, width, width+12].includes(age)) trace.push({age, gains, at:stamp(w)});
    }
    expect(stamp(w)).toBeUndefined();
    for (let i = 0; i < 2400 && line < 0; i++) {
      engine.step(1);
      const l = w.talk.speaking.find(l => l.lineId === "G4.08");
      if (l) {
        line = l.startTick;
        expect(l.setOffTick).toBe(hit);
        expect(stamp(w)).toBeUndefined();
        for (const a of actors) for (const gain of read(w,a)) expect(gain).toBeCloseTo(0,6);
      }
    }
    expect(line).toBeGreaterThan(hit + width);
    for (const gain of peaks.flat()) expect(gain).toBeGreaterThan(1);
    expect(first).toBe(hit);
  } finally {
    console.log("B15417 live", JSON.stringify({id, hit, line, peaks, trace}));
    for (const a of actors) a.built.dispose();
  }
}, 80000);

it("no spill, stale warmth, reset carry or heat revived by release, dry-off or thaw", async () => {
  const a = await actor("rough");
  const w = startNight({preset:"night.later",seed:1987}).engine.world;
  const e = new ShopEngine();
  let cursor = 0;
  const advance = (ticks = 1) => {
    e.advanceTicks(ticks);
    w.tick = e.tick;
    cursor = e.syncWorld(w,cursor);
  };
  const fire = (men: ("Sal" | "Donnie")[] = ["Sal"]) =>
    e.useItem({item:"hairspray",kind:"spray_through_flame",men});
  const wet = () => e.useItem({item:"hairspray",kind:"spray",men:["Sal"]});
  const blast = (hit: boolean) => e.useItem({item:"extinguisher",kind:"squeeze",men:hit ? ["Sal"] : []});
  const release = () => e.useItem({item:"extinguisher",kind:"release"});
  const trace: unknown[] = [];
  const ordinary = (label: string, out = false) => {
    const gains = read(w,a);
    trace.push([label,w.tick,isSalCigarExtinguished(w,w.tick),stamp(w),gains]);
    expect(isSalCigarExtinguished(w,w.tick),label).toBe(out);
    expect(stamp(w),label).toBeUndefined();
    for (const gain of gains) expect(gain,label).toBeCloseTo(0,6);
  };
  const reset = () => { e.onNewNight(); advance(); };
  try {
    reset(); fire([]); advance(); ordinary("room");
    fire(["Donnie"]); advance(); ordinary("other");
    reset(); wet(); advance(); fire(); advance(); ordinary("already wet", true);
    advance(config.shop.dryOffSeconds * config.clock.tickHz); ordinary("dry");
    reset(); blast(true); advance(); release(); advance(); fire(); advance(); ordinary("frozen", true);
    advance(2400); ordinary("thawed");
    reset(); blast(false); advance(); release(); fire(); advance(); ordinary("out before application");
    reset(); fire(); wet(); advance(); ordinary("simultaneous wet", true);
    reset(); fire(); advance(); blast(false); advance(); ordinary("miss", true);
    release(); advance(); ordinary("miss cleared");
    reset(); fire(); advance(); wet(); advance(); ordinary("wet cancels",true);
    advance(config.shop.dryOffSeconds * config.clock.tickHz); ordinary("later dry");
    reset(); fire(); advance(); blast(true); advance(); ordinary("frost cancels",true);
    release(); advance(2400); ordinary("later thaw");
    reset(); fire(); advance();
    const old = { ...w, shop:{...w.shop} };
    delete (old.shop as {salEmberAt?:number}).salEmberAt;
    for (const gain of read(old,a)) expect(gain).toBeCloseTo(0,6);
    reset(); ordinary("next night");
    fire(); advance();
    const gains = read(w,a);
    trace.push(["fresh",w.tick,stamp(w),gains]);
    advance(width); ordinary("idle");
    advance(width); ordinary("still sooty");
    expect(w.shop.marks.Sal.sootUntil).toBeGreaterThan(w.tick);
    for (const gain of gains) expect(gain).toBeGreaterThan(1);
  } finally {
    console.log("B15417 controls", JSON.stringify(trace));
    a.built.dispose();
  }
}, 80000);
