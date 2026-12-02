// The room (src/scenes/room): what moves, at the tick. Every test steps ticks itself; nothing waits on wall time.
import { describe, expect, it } from "vitest";
import soundList from "../sound/sounds.json";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { ticksPerFrame } from "../src/core/tick";
import { emptyWorld, stillInputs, type Ctx, type Inputs, type System, type Thing, type Vec3, type World } from "../src/core/world";
import {
  CHAIN_THING,
  PRESS,
  RADIO_KEY,
  RADIO_SOURCE,
  SOUND,
  bedGain,
  fanAt,
  fanTurnTicks,
  lamp,
  lampPlaces,
  lampState,
  neonAt,
  neonStutter,
  radioAt,
  radioPlaceInPiece,
  soundPlace,
  system,
  systemAlone,
  ticksOf,
  timing,
} from "../src/scenes/room";

const clock = clockNumbers();
const hz = clock.tickHz;

interface Night {
  world: World;
  ctx: Ctx;
  /** Steps the room `ticks` times. `change` may edit the inputs of a tick, or the world's hands and things, before the room steps. */
  step(ticks?: number, change?: (inputs: Inputs, world: World, tick: number) => void): void;
}
// The nights of this file run the room that writes every row itself (`systemAlone`), so that the fan's tick and the radio's
// pieces can be read in the log. The last block holds the room that is registered beside the sound system (`system`).
const night = (seed: number = config.seed, room: System = systemAlone): Night => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  room.init(world, ctx);
  return {
    world,
    ctx,
    step(ticks = 1, change) {
      for (let i = 0; i < ticks; i++) {
        const tick = world.tick;
        const inputs = stillInputs(tick, config);
        change?.(inputs, world, tick);
        room.step(world, inputs, tick, ctx);
        world.tick = tick + 1;
      }
    },
  };
};
const press = (name: string, at: number) => (inputs: Inputs, _world: World, tick: number) => {
  if (tick === at) inputs.presses.push(name);
};
const sounds = (world: World, id: string) => world.sound.events.filter((e) => e.id === id);
const thing = (p: Vec3, v: Vec3): Thing => ({ id: "peanut.1", kind: "peanut", p, q: [0, 0, 0, 1], v, w: [0, 0, 0], asleep: false, heldBy: null, where: "air", owner: null, data: {} });

describe("the room: what it is given", () => {
  it("is a system of the contract: its name, its slot, a world that is plain data", () => {
    expect(system.name).toBe("room");
    expect(system.slot).toBe("room");
    const n = night();
    n.step(200);
    expect(JSON.parse(JSON.stringify(n.world.room))).toEqual(n.world.room);
  });
  it("names only sounds that are on the sound list, and only the radio's pieces of the config", () => {
    const ids = new Set((soundList.sounds as { id: string }[]).map((s) => s.id));
    for (const id of Object.values(SOUND)) expect(ids.has(id), id).toBe(true);
    expect(config.hands.coreGrips).toContain(CHAIN_THING.replace(".", " "));
    const n = night();
    expect([...n.world.room.radioQueue.order].sort()).toEqual(config.music.radio.map((p) => p.id).sort());
  });
  it("says where each bed sounds from: the fan above, the neon behind the beads, the street at the outside wall, the radio", () => {
    expect(soundPlace(SOUND.fanBed)).toEqual(fanAt);
    expect(soundPlace(SOUND.neonBed)).toEqual(neonAt);
    expect(soundPlace(SOUND.radioBed)).toEqual(radioAt);
    expect(soundPlace(SOUND.roomTone)).toBeNull();
    expect(soundPlace("card.flick")).toBeUndefined();
    const street = soundPlace(SOUND.streetBed) as Vec3;
    const eyeZ = stillInputs(0, config).head.p[2];
    expect(street[2]).toBeGreaterThan(eyeZ); // behind the player
    expect(fanAt[1]).toBeGreaterThan(config.seat.eyeHeightM); // above
    expect(neonAt[2]).toBeLessThan(soundPlace(SOUND.beadsClick)![2]); // behind the beads
  });
});

describe("the fan", () => {
  it("turns at its speed and ticks once a turn, evenly", () => {
    const n = night();
    const turnTicks = fanTurnTicks(hz);
    n.step(turnTicks * 12 + 7);
    const ticks = sounds(n.world, SOUND.fanTick);
    expect(ticks.length).toBe(12);
    const gaps = ticks.slice(1).map((e, i) => e.tick - ticks[i].tick);
    expect(new Set(gaps)).toEqual(new Set([turnTicks]));
    for (const e of ticks) expect(e.at).toEqual(fanAt);
    // Evenly spaced by its speed: one whole turn of angle between two ticks.
    expect((n.world.room.fan.speed * turnTicks) / hz).toBeCloseTo(Math.PI * 2, 9);
    expect(n.world.room.fan.turns).toBe(12);
    expect(n.world.room.fan.angle).toBeCloseTo((n.world.room.fan.speed * 7) / hz, 9);
  });
});

describe("the lamp", () => {
  const dimTicks = ticksOf(timing.lamp.dimSeconds, hz);
  const upTicks = ticksOf(timing.lamp.brightenSeconds, hz);
  const perFrame = ticksPerFrame(clock);

  it("is on, dims and goes out when its chain is pulled, and comes on again, each in its stated ticks", () => {
    const n = night();
    n.step(100);
    expect(lampState(n.world.room).light).toBe("on");
    expect(n.world.room.lamp.level).toBe(1);

    const levels: number[] = [n.world.room.lamp.level];
    const watch = (ticks: number, change?: Parameters<Night["step"]>[1]) => {
      for (let i = 0; i < ticks; i++) {
        n.step(1, change);
        levels.push(n.world.room.lamp.level);
      }
    };
    watch(1, press(PRESS.chain, 100)); // the pull, on tick 100
    expect(lampState(n.world.room).light).toBe("dimming");
    expect(n.world.room.lamp.on).toBe(false);
    expect(n.world.room.lamp.pulls).toBe(1);
    expect(n.world.room.lamp.changedAt).toBe(100);
    watch(dimTicks - 2);
    expect(lampState(n.world.room).light).toBe("dimming");
    watch(1);
    expect(n.world.tick).toBe(100 + dimTicks);
    expect(lampState(n.world.room).light).toBe("off");
    expect(n.world.room.lamp.level).toBe(0);
    watch(50);
    expect(n.world.room.lamp.level).toBe(0);

    const again = n.world.tick;
    watch(1, press(PRESS.chain, again));
    expect(lampState(n.world.room).light).toBe("brightening");
    watch(upTicks - 2);
    expect(lampState(n.world.room).light).toBe("brightening");
    watch(1);
    expect(n.world.tick).toBe(again + upTicks);
    expect(lampState(n.world.room).light).toBe("on");
    expect(n.world.room.lamp.level).toBe(1);
    expect(n.world.room.lamp.pulls).toBe(2);

    // The light never changes in one frame: it takes at least a few drawn frames each way (kit/02, Comfort).
    let most = 0;
    for (let i = perFrame; i < levels.length; i++) most = Math.max(most, Math.abs(levels[i] - levels[i - perFrame]));
    expect(most).toBeLessThanOrEqual(1 / 3);
    expect(dimTicks / perFrame).toBeGreaterThanOrEqual(3);
    expect(upTicks / perFrame).toBeGreaterThanOrEqual(3);
    for (let i = 1; i < levels.length; i++) expect(Math.abs(levels[i] - levels[i - 1])).toBeLessThanOrEqual(1 / Math.min(dimTicks, upTicks) + 1e-9);

    // Each pull is in the sound log, at the chain's handle; and the neon's hum is told to come up, then down.
    const pulls = sounds(n.world, SOUND.lampChain);
    expect(pulls.map((e) => e.tick)).toEqual([100, again]);
    expect(pulls[0].at![1]).toBeCloseTo(lampPlaces().handle[1], 6);
    const hum = sounds(n.world, SOUND.neonBed);
    expect(hum.map((e) => [e.action, e.gain, e.fadeTicks])).toEqual([
      ["set", 1, dimTicks],
      ["set", bedGain(SOUND.neonBed, { lamp: { ...n.world.room.lamp, level: 1 } }), upTicks],
    ]);
  });

  it("is pulled by a hand that pinches the handle and draws it down: one draw, one pull", () => {
    const n = night();
    const handle = lampPlaces().handle;
    let drawn = 0;
    const hand = (inputs: Inputs, world: World) => {
      // The hands system has put the right wrist at the handle, pinching; the room reads world.hands.
      world.hands.right.wrist.p = [handle[0], handle[1] - drawn, handle[2]];
      world.hands.right.pinch = 1;
      void inputs;
    };
    n.step(5, hand);
    expect(n.world.room.lamp.chainHeldBy).toBe("right");
    expect(n.world.room.lamp.pulls).toBe(0);
    for (let i = 0; i < 12; i++) {
      drawn = Math.min(0.06, drawn + 0.006);
      n.step(1, hand);
    }
    expect(n.world.room.lamp.pulls).toBe(1);
    expect(n.world.room.lamp.on).toBe(false);
    expect(n.world.room.lamp.chainPull).toBeCloseTo(0.06, 6);
    expect(lampPlaces(n.world.room).handle[1]).toBeCloseTo(handle[1] - 0.06, 6);
    n.step(60, hand); // held down: no second pull
    expect(n.world.room.lamp.pulls).toBe(1);
    // Up again and down again while still held: a second pull, and the lamp comes back.
    for (const to of [0.03, 0.01, 0.0, 0.02, 0.05]) {
      drawn = to;
      n.step(2, hand);
    }
    expect(n.world.room.lamp.pulls).toBe(2);
    expect(n.world.room.lamp.on).toBe(true);
    // Let go: the chain swings (lamp.swing), the lamp with it a little.
    n.step(1, (_i, world) => void (world.hands.right.pinch = 0));
    expect(n.world.room.lamp.chainHeldBy).toBeNull();
    expect(n.world.room.lamp.chainPull).toBe(0);
    expect(sounds(n.world, SOUND.lampSwing).length).toBe(1);
    expect(lampState(n.world.room).swinging).toBe(true);
  });

  it("is pulled when the hands system says a hand holds the chain, wherever the wrist is", () => {
    const n = night();
    let y = 1.0;
    const hand = (_i: Inputs, world: World) => {
      world.hands.left.holds = CHAIN_THING;
      world.hands.left.wrist.p = [0.3, y, 0.3];
    };
    n.step(2, hand);
    y -= timing.lamp.pullM + 0.01;
    n.step(1, hand);
    expect(n.world.room.lamp.pulls).toBe(1);
    expect(n.world.room.lamp.chainHeldBy).toBe("left");
  });

  it("swings when knocked, with the bulb staying on its chain, and comes to rest", () => {
    const n = night();
    n.step(10);
    const rest = lampPlaces(n.world.room).bulb;
    n.step(1, press(PRESS.knock, 10));
    expect(lampState(n.world.room).swinging).toBe(true);
    expect(sounds(n.world, SOUND.lampSwing).length).toBe(1);
    let widest = 0;
    let lightChanged = false;
    for (let i = 0; i < 20 * hz; i++) {
      n.step();
      const bulb = lampPlaces(n.world.room).bulb;
      widest = Math.max(widest, Math.abs(bulb[0] - rest[0]));
      // On its chain: always the same distance from the pivot.
      expect(Math.hypot(bulb[0] - lamp.pivot[0], bulb[1] - lamp.pivot[1], bulb[2] - lamp.pivot[2])).toBeCloseTo(lamp.pivot[1] - rest[1], 9);
      if (n.world.room.lamp.level !== 1) lightChanged = true;
    }
    expect(widest).toBeGreaterThan(0.05);
    expect(widest).toBeLessThan(lamp.swingLength * Math.sin(timing.lamp.maxSwing) + 1e-9);
    expect(lightChanged).toBe(false);
    n.step(90 * hz);
    expect(lampState(n.world.room).swinging).toBe(false);
    expect(lampPlaces(n.world.room).bulb).toEqual(rest);
  });

  it("is knocked by a hand that strikes the shade and by a thing thrown at it, the way each was going", () => {
    const byHand = night();
    const shade = lampPlaces().shade;
    let x = shade[0] - 0.5;
    byHand.step(30, (_i, world) => {
      x += 0.03; // 1.8 m a second toward +x, through the shade
      world.hands.right.wrist.p = [x, shade[1], shade[2]];
    });
    expect(byHand.world.room.lamp.swingSpeed).toBeGreaterThan(0);
    expect(byHand.world.room.lamp.swing).toBeGreaterThan(0);
    expect(byHand.world.room.lamp.swingZ).toBe(0);

    const byThing = night();
    const flying = thing([shade[0], shade[1], shade[2] + 0.4], [0, 0, -3]);
    byThing.step(20, (_i, world) => {
      flying.p[2] += flying.v[2] / hz;
      world.things.list = [flying];
    });
    expect(byThing.world.room.lamp.swingZ).toBeLessThan(0); // pushed toward -z, the way the thing flew
    expect(byThing.world.room.lamp.swing).toBe(0);
    expect(sounds(byThing.world, SOUND.lampSwing).length).toBe(1);
  });
});

describe("the beads and the neon", () => {
  it("sway when something passes, click, and hang still again", () => {
    const n = night();
    const at = soundPlace(SOUND.beadsClick) as Vec3;
    const flying = thing([at[0], 1.2, at[2] + 0.5], [0, 0, -4]);
    n.step(30, (_i, world) => {
      flying.p[2] += flying.v[2] / hz;
      world.things.list = [flying];
    });
    expect(sounds(n.world, SOUND.beadsClick).length).toBe(1);
    expect(sounds(n.world, SOUND.beadsClick)[0].at).toEqual(at);
    expect(n.world.room.beads.swing).not.toBe(0);
    const firstStir = n.world.room.beads.nextStirAt;
    n.world.things.list = [];
    let widest = 0;
    while (n.world.tick < firstStir) {
      n.step();
      widest = Math.max(widest, Math.abs(n.world.room.beads.swing));
    }
    expect(widest).toBeGreaterThan(0.01);
    expect(widest).toBeLessThanOrEqual(timing.beads.maxSwing);
    expect(n.world.room.beads.swing).toBe(0); // at rest before the first draught
    // A draught stirs them now and then, with a click, on its seeded tick.
    n.step(2);
    expect(sounds(n.world, SOUND.beadsClick).map((e) => e.tick)).toContain(firstStir);
    expect(n.world.room.beads.swing).not.toBe(0);
    expect(n.world.room.beads.nextStirAt).toBeGreaterThanOrEqual(firstStir + ticksOf(timing.beads.stirEverySeconds[0], hz));
  });

  it("the neon stutters by the seed, a few times, with its sound at its place; otherwise it is steady", () => {
    const n = night();
    const due = n.world.room.neon.nextFlickerAt;
    expect(due).toBeGreaterThan(0);
    n.step(due);
    expect(sounds(n.world, SOUND.neonFlicker).length).toBe(0);
    expect(n.world.room.neon.level).toBe(1);
    n.step(1);
    const until = n.world.room.neon.flickerUntil;
    expect(sounds(n.world, SOUND.neonFlicker).map((e) => [e.tick, e.at])).toEqual([[due, neonAt]]);
    const length = until - due;
    expect(length).toBeGreaterThanOrEqual(ticksOf(timing.neon.flickerSeconds[0], hz));
    expect(length).toBeLessThanOrEqual(ticksOf(timing.neon.flickerSeconds[1], hz));
    const seen = new Set<number>([n.world.room.neon.level]);
    while (n.world.tick < until) {
      n.step();
      // The level is the seed's stutter for the tick the world is at, and nothing else.
      const want = n.world.tick < until && neonStutter(n.world.seed, due + 1, n.world.tick, hz) ? 1 - timing.neon.depth : 1;
      expect(n.world.room.neon.level).toBeCloseTo(want, 9);
      seen.add(n.world.room.neon.level);
    }
    expect(n.world.room.neon.flickerFrom).toBe(due + 1);
    expect(seen.size).toBe(2); // it dropped and it came back
    // Never more than three drops in any second, whatever the seed: the room's cap for comfort.
    for (let seed = 1; seed <= 40; seed++) {
      const drops: number[] = [];
      for (let t = 0; t < 2 * hz; t++) if (neonStutter(seed, 0, t, hz) && !neonStutter(seed, 0, t - 1, hz)) drops.push(t);
      expect(drops[0]).toBe(0);
      for (let i = 3; i < drops.length; i++) expect(drops[i] - drops[i - 3]).toBeGreaterThanOrEqual(hz);
    }
    n.step(200);
    expect(n.world.room.neon.level).toBe(1);
    expect(n.world.room.neon.nextFlickerAt).toBeGreaterThanOrEqual(until + ticksOf(timing.neon.flickerEverySeconds[0], hz));
  });

  it("the neon does not stutter while the lamp is out: nothing flashes the whole view", () => {
    const n = night();
    const due = n.world.room.neon.nextFlickerAt;
    n.step(due - 50);
    n.step(1, press(PRESS.chain, due - 50));
    n.step(600);
    expect(lampState(n.world.room).light).toBe("off");
    expect(sounds(n.world, SOUND.neonFlicker).length).toBe(0);
    expect(n.world.room.neon.level).toBe(1);
    const back = n.world.tick;
    n.step(1, press(PRESS.chain, back));
    n.step(ticksOf(timing.lamp.brightenSeconds, hz) + 2);
    expect(sounds(n.world, SOUND.neonFlicker).length).toBe(1);
    expect(sounds(n.world, SOUND.neonFlicker)[0].tick).toBeGreaterThanOrEqual(back + ticksOf(timing.lamp.brightenSeconds, hz) - 1);
  });
});

describe("the radio", () => {
  const pieces = config.music.radio;
  const lengthOf = (id: string) => ticksOf(pieces.find((p) => p.id === id)!.seconds, hz);

  it("plays the pieces of music.radio in a seeded order, one after another, with a short gap of static between", () => {
    const n = night();
    const first = [...n.world.room.radioQueue.order];
    const total = pieces.reduce((sum, p) => sum + lengthOf(p.id), 0);
    n.step(total * 2 + 40 * hz);
    const rows = n.world.sound.events.filter((e) => e.key === RADIO_KEY);
    const plays = rows.filter((e) => e.action === "play");
    const stops = rows.filter((e) => e.action === "stop");
    expect(plays.length).toBeGreaterThanOrEqual(pieces.length * 2);
    for (const e of plays) {
      expect(e.kind).toBe("music");
      expect(e.at).toEqual(radioAt);
      expect(e.source).toBe(RADIO_SOURCE);
      expect(pieces.map((p) => p.id)).toContain(e.id);
    }
    // The first round is the order the night began with; the radio is already playing at tick 0, part way through its piece.
    expect(plays.slice(0, pieces.length).map((e) => e.id)).toEqual(first);
    expect(plays[0].tick).toBe(0);
    expect(plays[0].offsetTicks).toBeGreaterThanOrEqual(Math.floor(lengthOf(first[0]) * timing.radio.startShare[0]));
    expect(plays[0].offsetTicks).toBeLessThanOrEqual(Math.ceil(lengthOf(first[0]) * timing.radio.startShare[1]));
    // Every round plays each piece once, and a round never opens with the piece that closed the last.
    const second = plays.slice(pieces.length, pieces.length * 2).map((e) => e.id);
    expect([...second].sort()).toEqual([...first].sort());
    expect(second[0]).not.toBe(first[first.length - 1]);
    // A piece plays for its own length, stops, and the next starts after the gap.
    for (let i = 0; i + 1 < plays.length; i++) {
      const stop = stops[i];
      expect(stop.id).toBe(plays[i].id);
      expect(stop.tick - plays[i].tick).toBe(lengthOf(plays[i].id) - plays[i].offsetTicks);
      const gap = plays[i + 1].tick - stop.tick;
      expect(gap).toBeGreaterThanOrEqual(ticksOf(timing.radio.gapSeconds[0], hz));
      expect(gap).toBeLessThanOrEqual(ticksOf(timing.radio.gapSeconds[1], hz));
      if (i > 0) expect(plays[i].offsetTicks).toBe(0);
    }
  });

  it("holds its piece and its place in the state", () => {
    const n = night();
    n.step(1);
    const r = n.world.room.radio;
    const q = n.world.room.radioQueue;
    expect(r.pieceId).toBe(q.order[0]);
    n.step(500);
    // The first piece began before the night did: `since` lies that far before tick 0.
    expect(r.since).toBe(-q.offsetTicks);
    expect(radioPlaceInPiece(n.world.room, n.world.tick)).toBe(q.offsetTicks + n.world.tick);
    n.step(q.endsAt - n.world.tick + 1);
    expect(n.world.room.radio.pieceId).toBeNull();
    expect(radioPlaceInPiece(n.world.room, n.world.tick)).toBeNull();
  });

  it("gives the same order for the same seed, and different orders for different seeds", () => {
    const orderOf = (seed: number) => night(seed).world.room.radioQueue.order.join(" > ");
    for (const seed of [config.seed, 1, 2, 77]) expect(orderOf(seed)).toBe(orderOf(seed));
    const orders = new Set(Array.from({ length: 24 }, (_, i) => orderOf(config.seed + i)));
    expect(orders.size).toBeGreaterThanOrEqual(8);
    const starts = new Set(Array.from({ length: 24 }, (_, i) => night(config.seed + i).world.room.radioQueue.offsetTicks));
    expect(starts.size).toBeGreaterThanOrEqual(20);
  });
});

describe("the room is the same for the same seed", () => {
  // A script of everything that can be done to the room: two pulls, a knock, a hand through the shade, a thing through the beads.
  const script = (inputs: Inputs, world: World, tick: number) => {
    if (tick === 120 || tick === 400) inputs.presses.push(PRESS.chain);
    if (tick === 700) inputs.presses.push(PRESS.knock);
    if (tick === 900) inputs.presses.push(PRESS.beads);
    if (tick >= 1000 && tick < 1030) {
      const shade = lampPlaces().shade;
      world.hands.left.wrist.p = [shade[0] + 0.4 - (tick - 1000) * 0.03, shade[1], shade[2] + 0.1];
    }
    if (tick >= 1200 && tick < 1240) {
      const at = soundPlace(SOUND.beadsClick) as Vec3;
      world.things.list = [thing([at[0] + 0.1, 1, at[2] + 0.6 - (tick - 1200) * 0.05], [0.2, 0, -3])];
    } else world.things.list = [];
  };
  const run = (seed: number, ticks: number, group = 1, room: System = systemAlone) => {
    const n = night(seed, room);
    const states: string[] = [JSON.stringify(n.world.room)];
    for (let t = 0; t < ticks; t += group) {
      n.step(group, script);
      states.push(JSON.stringify(n.world.room));
    }
    return { states, events: JSON.stringify(n.world.sound.events) };
  };

  it("at every tick, and in its sound log", () => {
    const a = run(config.seed, 9000);
    const b = run(config.seed, 9000);
    expect(a.states.length).toBe(9001);
    for (let i = 0; i < a.states.length; i++) if (a.states[i] !== b.states[i]) throw new Error(`the room differs at tick ${i}`);
    expect(a.events).toBe(b.events);
  });
  it("whether the ticks ran one at a time or in groups", () => {
    const one = run(config.seed, 3000);
    const grouped = run(config.seed, 3000, 60);
    expect(grouped.states[grouped.states.length - 1]).toBe(one.states[one.states.length - 1]);
    for (let i = 0; i < grouped.states.length; i++) expect(grouped.states[i]).toBe(one.states[i * 60]);
    expect(grouped.events).toBe(one.events);
  });
  it("and differs for another seed", () => {
    expect(run(config.seed, 600).states[600]).not.toBe(run(config.seed + 1, 600).states[600]);
  });
  it("is the same room, tick for tick, whether it writes every sound row or leaves three kinds to the sound system", () => {
    const alone = run(config.seed, 9000);
    const beside = run(config.seed, 9000, 1, system);
    for (let i = 0; i < alone.states.length; i++) if (alone.states[i] !== beside.states[i]) throw new Error(`the two rooms differ at tick ${i}`);
  });
});

describe("the room beside the sound system (`system`)", () => {
  // src/sound/system.ts writes what follows from world.room alone: fan.tick from fan.angle, the level of bed.neon from lamp.on,
  // the radio's piece from radio.pieceId and radio.since. The room then writes only what it alone sees happen.
  const pulled = () => {
    const n = night(config.seed, system);
    n.step(9000, (inputs, _world, tick) => {
      if (tick === 300 || tick === 900) inputs.presses.push(PRESS.chain);
      if (tick === 1500) inputs.presses.push(PRESS.knock);
    });
    return n;
  };
  it("writes no fan tick, no level of the neon's hum and no radio row: one writer each", () => {
    const n = pulled();
    expect(n.world.room.fan.turns).toBe(Math.floor(9000 / fanTurnTicks(hz)));
    expect(n.world.room.lamp.pulls).toBe(2);
    expect(sounds(n.world, SOUND.fanTick)).toEqual([]);
    expect(sounds(n.world, SOUND.neonBed)).toEqual([]);
    expect(n.world.sound.events.filter((e) => e.kind === "music")).toEqual([]);
    // What only the room sees is still there.
    expect(sounds(n.world, SOUND.lampChain).length).toBe(2);
    expect(sounds(n.world, SOUND.lampSwing).length).toBeGreaterThan(0);
  });
  it("gives a reader of the fan's angle one turn every fanTurnTicks, none missed and none twice", () => {
    // The reading src/sound/system.ts makes (stepFan): a turn has ended when the count of whole turns, read half a step on,
    // moved on between the angle one step back and the angle now.
    const n = night(config.seed, system);
    const full = Math.PI * 2;
    const at: number[] = [];
    for (let t = 0; t < 2000; t++) {
      n.step(1);
      const f = n.world.room.fan;
      const stepAngle = f.speed / hz;
      const turnsAt = (angle: number) => Math.floor((angle + stepAngle / 2) / full);
      if (turnsAt(f.angle) !== turnsAt(f.angle - stepAngle)) at.push(t);
    }
    expect(at.length).toBe(n.world.room.fan.turns);
    expect(at.length).toBe(Math.floor(2000 / fanTurnTicks(hz)));
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBe(fanTurnTicks(hz));
  });
  it("gives a reader of the radio's state the pieces the log of the room alone holds, each with its place in the piece", () => {
    const ticks = 60000;
    const alone = night(config.seed);
    alone.step(ticks);
    const plays = alone.world.sound.events.filter((e) => e.kind === "music" && e.action === "play");
    const stops = alone.world.sound.events.filter((e) => e.kind === "music" && e.action === "stop");
    expect(plays.length).toBeGreaterThan(2);
    const n = night(config.seed, system);
    const seen: { tick: number; id: string; offsetTicks: number }[] = [];
    const ended: number[] = [];
    let was: string | null = null;
    for (let t = 0; t < ticks; t++) {
      n.step(1);
      const r = n.world.room.radio;
      // The sound system steps after the room in the same tick: `t` is that tick.
      if (r.pieceId !== null && r.pieceId !== was) seen.push({ tick: t, id: r.pieceId, offsetTicks: Math.max(0, t - r.since) });
      if (r.pieceId === null && was !== null) ended.push(t);
      was = r.pieceId;
    }
    expect(seen).toEqual(plays.map((e) => ({ tick: e.tick, id: e.id, offsetTicks: e.offsetTicks })));
    expect(ended).toEqual(stops.map((e) => e.tick));
  });
});
