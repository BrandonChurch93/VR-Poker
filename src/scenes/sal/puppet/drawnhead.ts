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
// same object. `next` is made the same way, the first time it is read, and alone: a reader of `next`, halfM and
// radiusM makes one sum. A night nobody reads his head in makes no sum.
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
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
  size?: HeadDrawnSize,
): System => {
  // What is kept, by world (a night's own; nothing of it is in the world's state): the row the read is laid on,
  // the tick his state stands on, and the read once it has been asked for, with the world's tick it was asked on.
  // The world's tick goes on after ALL the systems of a step: a read made by a system that steps after the men
  // (his state a tick on, the systems after him not yet) is kept for that step alone, so that a read after the
  // step is the sum of the whole world of that tick whoever read before.
  interface Kept {
    row: object | null;
    tick: number;
    ctx: Ctx;
    read: HeadDrawnRead | undefined;
    readOn: number;
  }
  const keptOf = new WeakMap<object, Kept>();
  const lay = (world: World, T: number, ctx: Ctx): void => {
    const s = world.men[man];
    if (!s) return;
    let kept = keptOf.get(world);
    if (!kept) {
      kept = { row: null, tick: T, ctx, read: undefined, readOn: -1 };
      keptOf.set(world, kept);
    }
    const k = kept;
    k.tick = T;
    k.ctx = ctx;
    k.read = undefined;
    // The read is laid once on his row, and again if his system has made the row anew.
    if (k.row === s) return;
    k.row = s;
    Object.defineProperty(s, "headDrawn", {
      enumerable: false,
      configurable: true,
      get: (): HeadDrawnRead => {
        if (!k.read || k.readOn !== world.tick) {
          const T0 = k.tick;
          const on = world.tick;
          k.readOn = on;
          k.read = headRead(
            () => sum(world, T0, k.ctx),
            () => (next ? next(world, T0, k.ctx) : sum(world, T0 + 1, k.ctx)),
            () => k.tick === T0 && world.tick === on,
            size,
          );
        }
        return k.read;
      },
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
