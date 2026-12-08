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

/**
 * The sum for a tick: a function of the world and the tick alone. `next` is written here, not by the sum.
 * `carry`: numbers of the sum's own that ride in the slice from tick to tick (Sal's: his head at the two
 * ends of a step of his body, so that the face player is not asked on the ticks between). A sum that gives none is asked whole on
 * every tick, twice (once for the tick, once for the tick after), as before; a tick after one whose `next` gave
 * none is summed whole.
 */
export type HeadDrawnSum = (
  world: Readonly<World>,
  tick: number,
  ctx: Ctx,
  carry?: readonly number[],
) => Omit<NonNullable<ManState["headDrawn"]>, "next" | "carry"> & {
  carry?: readonly number[];
};

const turn = (q: readonly number[]): [number, number, number, number] => [
  tidy(q[0]!),
  tidy(q[1]!),
  tidy(q[2]!),
  tidy(q[3]!),
];

/** What is drawn of the stand-in (it steps with no change of state) and the slice itself: not his words. */
const NOT_WORDS: ReadonlySet<string> = new Set([
  "head",
  "mouth",
  "handL",
  "handR",
  "headDrawn",
]);
/**
 * His state's first level but for NOT_WORDS, as a list (the keys in the state's own order), taken before the step
 * and asked after it: every field the same number, word or object (an object made anew by the step: the same
 * by its JSON), and the same fields. MEASURED Dec 7, 2026:
 * said by JSON of the whole state this question cost 0.06 ms a tick of a night, by a copy of the state 0.02. A
 * list changed in place (his inbox, his lastVariant) is not seen here; the rows of
 * tests/scene.sal.head-slice.test.ts judge what is written.
 */
const wordsOf = (s: Readonly<Record<string, unknown>>): unknown[] => {
  const out: unknown[] = [];
  for (const k in s) if (!NOT_WORDS.has(k)) out.push(k, s[k]);
  return out;
};
const sameWords = (
  was: readonly unknown[],
  s: Readonly<Record<string, unknown>>,
): boolean => {
  let i = 0;
  for (const k in s) {
    if (NOT_WORDS.has(k)) continue;
    if (was[i] !== k) return false;
    const a = was[i + 1];
    const b = s[k];
    if (!Object.is(a, b)) {
      // A list or record made anew by the step with the same content is the same word.
      if (typeof a !== "object" || typeof b !== "object" || !a || !b)
        return false;
      if (JSON.stringify(a) !== JSON.stringify(b)) return false;
    }
    i += 2;
  }
  return i === was.length;
};

/**
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 *
 * With a carry (see HeadDrawnSum): on a tick his own state did not change on, p and q are the `next` written on
 * the tick before, and `next` alone is summed, with the carry; on a tick it changed on, and at the start, `sum`
 * is asked afresh. So what moves his head from outside his own state inside one tick (his glass's fill in a sip,
 * a card setting off) reaches p one tick late; the rows of tests/scene.sal.head-slice.test.ts judge it.
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
): System => {
  const write = (
    world: World,
    T: number,
    ctx: Ctx,
    was?: { words: readonly unknown[]; slice: ManState["headDrawn"] },
  ): void => {
    const s = world.men[man];
    if (!s) return;
    const before = was?.slice;
    const same =
      before !== undefined &&
      before.carry !== undefined &&
      before.next !== undefined &&
      sameWords(was!.words, s as unknown as Record<string, unknown>);
    const at = same
      ? {
          ...before,
          p: before.next!.p,
          q: before.next!.q,
          mouth: before.next!.mouth,
        }
      : sum(world, T, ctx);
    const after = next
      ? next(world, T, ctx, at.carry)
      : sum(world, T + 1, ctx, at.carry);
    s.headDrawn = {
      p: same ? at.p : tidy3(at.p),
      q: same ? at.q : turn(at.q),
      halfM: at.halfM,
      radiusM: at.radiusM,
      ...(at.mouth ? { mouth: same ? at.mouth : tidy3(at.mouth) } : {}),
      next: {
        p: tidy3(after.p),
        q: turn(after.q),
        ...(after.mouth ? { mouth: tidy3(after.mouth) } : {}),
      },
      ...(after.carry ? { carry: after.carry } : {}),
    };
  };
  return {
    ...system,
    init(world, ctx) {
      system.init(world, ctx);
      write(world, 0, ctx);
    },
    step(world, inputs, tick, ctx) {
      const his = world.men[man];
      const was = his?.headDrawn?.carry
        ? {
            words: wordsOf(his as unknown as Record<string, unknown>),
            slice: his.headDrawn,
          }
        : undefined;
      system.step(world, inputs, tick, ctx);
      write(world, tick + 1, ctx, was);
    },
  };
};
