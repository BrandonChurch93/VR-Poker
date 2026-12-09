// MONEY LET GO THAT LANDS ON THE FELT SOUNDS (the lead's B3282 and B3724 (3), Dec 8, 2026: "by its name it is
// for money let go that lands on the felt, once a landing, the force from the landing's speed; a row red
// first that it is called once").
//
// The sound is the bought piece money.drop (src/sound, the sound's owner's; STATED by him: the call is
// `sounding(world, ctx, { id: "money.drop", at, speed })`, 1.0 m/s is full force). The table says a landing
// as a row of world.things.happened ("landed", on "felt", the speed it came down at); the sound's row is read
// in world.sound.events. Money: the roll, a banded stack and a loose bill.
//
// The table's own step in Node; the hand is set as a test sets it (a wrist, what is held). MEASURED in Node;
// Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, TABLE, kindOf, makeThing, system } from "../src/scenes/table";
import { forceOfSpeed, gainOfForce } from "../src/sound/log";
import { trimDbOf } from "../src/sound/levels";
import { TUNING } from "../src/sound/tuning";

const clock = clockNumbers();
const hz = clock.tickHz;
const ID = "money.drop";
const Y = TABLE.feltY;
type Landing = { tick: number; at: Vec3; speed: number };
type Sound = { tick: number; at: Vec3 | null; gain: number };
/**
 * The player's thing of `kind` (a bill is made: none lies on the table at the start) is taken in the right
 * hand eight ticks of travel behind `from`, carried to `from` at `v` and let go there; then 300 ticks.
 */
const letGo = (kind: string, from: Vec3, v: Vec3) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const landings: Landing[] = [];
  const others: Landing[] = [];
  const step = (n = 1) => {
    for (let i = 0; i < n; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) {
        if (h.what !== "landed" || h.on !== "felt" || !(h.speed > 0)) continue;
        (h.id === t?.id ? landings : others).push({ tick, at: [h.at[0], h.at[1], h.at[2]], speed: h.speed });
      }
    }
  };
  let t: Thing | undefined;
  step(3);
  t = world.things.list.find((g) => g.kind === kind && g.owner === "You") ?? makeThing(world.things, kind, [0.1, Y + kindOf(kind).size[1] / 2, 0.35], { owner: "You" });
  const o = HAND.gripOffset;
  const back = 8;
  const hand = world.hands.right;
  hand.wrist = { p: [from[0] - o[0] - (v[0] / hz) * back, from[1] - o[1] - (v[1] / hz) * back, from[2] - o[2] - (v[2] / hz) * back], q: [0, 0, 0, 1] };
  hand.pinch = 1;
  hand.holds = t.id;
  step(20);
  for (let i = 0; i < back; i++) {
    hand.wrist = { p: [hand.wrist.p[0] + v[0] / hz, hand.wrist.p[1] + v[1] / hz, hand.wrist.p[2] + v[2] / hz], q: [0, 0, 0, 1] };
    step(1);
  }
  hand.pinch = 0;
  hand.holds = null;
  step(300);
  const sounds: Sound[] = world.sound.events.filter((e) => e.id === ID).map((e) => ({ tick: e.tick, at: e.at ? [e.at[0], e.at[1], e.at[2]] : null, gain: e.gain }));
  return { landings, others, sounds, kind };
};
const OVER: [string, Vec3, Vec3][] = [100, 200, 400].map((mm): [string, Vec3, Vec3] => [`let go at rest ${mm} mm over the felt`, [0, Y + mm / 1000, 0.1], [0, 0, 0]]);
const TOSSED: [string, Vec3, Vec3] = ["tossed at 3 m/s from 0.25 m over the felt toward the middle", [0.1, Y + 0.25, 0.45], [-0.3, -0.6, -2.91]];
const MONEY = ["roll", "stack", "bill"] as const;
const db = (g: number) => 20 * Math.log10(g);

describe("money let go that lands on the felt sounds (B3282, B3724 (3))", () => {
  it("once a landing: the player's roll, a banded stack and a loose bill let go at rest 100, 200 and 400 mm over the felt and tossed at 3 m/s; every landing said on the felt has one money.drop on its tick at its place, and there is no other", () => {
    const lines: string[] = [];
    let landingsInAll = 0;
    let mostOnATick = 0;
    for (const kind of MONEY) {
      for (const [said, from, v] of [...OVER, TOSSED]) {
        const got = letGo(kind, from, v);
        landingsInAll += got.landings.length;
        const perTick = new Map<number, number>();
        for (const l of got.landings) perTick.set(l.tick, (perTick.get(l.tick) ?? 0) + 1);
        for (const n of perTick.values()) mostOnATick = Math.max(mostOnATick, n);
        lines.push(`${kind} ${said}: landings said on the felt ${got.landings.length} (${got.landings.map((l) => `tick ${l.tick}, ${l.speed.toFixed(2)} m/s`).join("; ")}); money.drop rows ${got.sounds.length} (${got.sounds.map((s) => `tick ${s.tick}, gain ${s.gain.toFixed(3)}`).join("; ")})`);
        expect(got.landings.length, `${kind} ${said}: landings said on the felt`).toBeGreaterThan(0);
        expect(got.sounds.length, `${kind} ${said}: money.drop rows against ${got.landings.length} landings`).toBe(got.landings.length);
        got.landings.forEach((l, k) => {
          const s = got.sounds[k]!;
          expect(s.tick, `${kind} ${said}: the tick of the sound of landing ${k}`).toBe(l.tick);
          expect(s.at, `${kind} ${said}: the place of the sound of landing ${k}`).toEqual(l.at);
        });
      }
    }
    console.log(`MEASURED money let go that lands on the felt (${landingsInAll} landings in 12 let-goes, the most on one tick ${mostOnATick}):\n  ${lines.join("\n  ")}`);
  }, 60000);
  it("the force is from the landing's speed: each money.drop's level is the level of that speed's force (1.0 m/s is full force) within the seeded spread, and a stack let go 30 mm over the felt sounds under one let go from 400 mm", () => {
    const lines: string[] = [];
    const trim = trimDbOf(ID, config.mix);
    const level = (kind: string, said: string, from: Vec3, v: Vec3): number => {
      const got = letGo(kind, from, v);
      expect(got.sounds.length, `${kind} ${said}: money.drop rows`).toBeGreaterThan(0);
      expect(got.sounds.length, `${kind} ${said}: money.drop rows against landings`).toBe(got.landings.length);
      got.landings.forEach((l, k) => {
        const plain = gainOfForce(forceOfSpeed(ID, l.speed));
        const low = Math.min(1, plain * Math.pow(10, (trim - TUNING.levelSpreadDb) / 20));
        const high = Math.min(1, plain * Math.pow(10, (trim + TUNING.levelSpreadDb) / 20));
        const g = got.sounds[k]!.gain;
        lines.push(`${kind} ${said}: landed at ${l.speed.toFixed(2)} m/s, force ${forceOfSpeed(ID, l.speed).toFixed(2)}, level ${db(g).toFixed(2)} dB (the force's ${db(plain).toFixed(2)} dB, trim ${trim.toFixed(2)} dB, spread ${TUNING.levelSpreadDb} dB)`);
        expect(g, `${kind} ${said}: the level, no lower than the force's less the spread`).toBeGreaterThanOrEqual(low - 1e-6);
        expect(g, `${kind} ${said}: the level, no higher than the force's and the spread`).toBeLessThanOrEqual(high + 1e-6);
      });
      return got.sounds[0]!.gain;
    };
    const soft = level("stack", "let go at rest 30 mm over the felt", [0, Y + 0.03, 0.1], [0, 0, 0]);
    const hard = level("stack", "let go at rest 400 mm over the felt", [0, Y + 0.4, 0.1], [0, 0, 0]);
    level("bill", "let go at rest 30 mm over the felt", [0, Y + 0.03, 0.1], [0, 0, 0]);
    level("roll", "let go at rest 100 mm over the felt", [0, Y + 0.1, 0.1], [0, 0, 0]);
    console.log(`MEASURED the level of money.drop by the landing's speed:\n  ${lines.join("\n  ")}`);
    expect(soft, "a stack from 30 mm against one from 400 mm").toBeLessThan(hard);
  }, 60000);
  it("nothing else sounds it: the keys let go 200 mm over the felt land and make no money.drop, and a table nobody touches makes none in 300 ticks", () => {
    const keys = letGo("keys", [0, Y + 0.2, 0.1], [0, 0, 0]);
    console.log(`MEASURED: the keys let go 200 mm over the felt: landings said on the felt ${keys.landings.length}, money.drop rows ${keys.sounds.length}`);
    expect(keys.landings.length, "the keys' landings said on the felt").toBeGreaterThan(0);
    expect(keys.sounds.length, "money.drop rows for the keys").toBe(0);
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);
    for (let tick = 0; tick < 300; tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
    }
    expect(world.sound.events.filter((e) => e.id === ID).length, "money.drop rows on a table nobody touches").toBe(0);
  }, 60000);
});
