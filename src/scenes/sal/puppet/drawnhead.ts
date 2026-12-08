// world.men.<man>.headDrawn: WHERE A BUILT MAN'S HEAD IS DRAWN, written on every tick (the lead's B2923 (3), B2948
// and B2972 (2), Dec 7, 2026).
//
// A man's system (system.ts) writes `head`, the stand-in puppet's head, which is not where a built man's head is
// drawn. A man who can sum where his built head stands without his files (Sal: src/scenes/sal/built/headdrawn.ts)
// wraps his system with this: after the system's own init and step, in its own slot, the sum is written on his
// slice as `headDrawn` { p, q, halfM, radiusM, next }. system.ts is not touched and the game's own line still
// names the drawer alone:
//   export const system = withHeadDrawn(makeManSystem(SAL, { drawer: builtSal() }), "Sal", sum, next);
//
// `next` (B2972 (2)): p and q of the same sum asked for the tick after, from the state this step leaves. The
// hands and the table step before the men (src/core/world.ts, SYSTEM_ORDER), so on their step to tick t they read
// the slice of tick t - 1: `next` there is his head as it is drawn on tick t, but for a tick on which his state
// changes (a new action starts), which the state of the tick before cannot know. A system that steps after the
// men (the shop) and a draw read `p` and `q`.
import type { Ctx, ManState, System, World } from "../../../core/world";
import { tidy, tidy3 } from "./vec";

/** The sum for a tick: a function of the world and the tick alone. `next` is written here, not by the sum. */
export type HeadDrawnSum = (
  world: Readonly<World>,
  tick: number,
  ctx: Ctx,
) => Omit<NonNullable<ManState["headDrawn"]>, "next">;

const turn = (q: readonly number[]): [number, number, number, number] => [
  tidy(q[0]!),
  tidy(q[1]!),
  tidy(q[2]!),
  tidy(q[3]!),
];

/**
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
): System => {
  const write = (world: World, T: number, ctx: Ctx): void => {
    const s = world.men[man];
    if (!s) return;
    const at = sum(world, T, ctx);
    const after = next ? next(world, T, ctx) : sum(world, T + 1, ctx);
    s.headDrawn = {
      p: tidy3(at.p),
      q: turn(at.q),
      halfM: at.halfM,
      radiusM: at.radiusM,
      next: { p: tidy3(after.p), q: turn(after.q) },
    };
  };
  return {
    ...system,
    init(world, ctx) {
      system.init(world, ctx);
      write(world, 0, ctx);
    },
    step(world, inputs, tick, ctx) {
      system.step(world, inputs, tick, ctx);
      write(world, tick + 1, ctx);
    },
  };
};
