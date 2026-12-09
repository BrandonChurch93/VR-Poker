// world.men.<man>.headDrawn: WHERE A BUILT MAN'S HEAD IS DRAWN, summed when it is read (the lead's B2923 (3),
// B2948, B2972 (2) and B3088 (2), Dec 7, 2026).
//
// A man's system (system.ts) writes `head`, the stand-in puppet's head, which is not where a built man's head is
// drawn. A man who can sum where his built head stands without his files (Sal: src/scenes/sal/built/headdrawn.ts)
// wraps his system with this. system.ts is not touched and the game's own line still names the drawer alone:
//   export const system = withHeadDrawn(makeManSystem(SAL, { drawer: builtSal() }), "Sal", sum, next);
//
// THE MEMO BY TICK (B3088 (2)). Nothing is written on a tick. After the system's own init and step a READ is
// laid on the man's row of the world: `headDrawn` is a property that is asked, not held. The first time something
// reads its p, q or mouth after his step the sum is made and kept; every later read until his next step gets the
// same sum. The read itself is ONE object for the night (B3174 (2)): nothing is made on a tick but the sum.
// `next` is made the same way, the first time it is read, and alone: a reader of `next`, halfM and radiusM makes
// one sum. A night nobody reads his head in makes no sum.
//   - The read is not listed among his row's fields (not enumerable), so the state's bytes (JSON, a copy, a
//     take) do not hold it and are the same whether it was read or not. A world made from a take has no read:
//     Sal's is `headDrawnOf(world, config)` of src/scenes/sal/built/headdrawn.ts.
//   - The sum takes nothing from the night's random streams and writes nothing: asking changes nothing.
//   - It is made of the world AS IT STANDS when first read. A system that steps before the men reads between
//     his steps, where the slices of the systems before it are already a tick on; the sum reads his own state,
//     the talk, the shop's serve (all stepped after the hands and the things) and his glass's fill.
//
// `next` (B2972 (2)): p and q of the same sum asked for the tick after, from the state as it stands. The hands and
// the table step before the men (src/core/world.ts, SYSTEM_ORDER), so on their step to tick t they read the state
// of tick t - 1: `next` there is his head as it is drawn on tick t, but for a tick on which his state changes (a
// new action starts), which the state of the tick before cannot know. A system that steps after the men (the
// shop) and a draw read `p` and `q`.
import type { Ctx, ManState, System, World } from "../../../core/world";

/** What a read gives: world.men.<man>.headDrawn. */
export type HeadDrawnRead = NonNullable<ManState["headDrawn"]>;
/** What a sum gives for a tick: his head as drawn there. */
export type HeadDrawnSummed = Omit<HeadDrawnRead, "next">;
/** The sum for a tick: a function of the world and the tick alone; it takes no random number and writes nothing. */
export type HeadDrawnSum = (
  world: Readonly<World>,
  tick: number,
  ctx: Ctx,
) => HeadDrawnSummed;

/** The sizes of his head's box, where they are the same on every tick: read with no sum made. */
export interface HeadDrawnSize {
  halfM: HeadDrawnRead["halfM"];
  radiusM: number;
}

/**
 * The read of one tick: p, q and mouth from `at`, made the first time one of them is read and kept; `next` from
 * `after`, made the first time it is read and kept (a reader of `next` alone makes one sum, not two); halfM and
 * radiusM from `size` with no sum where it is given, else from `at`. `live` (left out: always) says whether the
 * world still stands as the read was laid for: a part first read after that is not summed of another tick's
 * world (`next` is left out; p is summed, as it was owed).
 */
export const headRead = (
  at: () => HeadDrawnSummed,
  after: () => HeadDrawnSummed,
  live: () => boolean = () => true,
  size?: HeadDrawnSize,
): HeadDrawnRead => {
  let own: HeadDrawnSummed | undefined;
  let next: HeadDrawnRead["next"];
  const mine = (): HeadDrawnSummed => (own ??= at());
  const read = {} as HeadDrawnRead;
  const lay = (name: string, get: () => unknown): void => {
    Object.defineProperty(read, name, { enumerable: true, get });
  };
  lay("p", () => mine().p);
  lay("q", () => mine().q);
  if (size) {
    const halfM: HeadDrawnRead["halfM"] = [
      size.halfM[0],
      size.halfM[1],
      size.halfM[2],
    ];
    lay("halfM", () => halfM);
    lay("radiusM", () => size.radiusM);
  } else {
    lay("halfM", () => mine().halfM);
    lay("radiusM", () => mine().radiusM);
  }
  lay("mouth", () => mine().mouth);
  lay("cigar", () => mine().cigar);
  lay("next", () => {
    if (!next && live()) {
      const n = after();
      next = { p: n.p, q: n.q, ...(n.mouth ? { mouth: n.mouth } : {}) };
    }
    return next;
  });
  return read;
};

/**
 * THE KEEPING (the lead's B3739, B3773, Dec 8, 2026), the wrapper's last argument, left out by default.
 * `forHisTick`: a sum is kept for the tick of the man's state it is of, until his next step, and not let go
 * when the world's tick goes on. The table steps before the men and the shop after them, so without it the sum
 * of his state's tick t+1 that the shop asked in the step from t is made again when the table asks it in the step
 * from t+1 (MEASURED on f4a01da7, night.first seeds 2 and 1987, 40,000 ticks: 12 such a seed, each second sum the
 * same as the first to the last bit). Nothing is kept from one tick of his state to the next.
 *
 * What it gives up, and why the game's lines do not give it until their owners say so: a sum asked by a system
 * that steps after the men is made of a world in which the systems after that one (the talk, after the shop)
 * have not stepped, and with the keeping the table's read in the next step gets that sum, not one made of the
 * whole world of the tick. It is one object, read each time a sum would be let go.
 */
export interface HeadDrawnKeep {
  readonly forHisTick: boolean;
}

/**
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 * `keep`: see `HeadDrawnKeep`; left out, a sum is kept for the engine's step it was asked in, as before.
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
  size?: HeadDrawnSize,
  keep?: HeadDrawnKeep,
): System => {
  // What is kept, by world (a night's own; nothing of it is in the world's state): the row the read is laid on,
  // the tick his state stands on, and ONE read for the night with the sums it has made for the tick it stands on.
  //
  // THE READ IS MADE ONCE (the lead's B3174 (2)). A reader on every tick (the table's `headsOf` asks p and q of
  // every man each step) was given a new read on each tick: six Object.defineProperty and their closures, which
  // in a whole night cost more than the sum itself (MEASURED by the shop's builder, 67,059 ticks: 350 ms of
  // making against 303 ms of sums, and the garbage collector 185 ms more). Now nothing is made on a tick but the
  // sum, the first time p, q or mouth is asked on it; a second ask on the same tick gets the kept sum.
  //
  // WHAT A SUM IS KEPT FOR: his state's tick (`tick`, set after each of his steps) and the world's tick it was
  // asked on. The world's tick goes on after ALL the systems of a step: a sum asked by a system that steps after
  // the men (his state a tick on, the systems after him not yet) is kept for that step alone, so that a read
  // after the step is the sum of the whole world of that tick whoever read before. A read that is HELD over a
  // step is the same one read: it says the tick it is asked on.
  interface Kept {
    row: object | null;
    tick: number;
    ctx: Ctx;
    /** His state's tick and the world's tick the kept sums are of; `stale` after each of his steps. */
    sumOf: number;
    sumOn: number;
    stale: boolean;
    own: HeadDrawnSummed | undefined;
    next: HeadDrawnRead["next"];
    read: HeadDrawnRead;
  }
  const keptOf = new WeakMap<object, Kept>();
  const halfM: HeadDrawnRead["halfM"] | undefined = size
    ? [size.halfM[0], size.halfM[1], size.halfM[2]]
    : undefined;
  const keptFor = (world: World, T: number, ctx: Ctx): Kept => {
    const k: Kept = {
      row: null,
      tick: T,
      ctx,
      sumOf: T,
      sumOn: -1,
      stale: true,
      own: undefined,
      next: undefined,
      read: undefined as unknown as HeadDrawnRead,
    };
    // The kept sums are let go when his state or the world has gone a tick on since they were made; with the
    // keeping (`keep.forHisTick`), only when his state has.
    const settle = (): void => {
      if (
        k.stale ||
        k.sumOf !== k.tick ||
        (k.sumOn !== world.tick && !keep?.forHisTick)
      ) {
        k.stale = false;
        k.sumOf = k.tick;
        k.sumOn = world.tick;
        k.own = undefined;
        k.next = undefined;
      }
    };
    const mine = (): HeadDrawnSummed => {
      settle();
      return (k.own ??= sum(world, k.sumOf, k.ctx));
    };
    // The same seven, in the same order, as `headRead` lays them: listed (a copy or the bytes of the READ hold
    // p, q, halfM, radiusM, mouth, cigar and next), while the read itself is not listed on his row. `cigar` (the
    // lead's B3208 (2)) is of the same sum as p, q and mouth: asking it makes no second sum.
    k.read = {
      get p() {
        return mine().p;
      },
      get q() {
        return mine().q;
      },
      get halfM() {
        return halfM ?? mine().halfM;
      },
      get radiusM() {
        return size ? size.radiusM : mine().radiusM;
      },
      get mouth() {
        return mine().mouth;
      },
      get cigar() {
        return mine().cigar;
      },
      get next() {
        settle();
        if (!k.next) {
          const n = next
            ? next(world, k.sumOf, k.ctx)
            : sum(world, k.sumOf + 1, k.ctx);
          k.next = { p: n.p, q: n.q, ...(n.mouth ? { mouth: n.mouth } : {}) };
        }
        return k.next;
      },
    };
    return k;
  };
  const lay = (world: World, T: number, ctx: Ctx): void => {
    const s = world.men[man];
    if (!s) return;
    let kept = keptOf.get(world);
    if (!kept) {
      kept = keptFor(world, T, ctx);
      keptOf.set(world, kept);
    }
    const k = kept;
    k.tick = T;
    k.ctx = ctx;
    k.stale = true;
    // The read is laid once on his row, and again if his system has made the row anew.
    if (k.row === s) return;
    k.row = s;
    Object.defineProperty(s, "headDrawn", {
      enumerable: false,
      configurable: true,
      get: (): HeadDrawnRead => k.read,
    });
  };
  return {
    ...system,
    init(world, ctx) {
      system.init(world, ctx);
      lay(world, world.tick, ctx);
    },
    step(world, inputs, tick, ctx) {
      system.step(world, inputs, tick, ctx);
      lay(world, tick + 1, ctx);
    },
  };
};
