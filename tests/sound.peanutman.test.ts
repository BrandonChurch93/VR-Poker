// A PEANUT ON A MAN'S HEAD OR JACKET: THE CALLER (src/sound/peanutman.ts; the sound builder, Dec 15, 2026).
// The shop's builder passed it back that morning ("NOT taken: the peanut on a man's head or jacket"). The caller
// reads three things other units say: the table's "hit" row of world.things.happened, the man's drawn head
// (world.men.<man>.headDrawn) and the shop's row of his hair (world.shop.hair).
// These tests say which row is written, where and on which tick. Nobody here can hear: none says how it sounds.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, noTurn, stillInputs, type SoundEvent, type Vec3, type World } from "../src/core/world";
import { hold, makeThing, release } from "../src/scenes/table";
import { PEANUT_ON_MAN, hasHair, peanutOnHead, peanutsOnMen, sounding, stepPeanutsOnMen } from "../src/sound/index";
import { peanutOnHairUnderDb } from "../src/sound/levels";
import { createSoundSystem } from "../src/sound/system";
import { ctxOf } from "../src/sound/testing/night";

const MEN = ["Sal", "Vince", "Donnie"];
const HEAD: Vec3 = [0, 1.2, -0.5];
const HALF: Vec3 = [0.09, 0.12, 0.1];
const dbOf = (a: number, b: number) => 20 * Math.log10(a / b);
const hz = config.clock.tickHz;

/** A world with one peanut in it, each man's drawn head at HEAD, and the shop's hair as the night begins. */
const fresh = (seed = 5) => {
  const world = emptyWorld(config, seed, "capture");
  const ctx = ctxOf(seed);
  const w = world as unknown as { men: Record<string, unknown>; shop: { hair: Record<string, boolean> } };
  w.men = { ...(w.men ?? {}) };
  for (const man of MEN) w.men[man] = { ...((w.men[man] as object) ?? {}), headDrawn: { p: [...HEAD], q: noTurn(), halfM: [...HALF], radiusM: 0.12 } };
  w.shop = { ...((w.shop as object) ?? {}), hair: { salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false } } as never;
  world.things.list.push({ id: "peanut:1", kind: "peanut" } as never, { id: "die:1", kind: "die" } as never);
  return { world, ctx };
};
/** The table says a hit on this tick. */
const hit = (world: World, on: string, y: number, speed = 3, id = "peanut:1") => {
  world.things.happened = [{ what: "hit", id, at: [0.01, y, -0.46], speed, on }];
};
const told = (rows: readonly SoundEvent[]) => rows.map((e) => `${e.tick} ${e.id} ${e.action}`);

describe("which peanut is on which part of a man (peanutsOnMen, pure)", () => {
  it("on the drawn head down to its underside and half a peanut more; under that it is his body", () => {
    const { world } = fresh();
    const under = HEAD[1] - HALF[1] - PEANUT_ON_MAN.underHeadM;
    hit(world, "Sal", under);
    expect(peanutsOnMen(world, MEN)).toEqual([{ man: "Sal", at: [0.01, under, -0.46], speed: 3, where: "head", hair: false, id: "peanut.head" }]);
    hit(world, "Sal", under - 0.001);
    expect(peanutsOnMen(world, MEN)[0]).toMatchObject({ where: "body", id: "peanut.land" });
    hit(world, "Sal", HEAD[1] + 0.3);
    expect(peanutsOnMen(world, MEN)[0]).toMatchObject({ where: "head", id: "peanut.head" });
  });
  it("a head that is turned on its side reaches less far down: the same hit is then his body", () => {
    const { world } = fresh();
    const y = HEAD[1] - HALF[1];
    hit(world, "Vince", y);
    expect(peanutsOnMen(world, MEN)[0]).toMatchObject({ where: "head" });
    // A quarter turn about the axis that points ahead: the head's own width (0.09) now stands upright.
    const s = Math.SQRT1_2;
    (world.men as unknown as Record<string, { headDrawn: { q: number[] } }>).Vince!.headDrawn.q = [0, 0, s, s];
    expect(peanutsOnMen(world, MEN)[0]).toMatchObject({ where: "body", id: "peanut.leather" });
  });
  it("the row by the man and his hair: Sal bald peanut.head, with his new hair peanut.leather; Vince and Donnie peanut.leather, cut bare peanut.head; a body of leather or satin peanut.leather, Sal's peanut.land", () => {
    const { world } = fresh();
    const hair = (world as unknown as { shop: { hair: Record<string, boolean> } }).shop.hair;
    const idOf = (man: string, y: number) => { hit(world, man, y); return peanutsOnMen(world, MEN)[0]!.id; };
    expect(MEN.map((m) => idOf(m, HEAD[1]))).toEqual(["peanut.head", "peanut.leather", "peanut.leather"]);
    expect(MEN.map((m) => idOf(m, 0.9))).toEqual(["peanut.land", "peanut.leather", "peanut.leather"]);
    expect(MEN.map((m) => hasHair(world, m))).toEqual([false, true, true]);
    hair.salBald = false;
    hair.vinceHairCut = true;
    hair.donnieMulletCut = true;
    expect(MEN.map((m) => idOf(m, HEAD[1]))).toEqual(["peanut.leather", "peanut.head", "peanut.head"]);
    expect(MEN.map((m) => idOf(m, 0.9))).toEqual(["peanut.land", "peanut.leather", "peanut.leather"]);
    // With no shop in the world: as the night begins.
    delete (world as unknown as { shop?: unknown }).shop;
    expect(MEN.map((m) => hasHair(world, m))).toEqual([false, true, true]);
  });
  it("passes over a row with no speed, a thing that is no peanut, a thing it does not know, a name that is no man's and a row that is no hit; a man with no drawn head is hit on his body", () => {
    const { world } = fresh();
    hit(world, "Sal", HEAD[1], 0);
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    hit(world, "Sal", HEAD[1], 3, "die:1");
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    hit(world, "Sal", HEAD[1], 3, "peanut:9");
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    hit(world, "You", HEAD[1]);
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    hit(world, "felt", HEAD[1]);
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    world.things.happened = [{ what: "landed", id: "peanut:1", at: [0, HEAD[1], 0], speed: 3, on: "Sal" }];
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    world.things.happened = [];
    expect(peanutsOnMen(world, MEN)).toEqual([]);
    delete (world.men as unknown as Record<string, { headDrawn?: unknown }>).Donnie!.headDrawn;
    hit(world, "Donnie", HEAD[1]);
    expect(peanutsOnMen(world, MEN)[0]).toMatchObject({ where: "body", id: "peanut.leather" });
  });
});

describe("the rows it writes (stepPeanutsOnMen)", () => {
  it("on a head: the row peanutOnHead writes for that man, hair and speed, at the place of the hit, on the tick of the hit", () => {
    for (const [man, id] of [["Sal", "peanut.head"], ["Vince", "peanut.leather"]] as const) {
      const a = fresh(11);
      const b = fresh(11);
      a.world.tick = b.world.tick = 40;
      hit(a.world, man, HEAD[1], 2.5);
      const rows = stepPeanutsOnMen(a.world, a.ctx);
      const plain = peanutOnHead(b.world, b.ctx, { man, at: [0.01, HEAD[1], -0.46], hair: man !== "Sal", speed: 2.5 });
      expect(rows.length).toBe(1);
      expect(rows[0]).toEqual(plain);
      expect(rows[0]).toMatchObject({ id, tick: 40, action: "play", at: [0.01, HEAD[1], -0.46] });
      expect(a.world.sound.events).toEqual(rows);
    }
  });
  it(`on hair it is ${peanutOnHairUnderDb(config.mix)} dB under the same peanut on the same man's jacket (config mix.peanutOnHairDb), which is a plain peanut.leather row`, () => {
    const a = fresh(3);
    const b = fresh(3);
    const c = fresh(3);
    hit(a.world, "Donnie", HEAD[1], 2.5);
    hit(b.world, "Donnie", 0.9, 2.5);
    const onHair = stepPeanutsOnMen(a.world, a.ctx)[0]!;
    const onJacket = stepPeanutsOnMen(b.world, b.ctx)[0]!;
    expect(onJacket).toEqual(sounding(c.world, c.ctx, { id: "peanut.leather", at: [0.01, 0.9, -0.46], speed: 2.5 }));
    expect(onHair.take).toBe(onJacket.take);
    expect(dbOf(onHair.gain as number, onJacket.gain as number)).toBeCloseTo(-peanutOnHairUnderDb(config.mix), 3);
  });
  it("on Sal's body: peanut.land at the place of the hit; nothing where the shop's own row of this tick, from him, stands in the log", () => {
    const a = fresh();
    a.world.tick = 12;
    hit(a.world, "Sal", 0.9);
    expect(told(stepPeanutsOnMen(a.world, a.ctx))).toEqual(["12 peanut.land play"]);
    expect(a.world.sound.events[0]!.at).toEqual([0.01, 0.9, -0.46]);
    const b = fresh();
    b.world.tick = 12;
    sounding(b.world, b.ctx, { id: "peanut.land", source: "Sal", at: [0, 0.74, -0.4] }); // the shop's hook (src/shop/items.ts)
    hit(b.world, "Sal", 0.9);
    expect(stepPeanutsOnMen(b.world, b.ctx)).toEqual([]);
    expect(b.world.sound.events.length).toBe(1);
    // The shop's row beside a hit on his HEAD takes nothing from the head's own row.
    hit(b.world, "Sal", HEAD[1]);
    expect(told(stepPeanutsOnMen(b.world, b.ctx))).toEqual(["12 peanut.head play"]);
  });
  it(`a peanut that rattles on a man is said once: a second row of the same sound waits ${Math.round(PEANUT_ON_MAN.onceSeconds * hz)} ticks (${PEANUT_ON_MAN.onceSeconds} s on the clock's ${hz} a second); another sound does not wait`, () => {
    const { world, ctx } = fresh();
    const ticks = Math.round(PEANUT_ON_MAN.onceSeconds * hz);
    world.tick = 100;
    hit(world, "Vince", 0.9);
    expect(stepPeanutsOnMen(world, ctx).length).toBe(1);
    world.tick = 100 + ticks - 1;
    expect(stepPeanutsOnMen(world, ctx)).toEqual([]);
    hit(world, "Sal", HEAD[1]);
    expect(told(stepPeanutsOnMen(world, ctx))).toEqual([`${100 + ticks - 1} peanut.head play`]);
    world.tick = 100 + ticks;
    hit(world, "Vince", 0.9);
    expect(told(stepPeanutsOnMen(world, ctx))).toEqual([`${100 + ticks} peanut.leather play`]);
    // Two peanuts on two men on one tick: the first of a sound is the one said.
    world.tick = 300;
    world.things.happened = [
      { what: "hit", id: "peanut:1", at: [0.5, 0.9, 0], speed: 3, on: "Vince" },
      { what: "hit", id: "peanut:1", at: [-0.5, 0.9, 0], speed: 3, on: "Donnie" },
    ];
    expect(stepPeanutsOnMen(world, ctx).map((e) => e.at)).toEqual([[0.5, 0.9, 0]]);
  });
  it("a tick with no row of the table's writes nothing and draws nothing: the next row is the same with and without it", () => {
    const a = fresh(9);
    const b = fresh(9);
    for (let t = 0; t < 50; t++) {
      a.world.tick = t;
      a.world.things.happened = [];
      expect(stepPeanutsOnMen(a.world, a.ctx)).toEqual([]);
    }
    a.world.tick = b.world.tick = 50;
    hit(a.world, "Vince", 0.9);
    hit(b.world, "Vince", 0.9);
    expect(stepPeanutsOnMen(a.world, a.ctx)).toEqual(stepPeanutsOnMen(b.world, b.ctx));
  });
  it("is called by the sound system each tick after the things, and not when a test gives the system its own table of things' sounds", () => {
    const a = fresh();
    const system = createSoundSystem();
    system.init(a.world, a.ctx);
    a.world.tick = 7;
    hit(a.world, "Donnie", 0.9);
    system.step(a.world, stillInputs(7, config), 7, a.ctx);
    expect(told(a.world.sound.events.filter((e) => e.id.startsWith("peanut.")))).toEqual(["7 peanut.leather play"]);
    const b = fresh();
    const bare = createSoundSystem({ thingSounds: [] });
    bare.init(b.world, b.ctx);
    b.world.tick = 7;
    hit(b.world, "Donnie", 0.9);
    bare.step(b.world, stillInputs(7, config), 7, b.ctx);
    expect(b.world.sound.events.filter((e) => e.id.startsWith("peanut."))).toEqual([]);
  });
});

describe("in the whole game (night.later, seed 1987): a peanut let go at a man from the player's seat at tick 300", () => {
  /** Throw one peanut at the man's drawn head, or 0.35 m under it, and give back the table's hit and the sounds of that tick. */
  const thrown = (man: string, aim: "head" | "body") => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const w = () => night.engine.world;
    for (let t = 0; t < 300; t++) night.engine.step(1);
    const hd = (w().men as unknown as Record<string, { headDrawn: { p: Vec3 } }>)[man]!.headDrawn;
    const head = w().hands.head.p;
    const from: Vec3 = [head[0] * 0.5, head[1] - 0.2, head[2] - 0.35];
    const target: Vec3 = aim === "head" ? hd.p : [hd.p[0], hd.p[1] - 0.35, hd.p[2]];
    const T = 0.35;
    const v: Vec3 = [(target[0] - from[0]) / T, (target[1] - from[1]) / T + 0.5 * 9.81 * T, (target[2] - from[2]) / T];
    const p = makeThing(w().things, "peanut", from, { data: {} });
    expect(hold(w().things, p.id, "right", { p: from, q: noTurn() })).toBeTruthy();
    release(w().things, p.id, v);
    const more = (w().hands as unknown as { more?: { right?: { lastHeld?: string; letGoAt?: number } } }).more?.right;
    if (more) { more.lastHeld = p.id; more.letGoAt = w().tick; }
    const n0 = w().sound.events.length;
    let at: { tick: number; on: string; at: Vec3; speed: number } | null = null;
    for (let t = 0; t < 120 && !at; t++) {
      const tick = w().tick; // the tick the step is: the engine counts on when the step is done
      night.engine.step(1);
      for (const h of w().things.happened) if (h.id === p.id && h.what === "hit" && MEN.includes(h.on)) at = { tick, on: h.on, at: [...h.at] as Vec3, speed: h.speed };
    }
    const heard = w().sound.events.slice(n0).filter((e) => e.id.startsWith("peanut.") && e.action === "play");
    return { at: at as { tick: number; on: string; at: Vec3; speed: number } | null, heard, shopHair: (w() as unknown as { shop?: { hair?: Record<string, boolean> } }).shop?.hair };
  };
  const mine = (heard: SoundEvent[], id: string, at: Vec3) => heard.filter((e) => e.id === id && e.at && e.at.every((v, i) => Math.abs(v - at[i]!) < 1e-9));

  it("on Sal's bald head: peanut.head at the place of the hit on the tick of the hit; on Vince's and Donnie's hair: peanut.leather there, softer than on their jackets", { timeout: 120_000 }, () => {
    const sal = thrown("Sal", "head");
    expect(sal.at).toMatchObject({ on: "Sal" });
    expect(sal.shopHair?.salBald).toBe(true);
    const salRows = mine(sal.heard, "peanut.head", sal.at!.at);
    expect(salRows.map((e) => e.tick)).toEqual([sal.at!.tick]);
    expect(sal.heard.filter((e) => e.id === "peanut.leather")).toEqual([]);
    console.log(`MEASURED Sal's head: hit at tick ${sal.at!.tick} (${((sal.at!.tick - 300) / hz).toFixed(3)} s after the throw), ${sal.at!.speed.toFixed(2)} m/s; peanut.head gain ${(salRows[0]!.gain as number).toFixed(3)}; other peanut rows of the stretch: ${sal.heard.filter((e) => e !== salRows[0]).map((e) => `${e.id} tick ${e.tick} source ${e.source ?? "none"}`).join("; ") || "none"}`);
    for (const man of ["Vince", "Donnie"]) {
      const onHead = thrown(man, "head");
      const onBody = thrown(man, "body");
      expect(onHead.at, man).toMatchObject({ on: man });
      expect(onBody.at, man).toMatchObject({ on: man });
      const h = mine(onHead.heard, "peanut.leather", onHead.at!.at);
      const b = mine(onBody.heard, "peanut.leather", onBody.at!.at);
      expect(h.map((e) => e.tick), man).toEqual([onHead.at!.tick]);
      expect(b.map((e) => e.tick), man).toEqual([onBody.at!.tick]);
      expect(onHead.heard.filter((e) => e.id === "peanut.head"), man).toEqual([]);
      expect(onBody.at!.at[1], man).toBeLessThan(onHead.at!.at[1]);
      console.log(`MEASURED ${man}: head hit ${onHead.at!.speed.toFixed(2)} m/s peanut.leather gain ${(h[0]!.gain as number).toFixed(3)}; jacket hit ${onBody.at!.speed.toFixed(2)} m/s at height ${onBody.at!.at[1].toFixed(3)} m peanut.leather gain ${(b[0]!.gain as number).toFixed(3)}`);
    }
  });
  it("on Sal's body: one peanut.land on the tick of the hit and no other peanut row: the shop's own from Sal while the shop writes it, this file's at the hit when it does not", { timeout: 120_000 }, () => {
    const sal = thrown("Sal", "body");
    expect(sal.at).toMatchObject({ on: "Sal" });
    const onTick = sal.heard.filter((e) => e.tick === sal.at!.tick);
    expect(onTick.filter((e) => e.id !== "peanut.land")).toEqual([]);
    const shops = onTick.filter((e) => e.source === "Sal");
    console.log(`MEASURED Sal's body: hit at tick ${sal.at!.tick}, ${sal.at!.speed.toFixed(2)} m/s at height ${sal.at!.at[1].toFixed(3)} m; peanut.land rows on that tick: ${onTick.length} (the shop's, source Sal: ${shops.length})`);
    expect(onTick.length).toBe(1);
  });
});
