import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom, valueAt } from "../../src/core/random";
import { addSound, emptyWorld, type Ctx, type World } from "../../src/core/world";
import { SOUND, streetAt, streetPath, ticksOf } from "../../src/scenes/room/room";
import {
  STREET, carTicks, fileSeconds, hornTicks, piecesOf, stepStreet, streetDoor,
} from "../../src/scenes/room/street";

// Count actual calls to the two gap streams, not the take, phase or siren draws.
// The real stateless hash receives every argument, including in the oracle.
const counts = vi.hoisted(() => ({ reader: "old" as "old" | "live", old: 0, live: 0 }));
vi.mock("../../src/core/random", async (original) => {
  const actual = await original<typeof import("../../src/core/random")>();
  return { ...actual, valueAt(seed: number, ...at: number[]) {
    if (at[0] === 0x63617231 || at[0] === 0x686f726e) counts[counts.reader]++;
    return actual.valueAt(seed, ...at);
  } };
});
afterEach(() => streetDoor(null));

// Rebuild every schedule from zero via the unchanged public readers, as before.
// Assemble the full rows independently, including suppression at the START of a pass.
function reference(w: World, tick: number, hz: number, sirens: number[]) {
  const active = (t: number) => sirens.some(start =>
    t >= start && t < start + ticksOf(fileSeconds(SOUND.streetSiren), hz));
  const take = (id: string, t: number) => Math.floor(valueAt(w.seed, 0x74616b65, t) * piecesOf(id));
  function pass(id: string, start: number) {
    const dt = tick - start, length = ticksOf(fileSeconds(id), hz);
    if (dt < 0 || dt >= length || dt % STREET.moveEveryTicks !== 0) return;
    const action = dt ? "set" : "play";
    if (id === SOUND.streetSiren && w.sound.events.some(r => r.tick === tick && r.id === id && r.action === action)) return;
    const { from, to } = streetPath;
    const p = (i: number) => from[i] + (to[i] - from[i]) * (dt / length);
    addSound(w, { id, action, key: id, at: [p(0), p(1), p(2)], take: take(id, start) });
  }
  for (const start of new Set(sirens)) pass(SOUND.streetSiren, start);
  const car = carTicks(w.seed, tick, hz).at(-1);
  if (car !== undefined && !active(car)) pass(SOUND.streetCar, car);
  if (hornTicks(w.seed, tick, hz).at(-1) === tick && !active(tick))
    addSound(w, { id: SOUND.streetHorn, at: [...streetAt], take: take(SOUND.streetHorn, tick) });
}

function pair(seed: number, hz: number, sirens: number[] = []) {
  const live = emptyWorld(config, seed, "live"), old = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock: { ...clockNumbers(), tickHz: hz } };
  const started = sirens.map(startTick => ({ startTick }));
  streetDoor({ sirenDue: () => false, sirensOf: () => started });
  return {
    step(tick: number, nextSeed = seed, rate = hz) {
      old.seed = live.seed = nextSeed;
      old.tick = live.tick = tick;
      counts.reader = "old";
      reference(old, tick, rate, sirens);
      counts.reader = "live";
      stepStreet(live, tick, rate === hz ? ctx : { ...ctx, clock: { ...ctx.clock, tickHz: rate } });
    },
    check() {
      expect(live.sound.events).toStrictEqual(old.sound.events);
      return old.sound.events.length;
    },
  };
}

it("matches every row through long consecutive runs and draws each scheduled gap once", () => {
  for (const seed of [2, 42, 1987]) {
    const hz = 60, end = hz * 1800;
    const cars = carTicks(seed, end, hz), horns = hornTicks(seed, end, hz);
    const p = pair(seed, hz, [cars[0], cars[0], cars[2] + 1]);
    counts.live = counts.old = 0;
    for (let tick = 0; tick <= end; tick++) p.step(tick);
    const rows = p.check();
    expect(rows).toBeGreaterThan(0);
    expect(counts.live).toBe(2 + cars.length + horns.length);
    const rebuilt = [...cars, ...horns].reduce((n, start) => n + end - start + 1, 2 * (end + 1));
    expect(counts.old).toBe(rebuilt);
    console.log({ seed, ticks: end + 1, rows, rebuilt, cursor: counts.live, avoided: rebuilt - counts.live });
  }
});

it("handles sparse jumps, repeated ticks, rewind, interleaved worlds, seed, clock and gap changes", () => {
  const a = pair(2, 60), b = pair(42, 90);
  const car = STREET.car.gapSeconds as [number, number];
  const horn = STREET.horn.gapSeconds as [number, number];
  const save = [...car, ...horn];
  try {
    for (const [seed, hz] of [[2, 60], [42, 60], [42, 72], [2, 60]]) {
      const c = carTicks(seed, hz * 3600, hz), h = hornTicks(seed, hz * 3600, hz);
      for (const t of [0, c[4] + 6, c[4], c[4], c[4] - 1, h[0], h[0] - 1, h[0], c[1], c[1] + 1, 0]) {
        a.step(t, seed, hz);
        b.step(t);
      }
    }
    // Change one endpoint at a time without rewinding or replacing the world.
    car[0] = 1; horn[0] = 2;
    const first = carTicks(2, 300 * 60, 60)[0];
    a.step(first);
    car[1] = 3; horn[1] = 4;
    for (let t = first; t <= first + 600; ++t) a.step(t);
  } finally {
    [car[0], car[1], horn[0], horn[1]] = save;
  }
  a.step(0);
  a.check();
  b.check();
});
