import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type Thing } from "../src/core/world";
import { stepLiquids } from "../src/scenes/table/glass";
import { mouthOf } from "../src/scenes/table/peanut";
import { lostByLean, mouthPointOf, stepPours } from "../src/scenes/table/pour";
import { hold } from "../src/scenes/table/queries";
import { makeThing } from "../src/scenes/table/things";
import { createSound } from "../src/sound/index";
import { placeOf } from "../src/sound/places";
import { FakeAudio, FakePanner } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { POUR, POUR_KEY, stepActivities, stepPour } from "../src/sound/things";

const clock = clockNumbers();
const holdTicks = Math.round(POUR.holdSeconds * clock.tickHz);
const source = (t: Thing) => `thing:${t.id}`;
const tip = (t: Thing, down: boolean) => { t.q = down ? [0, 0, 1, 0] : [0, 0, 0, 1]; };

// Table holds and imposed poses; the liquid, sip, short and audio rows all come from production steps.
const pair = () => {
  const world = emptyWorld(config, config.seed, "live");
  const ctx: Ctx = { config, clock, random: createRandom(config.seed) };
  const { things } = world;
  const a = makeThing(things, "whiskey_bottle", [-0.22, 1.15, 0.35], { data: { fill: 0.5 } });
  const b = makeThing(things, "beer_bottle", [0.22, 1.15, 0.35], { data: { fill: 0.5, sealed: false } });
  expect(hold(things, a.id, "left", { p: a.p, q: a.q })).toBe(true);
  expect(hold(things, b.id, "right", { p: b.p, q: b.q })).toBe(true);
  const step = (...flow: Thing[]) => {
    world.tick++;
    things.happened.length = 0;
    for (const bottle of [a, b]) tip(bottle, flow.includes(bottle));
    stepLiquids(things, lostByLean);
    stepPours(things, world.tick, clock.tickHz, world);
    for (const bottle of [a, b]) expect(bottle.data.pourTick === world.tick).toBe(flow.includes(bottle));
    stepPour(world, ctx);
    stepActivities(world, ctx);
    return world.tick;
  };
  const dry = (ticks: number) => { for (let i = 0; i < ticks; i++) step(); };
  const glass = () => {
    tip(a, true);
    const [x, , z] = mouthPointOf(a);
    makeThing(things, "glass", [x, 0.8, z], { data: { fill: 0 } });
    for (let i = 0; i < 6; i++) step(a);
  };
  return { world, a, b, step, dry, glass, rows: world.sound.events };
};

describe("B16107: one live stream follows the held bottle actually pouring", () => {
  it("moves the original live player panner to the other bottle and tracks it without another row", async () => {
    const { world, a, b, step, rows } = pair();
    const audio = new FakeAudio();
    const site = madeUpSite({ sounds: [POUR_KEY] });
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    const { loader, player } = sound.parts();
    if (!loader || !player) throw new Error("Missing live player");
    await loader.idle();
    await player.resume();
    const draw = (t: Thing) => { step(t); audio.advance(1 / clock.tickHz); player.sync(world); };
    const before = audio.made.length;
    draw(a);
    const pan = audio.made.slice(before).find((n): n is FakePanner => n instanceof FakePanner);
    expect(pan?.at).toEqual(a.p);
    const starts = audio.starts.length;
    draw(b);
    expect(pan?.at).toEqual(b.p);
    b.p[0] += 0.035;
    draw(b);
    expect(pan?.at).toEqual(b.p);
    expect(audio.starts).toHaveLength(starts);
    expect(rows).toHaveLength(2);
  });

  for (const reverse of [false, true]) {
    it(`hands off ${reverse ? "right to left" : "left to right"} inside the hold without a restart`, () => {
      const { a, b, step, dry, rows, world } = pair();
      const [first, second] = reverse ? [b, a] as const : [a, b] as const;
      const start = step(first);
      dry(reverse ? 0 : holdTicks - 2);
      const handoff = step(second);
      const at = [...second.p];
      second.p[0] += 0.04;
      const last = step(second);
      dry(holdTicks);
      expect(rows.map(r => [r.tick, r.action, r.id])).toEqual([
        [start, "play", POUR_KEY], [handoff, "set", POUR_KEY],
        [last + holdTicks, "stop", POUR_KEY], [last + holdTicks, "play", "pour.end"],
      ]);
      expect(rows[0]).toMatchObject({ source: source(first), key: POUR_KEY });
      expect(rows[1]).toMatchObject({ source: source(second), at, key: POUR_KEY, loop: true, gain: rows[0]!.gain, rate: rows[0]!.rate });
      expect(placeOf(rows[1]!.source, world, config)).toEqual(second.p);
      expect(rows[3]).toMatchObject({ source: source(second), at: second.p });
    });
  }

  it("keeps the pouring owner across overlap, then switches once when only the other runs", () => {
    const { a, b, step, rows } = pair();
    const start = step(b);
    step(a, b);
    step(a, b);
    const change = step(a);
    step(a);
    expect(rows.map(r => [r.tick, r.action, r.source])).toEqual([[start, "play", source(b)], [change, "set", source(a)]]);
  });

  it("does not re-place the same bottle after a pause or take ownership from a sip", () => {
    const { a, b, step, dry, rows, world } = pair();
    step(a);
    dry(3);
    step(a);
    tip(b, true);
    const mouth = mouthOf(world), top = mouthPointOf(b);
    b.p = [b.p[0] + mouth[0] - top[0], b.p[1] + mouth[1] - top[1], b.p[2] + mouth[2] - top[2]];
    expect(step(b)).toBe(b.data.sipTick);
    dry(holdTicks);
    expect(rows.filter(r => r.id.startsWith("pour.")).map(r => [r.action, r.source])).toEqual([
      ["play", source(a)], ["stop", null], ["play", source(a)],
    ]);
  });

  it("a short splash ends its own stream without pour.end", () => {
    const { glass, dry, rows } = pair();
    glass();
    dry(holdTicks);
    expect(rows.map(r => [r.action, r.id])).toEqual([["play", POUR_KEY], ["stop", POUR_KEY], ["play", "pour.short"]]);
  });

  it("keeps the second vessel's glug at its glass and ends once", () => {
    const { a, b, step, dry, rows, world } = pair();
    step(a);
    tip(b, true);
    const [x, , z] = mouthPointOf(b);
    makeThing(world.things, "glass", [x, 0.8, z], { data: { fill: 0 } });
    for (let i = 0; i < 45; i++) step(b);
    dry(holdTicks);
    const glugs = rows.filter(r => r.id === "pour.glug");
    expect(glugs).toHaveLength(1);
    expect(glugs[0]!.at?.[0]).toBeCloseTo(x, 6);
    expect(rows.filter(r => r.id === "pour.end").map(r => r.source)).toEqual([source(b)]);
  });

  it("the first bottle's late short cue cannot consume the second bottle's end", () => {
    const { glass, b, step, dry, rows, world } = pair();
    glass();
    const short = world.tick + holdTicks;
    const change = step(b);
    dry(holdTicks);
    expect(rows.map(r => [r.tick, r.action, r.id])).toEqual([
      [1, "play", POUR_KEY], [change, "set", POUR_KEY], [short, "play", "pour.short"],
      [change + holdTicks, "stop", POUR_KEY], [change + holdTicks, "play", "pour.end"],
    ]);
    expect(rows.at(-1)?.source).toBe(source(b));
  });
});
