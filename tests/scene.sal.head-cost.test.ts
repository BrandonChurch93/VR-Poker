// WHAT SAL'S headDrawn COSTS A NIGHT: THE MEMO BY TICK (the lead's B3088 (2), Dec 7, 2026, 7:22 PM MT).
//
// Before this, world.men.Sal.headDrawn was written on every tick by his system. MEASURED on c6beddd5 (the face
// player asked twice a step of his body and the head laid straight between): tests/table.dealjoin.test.ts
// 82.1 s, tests/shop.economy-stress.test.ts 99.6 s, tests/hands.playthrough.test.ts 52.5 s, against 59.6, 70.1
// and 45.2 s with no slice; one whole sum is 0.07 to 0.08 ms and a tick of a night without it 0.15 ms.
//
// The road ruled: the head as drawn is summed only when something reads it, and kept for that tick (and for the
// tick after when headDrawn.next is asked). Nothing is written on a tick. The rows, (a) to (d) here and (e) in
// tests/scene.sal.head-serve.test.ts:
//   (a) a plain night with no reader makes 0 asks of the face player for it;
//   (b) a read equals the whole sum of that tick, at p and 120 mm before p, 0.0 mm (and next the sum for the
//       tick after);
//   (c) two reads in one tick make one sum;
//   (d) asking changes nothing: a night's state bytes are the same whether a probe asks on every tick or never.
// SEEN RED on 99939890 at 7:39 PM MT (the commit says the numbers). Row (d) is an invariant: the old form wrote
// the same bytes whether read or not, so it was green there, and is said so.
//
// And the row that lets the stand-in's pose be left out of the ask: the face player's turn of his head and
// shoulders and his breath are the same with the body's words (puff, smile, brow) and without, on every tick.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { makeWorldTake, startNight, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import {
  headDrawnAt,
  headDrawnNextAt,
  headTurnAt,
} from "../src/scenes/sal/built/headdrawn";

const asked = vi.hoisted(() => ({ Sal: 0 }));
vi.mock("../src/faces/face", async (original) => {
  const real = await original<typeof import("../src/faces/face")>();
  return {
    ...real,
    faceAt: (input: Parameters<typeof real.faceAt>[0]) => {
      if (input.man === "Sal") asked.Sal++;
      return real.faceAt(input);
    },
  };
});

const TICKS = 3000;
const SEEDS = [2, 1987, 3];
type Read = NonNullable<World["men"]["Sal"]["headDrawn"]>;
/** A night stepped a tick at a time, as the game steps it. */
const nightOf = (seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  return { night, world: night.engine.world as World };
};
/** The point 120 mm before p along the head's own +z: about where the nose's tip is. */
const fore = (p: readonly number[], q: readonly number[]): Vec3 => {
  const [x, y, z, w] = q as [number, number, number, number];
  const d = 0.12;
  return [
    p[0]! + d * 2 * (x * z + w * y),
    p[1]! + d * 2 * (y * z - w * x),
    p[2]! + d * (1 - 2 * (x * x + y * y)),
  ];
};
const far = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("B3088 (a): a plain night with no reader makes 0 asks of the face player for Sal's head as drawn", () => {
  for (const seed of SEEDS) {
    it(`night.later seed ${seed}, ${TICKS} ticks`, async () => {
      await readTheList();
      const { night, world } = nightOf(seed);
      asked.Sal = 0;
      for (let i = 0; i < TICKS; i++) night.engine.step(1);
      const none = asked.Sal;
      // And the read is there when asked for: one read on the last tick.
      const held = world.men.Sal.headDrawn?.p;
      console.log(
        `MEASURED (a) night.later seed ${seed}: the face player asked for Sal ${none} times over ${TICKS} ticks with no reader (${(none / TICKS).toFixed(3)} a tick); ${asked.Sal - none} more for one read of p on the last tick`,
      );
      expect(held, "the read is there when asked for").toBeDefined();
      expect(none).toBe(0);
    }, 300000);
  }
});

describe("B3088 (b): a read of Sal's headDrawn equals the whole sum of that tick, 0.0 mm at p and 120 mm before p", () => {
  for (const seed of SEEDS) {
    it(`night.later seed ${seed}, ${TICKS} ticks`, async () => {
      await readTheList();
      const { night, world } = nightOf(seed);
      const most = {
        p: 0,
        pTick: -1,
        nose: 0,
        noseTick: -1,
        next: 0,
        nextTick: -1,
        mouth: 0,
      };
      let off = 0;
      for (let i = 0; i <= TICKS; i++) {
        if (i > 0) night.engine.step(1);
        const t = world.tick;
        const held = world.men.Sal.headDrawn as Read;
        const whole = headDrawnAt(world, t, config, { stepped: false });
        const after = headDrawnNextAt(world, t, config, { stepped: false });
        const dp = far(held.p, whole.p);
        const dn = far(fore(held.p, held.q), fore(whole.p, whole.q));
        const dx = Math.max(
          far(held.next!.p, after.p),
          far(fore(held.next!.p, held.next!.q), fore(after.p, after.q)),
        );
        const dm = Math.max(
          far(held.mouth!, whole.mouth!),
          far(held.next!.mouth!, after.mouth!),
        );
        if (dp > 0 || dn > 0 || dx > 0 || dm > 0) off++;
        if (dp > most.p) [most.p, most.pTick] = [dp, t];
        if (dn > most.nose) [most.nose, most.noseTick] = [dn, t];
        if (dx > most.next) [most.next, most.nextTick] = [dx, t];
        most.mouth = Math.max(most.mouth, dm);
      }
      console.log(
        `MEASURED (b) night.later seed ${seed}, ticks 0..${TICKS}: the read against the whole sum of the same tick: most ${(most.p * 1000).toFixed(1)} mm at p (tick ${most.pTick}), ${(most.nose * 1000).toFixed(1)} mm 120 mm before p (tick ${most.noseTick}); next against the whole sum for the tick after: most ${(most.next * 1000).toFixed(1)} mm (tick ${most.nextTick}); the mouth's two points most ${(most.mouth * 1000).toFixed(1)} mm; ticks any of them is not 0: ${off}`,
      );
      expect(off, "ticks the read is not the whole sum to the last bit").toBe(
        0,
      );
    }, 300000);
  }
});

describe("B3088 (c): two reads of Sal's headDrawn in one tick make one sum", () => {
  for (const seed of SEEDS) {
    it(`night.later seed ${seed}, ${TICKS} ticks`, async () => {
      await readTheList();
      const { night, world } = nightOf(seed);
      let firstNone = 0;
      let nextNone = 0;
      let again = 0;
      let other = 0;
      let first = 0;
      for (let i = 0; i <= TICKS; i++) {
        if (i > 0) night.engine.step(1);
        const a0 = asked.Sal;
        const one = world.men.Sal.headDrawn as Read;
        const p = one.p;
        const a1 = asked.Sal;
        const oneNext = one.next;
        const a2 = asked.Sal;
        // The second read: all the read has.
        const two = world.men.Sal.headDrawn as Read;
        const same =
          two === one &&
          two.p === p &&
          two.q === one.q &&
          two.mouth === one.mouth &&
          two.halfM === one.halfM &&
          two.next === oneNext &&
          two.next?.p === oneNext?.p;
        const a3 = asked.Sal;
        if (a1 === a0) firstNone++;
        if (a2 === a1) nextNone++;
        first += a2 - a0;
        again += a3 - a2;
        if (!same) other++;
      }
      console.log(
        `MEASURED (c) night.later seed ${seed}, ticks 0..${TICKS}: the first read of p and of next asked the face player ${first} times (${(first / (TICKS + 1)).toFixed(3)} a tick); the second read of both asked ${again} times; ticks the first read of p asked nothing ${firstNone}, of next ${nextNone}; ticks the second read gave another object ${other}`,
      );
      expect(firstNone, "ticks the first read of p made no sum").toBe(0);
      expect(nextNone, "ticks the first read of next made no sum").toBe(0);
      expect(again, "asks made by the second read").toBe(0);
      expect(other, "ticks the second read gave another object").toBe(0);
    }, 300000);
  }
});

describe("B3088 (d): asking changes nothing: a night's state bytes are the same with a probe on every tick and with none", () => {
  for (const seed of SEEDS) {
    it(`night.later seed ${seed}, ${TICKS} ticks`, async () => {
      await readTheList();
      const plain = nightOf(seed);
      const probed = nightOf(seed);
      let differ = 0;
      let firstTick = -1;
      let bytes = 0;
      let held = 0;
      for (let i = 0; i <= TICKS; i++) {
        if (i > 0) {
          plain.night.engine.step(1);
          probed.night.engine.step(1);
        }
        // The probe: all the read has, on every tick.
        const read = probed.world.men.Sal.headDrawn;
        if (read) {
          void read.p;
          void read.q;
          void read.mouth;
          void read.next?.p;
          void read.next?.mouth;
        }
        const a = JSON.stringify(plain.world);
        const b = JSON.stringify(probed.world);
        bytes += a.length;
        if (a.includes('"headDrawn"')) held++;
        if (a !== b) {
          differ++;
          if (firstTick < 0) firstTick = i;
        }
      }
      console.log(
        `MEASURED (d) night.later seed ${seed}, ticks 0..${TICKS}: ticks the world's bytes differ between the probed night and the plain one ${differ}${firstTick < 0 ? "" : ` (first at tick ${firstTick})`}; ${bytes} bytes compared; ticks the plain night's bytes hold "headDrawn" ${held}`,
      );
      expect(differ).toBe(0);
    }, 300000);
  }
});

describe("the face player's turn of Sal's head does not read the body's words of the stand-in's pose", () => {
  for (const seed of [2, 1987, 3]) {
    it(`night.later seed ${seed}, ticks 0..${TICKS}: the six numbers the same with and without`, async () => {
      await readTheList();
      const take = makeWorldTake({
        preset: "night.later",
        seed,
        ticks: TICKS + 1,
      });
      let off = 0;
      let most = 0;
      let mostTick = -1;
      let laughs = 0;
      for (let t = 0; t <= TICKS; t++) {
        const world = worldAt(take, t);
        if (world.men.Sal.action === "laugh") laughs++;
        const without = headTurnAt(world, t, config, { stepped: false });
        const withWords = headTurnAt(world, t, config, {
          stepped: false,
          bodyWords: true,
        });
        const d = Math.max(
          ...without.map((v, i) => Math.abs(v - withWords[i]!)),
        );
        if (d > 0) off++;
        if (d > most) {
          most = d;
          mostTick = t;
        }
      }
      console.log(
        `MEASURED night.later seed ${seed}, ticks 0..${TICKS}: the turn asked without the body's words differs from the turn asked with them on ${off} ticks (most ${most.toExponential(2)}${mostTick < 0 ? "" : ` at tick ${mostTick}`}); he laughs on ${laughs} ticks (there the words are always asked)`,
      );
      expect(off).toBe(0);
    }, 300000);
  }
});

// (f) THE READ IS MADE ONCE FOR A MAN (the lead's B3174 (2), Dec 7, 2026, 9:12 PM MT). The table asks p and q of
// every man's headDrawn on every tick (src/scenes/table/things.ts, `headsOf`). MEASURED by the shop's builder on
// the join's tree with 80f8c892: a new read (six Object.defineProperty and their closures) was made on every
// tick asked; in a whole night of 67,059 ticks that making cost more than the sum (350 ms against 303 ms, and
// 185 ms more of the garbage collector). The row: a reader who asks on every tick is given ONE read all night,
// the sum is still made once a tick however many ask, and that one read, held, says the tick it is asked on.
describe("B3174 (2): Sal's read is one thing for the night: no read is made a tick, and a second ask on a tick costs nothing", () => {
  it(`night.later seed 1987, ${TICKS} ticks, p and q asked twice on every tick`, async () => {
    await readTheList();
    const { night, world } = nightOf(1987);
    const reads = new Set<object>();
    const first = world.men.Sal.headDrawn as Read;
    let off = 0;
    let most = 0;
    let asks = 0;
    let mostAsks = 0;
    for (let i = 0; i <= TICKS; i++) {
      if (i > 0) night.engine.step(1);
      const before = asked.Sal;
      const a = world.men.Sal.headDrawn as Read;
      const p1 = a.p;
      const q1 = a.q;
      const once = asked.Sal - before;
      const b = world.men.Sal.headDrawn as Read;
      const same = b.p === p1 && b.q === q1;
      const twice = asked.Sal - before;
      reads.add(a);
      reads.add(b);
      asks += twice;
      mostAsks = Math.max(mostAsks, twice - once);
      // The read taken on tick 0 and held: what it says now against the whole sum of this tick.
      const whole = headDrawnAt(world, world.tick, config, { stepped: false });
      const d = Math.max(
        far(first.p, whole.p),
        far(fore(first.p, first.q), fore(whole.p, whole.q)),
      );
      if (d > 0 || !same) off++;
      most = Math.max(most, d);
    }
    console.log(
      `MEASURED (f) night.later seed 1987, ticks 0..${TICKS}: reads made over the night for a reader on every tick ${reads.size}; asks of the face player by the second ask of a tick, most ${mostAsks}; ticks the read held from tick 0 is not that tick's sum (or a second ask gave another p or q) ${off} (most ${(most * 1000).toFixed(1)} mm)`,
    );
    expect(reads.size, "reads made over the night").toBe(1);
    expect(
      mostAsks,
      "asks of the face player by a second ask on one tick",
    ).toBe(0);
    expect(off, "ticks the held read is not that tick's sum").toBe(0);
  }, 300000);
});
