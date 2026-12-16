// WHAT THE TABLE SAYS, HEARD: THE POUR INTO A GLASS, THE GLASS RUN OVER, TWO GLASSES THAT MEET (the lead's B8051 and
// B8073; the sound builder, Dec 15, 2026).
//
// tests/sound.activity.test.ts holds the listener with rows made up by hand. Here the rows are the table's OWN
// (src/scenes/table/pour.ts and drinks.ts): a whole night of the game, the whiskey bottle or a glass held as the
// table's own hold and carry hold it, and the sound system of the night answering. Nothing is written to
// world.things.happened by this file.
//
// WHAT IS ASKED: the bottle leant over the player's glass sounds pour.glug ONCE, on the tick the table says
// pour.own, at the glass's rim; run over, pour.overflow ONCE on the tick of pour.overfill. Two glasses brought
// together sound glass.clink ONCE a meeting (the lead's B8073: "a physical contact only fires each clink once").
//
// The stream (pour.stream) lasts as long as drink leaves the bottle's mouth, not only while its level falls.
//
// THE TWO CHAINS: the pour is a whole night of the game (startNight; every system), the bottle held by the table's
// own hold and carry. The clink is the table's system and the sound's system on one world, the hands' slice set as
// tests/table.drinks.test.ts sets it (the table reads what the hands hold from it; in a whole night the hands'
// system writes that slice from a controller, and no controller is here).
//
// WHAT THIS DOES NOT SHOW: a hand of the hands' own system; how any of it sounds. Asserted by ticks; MEASURED in
// Node. A real headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type SoundEvent, type Thing, type Vec3, type World } from "../src/core/world";
import { CLINK, carry, hold, kindOf, makeThing, mouthPointOf, rimOf, system as tableSystem, vesselGap } from "../src/scenes/table";
import { createSoundSystem } from "../src/sound/system";
import { POUR, cueOf } from "../src/sound/things";

const hz = config.clock.tickHz;
const deg = (d: number) => (d * Math.PI) / 180;
/** A turn of `rad` about the room's x: with a minus the vessel's top leans away from the player. */
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
const UPRIGHT: Quat = [0, 0, 0, 1];
const HIGH: Vec3 = [0.0, 1.25, 0.75];
const add = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

const aNight = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  for (let t = 0; t < 300; t++) night.engine.step(1);
  const world = (): World => night.engine.world;
  const said: { tick: number; cue: string; id: string }[] = [];
  const whats: { tick: number; what: string; id: string }[] = [];
  /** One tick: the things in `held` carried to their poses, the hands' slice told what they hold (drinks.ts reads it). */
  const step = (held: Partial<Record<HandSide, { id: string; p: Vec3; q: Quat }>> = {}) => {
    for (const side of ["left", "right"] as const) {
      const h = held[side];
      if (!h) continue;
      carry(world().things, h.id, side, { p: h.p, q: h.q });
      world().hands[side].holds = h.id;
    }
    const tick = world().tick;
    night.engine.step(1);
    for (const r of world().things.happened) {
      const cue = cueOf(r);
      if (cue !== null) said.push({ tick, cue, id: r.id });
      else if (r.what !== "spill") whats.push({ tick, what: r.what, id: r.id });
    }
    return tick;
  };
  const thing = (id: string): Thing => world().things.list.find((t) => t.id === id) as Thing;
  const sounds = (...ids: string[]): SoundEvent[] => world().sound.events.filter((e) => ids.includes(e.id) && e.action === "play");
  return { night, world, step, said, whats, thing, sounds };
};
/** From the grip's place to the point `of` of thing `id` held at this turn: read off a night of its own. */
const fromGrip = (id: string, q: Quat, of: (t: Thing) => Vec3, make?: string): Vec3 => {
  const n = aNight();
  if (make) makeThing(n.world().things, make, HIGH, { id, data: { fill: 0 } });
  const t = n.thing(id);
  expect(hold(n.world().things, id, "right", { p: HIGH, q: UPRIGHT }), `the hand takes ${id}`).toBe(true);
  for (let i = 0; i < 10; i++) n.step({ right: { id, p: HIGH, q: UPRIGHT } });
  for (let i = 0; i < 3; i++) n.step({ right: { id, p: HIGH, q } });
  return sub(of(t), HIGH);
};

describe("the table's pour, heard (pour.own, pour.overfill)", () => {
  it("the whiskey bottle leant over the player's glass: one pour.glug on the tick of pour.own at the rim; leant further till it runs over: one pour.overflow on the tick of pour.overfill; one stream from the first tick drink leaves the mouth to POUR.holdSeconds after the last, and the pour's end there", () => {
    const off82 = fromGrip("whiskey_bottle", lean(-deg(82)), (t) => mouthPointOf(t));
    const off100 = fromGrip("whiskey_bottle", lean(-deg(100)), (t) => mouthPointOf(t));
    const n = aNight();
    const glass = n.thing("glass.You");
    const rim = rimOf(glass);
    const mouth: Vec3 = [rim[0], rim[1] + 0.08, rim[2]];
    expect(hold(n.world().things, "whiskey_bottle", "right", { p: HIGH, q: UPRIGHT })).toBe(true);
    for (let i = 0; i < 20; i++) n.step({ right: { id: "whiskey_bottle", p: HIGH, q: UPRIGHT } });
    const from = n.world().sound.events.length;
    const bottle = n.thing("whiskey_bottle");
    const ran: number[] = [];
    const go = (ticks: number, p: Vec3, q: Quat) => {
      for (let i = 0; i < ticks; i++) {
        const tick = n.step({ right: { id: "whiskey_bottle", p, q } });
        if (bottle.data.pourTick === tick) ran.push(tick);
      }
    };
    go(60, sub(mouth, off82), lean(-deg(82)));
    go(420, sub(mouth, off100), lean(-deg(100)));
    go(120, HIGH, UPRIGHT);
    const rows = n.world().sound.events.slice(from).filter((e) => e.id.startsWith("pour."));
    const glug = rows.filter((e) => e.id === "pour.glug");
    const over = rows.filter((e) => e.id === "pour.overflow");
    const own = n.said.filter((s) => s.cue === "pour.own");
    const full = n.said.filter((s) => s.cue === "pour.overfill");
    console.log(`MEASURED the table said: ${n.said.map((s) => `${s.tick} ${s.cue} ${s.id}`).join("; ")}. The sound wrote: ${rows.map((e) => `${e.tick} ${e.action} ${e.id}`).join("; ")}. pour.glug at (${glug[0]?.at?.map((v) => v.toFixed(3)).join(", ")}), the rim (${rim.map((v) => v.toFixed(3)).join(", ")}).`);
    expect(own.length, "pour.own rows of the table").toBe(1);
    expect(full.length, "pour.overfill rows of the table").toBe(1);
    expect(glug.map((e) => `${e.tick} ${e.action}`)).toEqual([`${own[0]!.tick} play`]);
    expect(over.map((e) => `${e.tick} ${e.action}`)).toEqual([`${full[0]!.tick} play`]);
    expect(Math.hypot(...sub(glug[0]!.at as Vec3, rim)), "pour.glug against the rim, metres").toBeLessThan(1e-9);
    expect(Math.hypot(...sub(over[0]!.at as Vec3, rim)), "pour.overflow against the rim, metres").toBeLessThan(1e-9);
    // The stream: one voice over the whole pour.
    const first = ran[0]!;
    const last = ran[ran.length - 1]!;
    expect(ran.length, "ticks drink left the mouth, running").toBe(last - first + 1);
    expect(ran.length, "the bottle runs dry before it is stood up").toBeGreaterThan(250);
    const stream = rows.filter((e) => e.id === "pour.stream" || e.id === "pour.end").map((e) => `${e.tick} ${e.action} ${e.id}`);
    const stop = last + Math.round(POUR.holdSeconds * hz);
    console.log(`MEASURED drink left the mouth on ${ran.length} ticks running, ${first} to ${last}; the stream: ${stream.join("; ")}.`);
    expect(stream).toEqual([`${first} play pour.stream`, `${stop} stop pour.stream`, `${stop} play pour.end`]);
  });
});

/** The table's system and the sound's on one world; the hands' slice is set by `grip`. */
const twoSystems = () => {
  const clock = clockNumbers();
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem({ gameSounds: false });
  tableSystem.init(world, ctx);
  sound.init?.(world, ctx);
  let tick = 0;
  const said: { tick: number; cue: string; id: string }[] = [];
  const whats: { tick: number; what: string; id: string }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      const inputs = stillInputs(tick, config);
      tableSystem.step(world, inputs, tick, ctx);
      for (const r of world.things.happened) {
        const cue = cueOf(r);
        if (cue !== null) said.push({ tick, cue, id: r.id });
        else if (r.what !== "spill") whats.push({ tick, what: r.what, id: r.id });
      }
      sound.step(world, inputs, tick, ctx);
    }
  };
  const grip = (side: HandSide, id: string, wrist: Vec3, q: Quat = UPRIGHT) => {
    world.hands[side].wrist = { p: [wrist[0], wrist[1], wrist[2]], q };
    world.hands[side].pinch = 1;
    world.hands[side].holds = id;
  };
  const thing = (id: string): Thing => world.things.list.find((t) => t.id === id) as Thing;
  const clinks = (): SoundEvent[] => world.sound.events.filter((e) => e.id === "glass.clink");
  return { world, step, grip, thing, said, whats, clinks };
};
/** From the wrist to the middle of glass `id` held upright in the hand `side`: read off a world of its own. */
const fromWrist = (id: string, side: HandSide, make: boolean): Vec3 => {
  const n = twoSystems();
  n.step(2);
  if (make) makeThing(n.world.things, "glass", [side === "left" ? -0.3 : 0.3, 1.1, 0.6], { id, data: { fill: 0 } });
  n.grip(side, id, HIGH);
  n.step(20);
  const t = n.thing(id);
  expect(t.heldBy, `${id} is in the ${side} hand`).toBe(side);
  return sub(t.p as Vec3, HIGH);
};

describe("the table's clink, heard once a meeting (B8073)", () => {
  it("two glasses in his two hands closed at 0.3 m/s, held together a second, parted and met again: one glass.clink a meeting, on the tick the table says it", () => {
    const offR = fromWrist("glass.You", "right", false);
    const offL = fromWrist("glass.t1", "left", true);
    const n = twoSystems();
    n.step(2);
    makeThing(n.world.things, "glass", [-0.3, 1.1, 0.6], { id: "glass.t1", data: { fill: 0.5 } });
    const mine = n.thing("glass.You");
    const other = n.thing("glass.t1");
    const r = kindOf("glass").size[0] / 2;
    const y = 1.1;
    const put = (gap: number, ticks = 1) => {
      n.grip("right", mine.id, sub([r + gap / 2, y, 0.6], offR));
      n.grip("left", other.id, sub([-r - gap / 2, y, 0.6], offL));
      n.step(ticks);
    };
    put(0.1, 20);
    expect([mine.heldBy, other.heldBy]).toEqual(["right", "left"]);
    expect(Math.abs(vesselGap(mine, other) - 0.1), "the gap read against the gap asked, metres").toBeLessThan(1e-6);
    const per = 0.3 / hz;
    for (let g = 0.1; g > 0.0005; ) put((g = Math.max(0, g - per)));
    put(0, 60);
    const first = n.clinks().map((e) => e.tick);
    put(0.05, 10);
    for (let g = 0.05; g > 0.0005; ) put((g = Math.max(0, g - per)));
    put(0, 60);
    const all = n.clinks();
    const table = n.said.filter((s) => s.cue === "glass.clink");
    const others = n.whats.filter((w) => w.id === mine.id || w.id === other.id);
    console.log(`MEASURED two held glasses, touch at ${CLINK.touchM * 1000} mm: the table said glass.clink on ticks ${table.map((c) => c.tick).join(", ")}; its other rows of the two glasses: ${others.length ? others.map((w) => `${w.tick} ${w.what} ${w.id}`).join("; ") : "none"}. The sound wrote glass.clink on ticks ${all.map((e) => `${e.tick} ${e.action}`).join(", ")}, gains ${all.map((e) => e.gain).join(", ")}.`);
    expect(table.length, "glass.clink rows of the table").toBe(2);
    expect(first, "after the first meeting and a second held together").toEqual([table[0]!.tick]);
    expect(all.map((e) => `${e.tick} ${e.action}`), "after the second meeting").toEqual(table.map((c) => `${c.tick} play`));
  });

  it("a held glass brought against a man's glass standing on the felt at 0.3 m/s and held against it for two seconds: one glass.clink, whatever else the table says of the touch", () => {
    const offR = fromWrist("glass.You", "right", false);
    const n = twoSystems();
    n.step(2);
    const mine = n.thing("glass.You");
    const his = n.thing("glass.Vince");
    expect(his, "Vince's glass").toBeDefined();
    const r = kindOf("glass").size[0] / 2;
    const to: Vec3 = [his.p[0], his.p[1], his.p[2]];
    // From the player's side (more z) toward it, along z, at its own height.
    const put = (gap: number, ticks = 1) => {
      n.grip("right", mine.id, sub([to[0], to[1], to[2] + 2 * r + gap], offR));
      n.step(ticks);
    };
    put(0.1, 20);
    expect(mine.heldBy).toBe("right");
    const gapWas = vesselGap(mine, his);
    const per = 0.3 / hz;
    for (let g = 0.1; g > 0.0005; ) put((g = Math.max(0, g - per)));
    put(0, 120);
    const all = n.clinks();
    const table = n.said.filter((s) => s.cue === "glass.clink");
    const others = n.whats.filter((w) => w.id === mine.id || w.id === his.id);
    console.log(`MEASURED a held glass against glass.Vince on the felt (gap ${gapWas.toFixed(4)} m before): the table said glass.clink on ticks ${table.map((c) => c.tick).join(", ")}; its other rows of the two: ${others.length ? others.map((w) => `${w.tick} ${w.what} ${w.id}`).join("; ") : "none"}; Vince's glass moved ${(Math.hypot(...sub(his.p as Vec3, to)) * 1000).toFixed(1)} mm. The sound wrote glass.clink on ticks ${all.map((e) => `${e.tick} ${e.action}`).join(", ")}.`);
    expect(table.length, "glass.clink rows of the table").toBe(1);
    expect(all.map((e) => `${e.tick} ${e.action}`)).toEqual([`${table[0]!.tick} play`]);
  });
});
