// THE SHUFFLE SOUNDS AS SAL'S HANDS DO IT (stepShuffle of src/sound/system.ts; the sound builder, Dec 15, 2026).
//
// The list holds cards.riffle ("Sal shuffles before every deal") and cards.overhand ("now and then in place of the
// riffle"). The men draw which shuffle his hands do on the puppet step the action starts, up to one puppet step after
// the game says `shuffle_started`. The sound waits for that step and starts on the tick his hands start:
// cards.overhand for the men's variant 1 ("overhand strips"), cards.riffle for the other two, and the riffle where no
// man takes the shuffle up. Asserted by ticks. MEASURED in Node; how it sounds, and a headset: UNKNOWN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type Ctx, type SoundEvent, type System, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { SOUND } from "../src/sound/book";
import { PLAYED_AHEAD, loadRank } from "../src/sound/loader";
import { rankedOf } from "../src/sound/log";
import { OVERHAND_VARIANT, createSoundSystem, soundOfHappening, stepShuffle } from "../src/sound/system";

const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const SAID = { kind: "shuffle_started", tick: 0, hand: 1 } as unknown as GameEvent;
const fresh = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  return { world, ctx };
};
/** Steps the reading alone over ticks `from` to `to`: the game says the shuffle on `from`; Sal's state is set by `sal(tick)`. */
const heard = (from: number, to: number, sal: (tick: number, world: World) => void): string[] => {
  const { world, ctx } = fresh();
  const out: string[] = [];
  for (let tick = from; tick <= to; tick++) {
    world.tick = tick;
    world.game.happenings = tick === from ? [SAID] : [];
    sal(tick, world);
    const row = stepShuffle(world, ctx);
    if (row) out.push(`${row.tick} ${row.id} ${row.source}`);
  }
  expect(world.sound.events.length).toBe(out.length);
  return out;
};
/** Sal's shuffle of this variant, begun on `since`, as the men's engine writes it on the step before. */
const shuffles = (variant: number, since: number) => (tick: number, world: World) => {
  if (tick >= since - 1) Object.assign(world.men.Sal, { action: "shuffle", variant, actionSince: since, actionUntil: since + 228 });
};

/** A night with the sound system given; every shuffle the game said and every start of Sal's `shuffle`, by tick. */
const night = (seed: number, ticks: number, men: boolean, sound: System = createSoundSystem()) => {
  const said: number[] = [];
  const starts: { since: number; variant: number }[] = [];
  const rec: System = {
    name: "test.rec",
    slot: "room",
    init() {},
    step(world, _inputs, tick) {
      if (world.game.happenings.some((e) => e.kind === "shuffle_started")) said.push(tick);
      const s = world.men.Sal;
      if (s.action === "shuffle" && s.actionSince === tick) starts.push({ since: tick, variant: s.variant });
    },
  };
  const systems = makeSystems().systems.flatMap((s) => (s.slot === "sound" ? [sound] : s.slot === "room" ? [rec, s] : s.slot === "men" && !men ? [] : [s]));
  const world = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: true }).step(ticks);
  const rows = (world.sound.events as SoundEvent[]).filter((e) => e.id === "cards.riffle" || e.id === "cards.overhand");
  return { said, starts, rows };
};

describe("the shuffle sounds as Sal's hands do it (stepShuffle, src/sound/system.ts)", () => {
  it("names two sounds of the list with kept takes; cards.overhand left the plan and goes ahead at rank 3; one puppet step is 4 ticks; the men's variant 1 is the overhand", () => {
    expect(K).toBe(4);
    expect(OVERHAND_VARIANT).toBe(1);
    // The men's own file, read: variant 1 of `shuffle` is the strips. If its order changes, this says so.
    const actions = readFileSync("src/scenes/sal/puppet/actions.ts", "utf8");
    const at = actions.indexOf("\n  shuffle: {");
    expect(at).toBeGreaterThan(0);
    const body = actions.slice(at, actions.indexOf("\n  },", at));
    expect(body).toMatch(/variants: 3,/);
    expect(body).toContain("// v0 riffles, v1 overhand strips, v2 two long cuts");
    for (const id of ["cards.riffle", "cards.overhand"]) expect(SOUND.get(id), id).toBeTruthy();
    expect([rankedOf("cards.riffle").length, rankedOf("cards.overhand").length]).toEqual([2, 1]);
    expect(soundOfHappening(SAID)).toMatchObject({ id: "cards.riffle", source: "seat:Sal" });
    const planned = (JSON.parse(readFileSync("src/sound/plan.json", "utf8")) as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(planned).not.toContain("cards.overhand");
    expect(PLAYED_AHEAD.slice(0, 2)).toEqual(["cards.riffle", "cards.overhand"]);
    expect(loadRank("cards.overhand", "sound")).toEqual({ stage: "button", rank: 3, ahead: true });
  });

  it("the reading alone: one row, on the tick his hands start, 1 to 4 ticks after the game says it; the strips sound cards.overhand, the riffles and the long cuts cards.riffle", () => {
    for (const wait of [1, 2, 3, 4]) {
      expect(heard(100, 120, shuffles(1, 100 + wait)), `strips, ${wait}`).toEqual([`${100 + wait} cards.overhand seat:Sal`]);
      expect(heard(100, 120, shuffles(0, 100 + wait)), `riffles, ${wait}`).toEqual([`${100 + wait} cards.riffle seat:Sal`]);
      expect(heard(100, 120, shuffles(2, 100 + wait)), `cuts, ${wait}`).toEqual([`${100 + wait} cards.riffle seat:Sal`]);
    }
    // His hands were already at it when the sound heard the game (begun on the very tick, or up to a puppet step before): at once.
    expect(heard(100, 120, shuffles(1, 100))).toEqual(["100 cards.overhand seat:Sal"]);
    expect(heard(100, 120, shuffles(1, 97))).toEqual(["100 cards.overhand seat:Sal"]);
  });

  it("the reading alone: where no man takes the shuffle up within one puppet step the riffle is written then, once; an old shuffle of his, another action and another man's shuffle are not it; nothing said, nothing written", () => {
    const idle = () => {};
    expect(heard(100, 120, idle)).toEqual([`${100 + K} cards.riffle seat:Sal`]);
    // A shuffle of the hand before (begun long ago) is not this one, strips or not.
    expect(heard(100, 120, (_t, w) => Object.assign(w.men.Sal, { action: "shuffle", variant: 1, actionSince: 100 - K - 1, actionUntil: 300 }))).toEqual([`${100 + K} cards.riffle seat:Sal`]);
    expect(heard(100, 120, (t, w) => t >= 101 && Object.assign(w.men.Sal, { action: "deal", variant: 1, actionSince: 102, actionUntil: 300 }))).toEqual([`${100 + K} cards.riffle seat:Sal`]);
    expect(heard(100, 120, (t, w) => t >= 101 && Object.assign(w.men.Vince, { action: "shuffle", variant: 1, actionSince: 102, actionUntil: 300 }))).toEqual([`${100 + K} cards.riffle seat:Sal`]);
    // He starts too late (past one puppet step): the riffle was written at the end of the wait, and his late start adds none.
    expect(heard(100, 120, shuffles(1, 100 + K + 3))).toEqual([`${100 + K} cards.riffle seat:Sal`]);
    // Nothing said.
    const { world, ctx } = fresh();
    Object.assign(world.men.Sal, { action: "shuffle", variant: 1, actionSince: 0, actionUntil: 228 });
    for (let tick = 0; tick < 20; tick++) {
      world.tick = tick;
      expect(stepShuffle(world, ctx)).toBeNull();
    }
    expect(world.sound.events).toEqual([]);
  });

  it("a played night (seed 3, 23,000 ticks): five shuffles, each sounded once on the tick Sal's hands start, 1 to 4 ticks after the game says it; the fourth is the strips and sounds cards.overhand", () => {
    const n = night(3, 23000, true);
    // [3855, 7904, 11837, 16669, 22332] until the joiner's stage 72b62091351e (Dec 15, 2026): the night moved from its
    // second hand on (STATED by the joiner: the dealer pushes the pot on `pot_pushed`); MEASURED the same on the bare stage.
    expect(n.said).toEqual([3855, 7922, 11872, 16724, 22387]);
    // The hands' starts moved with it, and the strips (variant 1) are now his fourth shuffle, not his fifth:
    // [3856/0, 7908/2, 11840/0, 16672/2, 22336/1] before.
    expect(n.starts).toEqual([{ since: 3856, variant: 0 }, { since: 7924, variant: 2 }, { since: 11876, variant: 0 }, { since: 16728, variant: 1 }, { since: 22388, variant: 2 }]);
    expect(n.rows.map((e) => `${e.tick} ${e.id} ${e.source} ${e.action} ${e.kind}`)).toEqual(n.starts.map((s) => `${s.since} ${s.variant === OVERHAND_VARIANT ? "cards.overhand" : "cards.riffle"} seat:Sal play sound`));
    n.said.forEach((t, i) => {
      expect(n.rows[i].tick - t).toBeGreaterThanOrEqual(1);
      expect(n.rows[i].tick - t).toBeLessThanOrEqual(K);
    });
    console.log(`MEASURED, night.first seed 3, 23,000 ticks: ${n.rows.map((e, i) => `${e.tick} ${e.id} (+${e.tick - n.said[i]}, gain ${e.gain.toFixed(3)})`).join("; ")}`);
  }, 60000);

  it("a night with no men's engine (seed 3, 6,000 ticks): the riffle alone, one puppet step after the game says it; with the game's plain sounds off, no shuffle sounds", () => {
    const n = night(3, 6000, false);
    expect(n.said.length).toBeGreaterThan(0);
    expect(n.starts).toEqual([]);
    expect(n.rows.map((e) => `${e.tick} ${e.id} ${e.source}`)).toEqual(n.said.filter((t) => t + K < 6000).map((t) => `${t + K} cards.riffle seat:Sal`));
    expect(night(3, 6000, true, createSoundSystem({ gameSounds: false })).rows).toEqual([]);
    console.log(`MEASURED, no men, seed 3, 6,000 ticks: said on ${n.said.join(", ")}; ${n.rows.map((e) => `${e.tick} ${e.id}`).join("; ")}`);
  }, 60000);
});
