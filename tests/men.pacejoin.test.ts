// THE TURN AN ACTION BEGINS FROM IS THE TURN THAT WAS DRAWN, ON BOTH JOINS (the lead's B4690 (1), Dec 8, 2026:
// "Line 422: the read is to be HELD. A turn begins from what was drawn").
//
// WHAT WAS WRONG. After a change of action the look's turn of the shoulders is paced from where it stood on the
// tick before the action's first (`paceBeforeOf` in src/scenes/donnie/built/man.ts and src/scenes/vince/built/man.ts;
// the tick is `lookTickBefore`, src/scenes/men/reach.ts). That tick lies between two steps of his body. On such a
// tick the drawing holds his shoulders at his face's yaw of his body's last whole step, whether his face is joined
// in steps or smooth (the lead's B2864). `paceBeforeOf` read the face of the tick itself, with no hold: joined in
// steps the face stands on the step and the read is the drawn yaw; joined smooth (the page) it was the eased yaw,
// which was never drawn. So on the page a turn began from a yaw his shoulders had not stood at.
//
// THE ROW. The night of night.first at seed 3 in capture with autoplay, played twice: with no list read (as
// tests/men.siprelease, men.headturn and men.sip played it until the lead's B4861 (2) gave them the page's
// nights) and with the sound's list read first (as the page plays it). On each, both men joined in steps and joined smooth on the one world, rough, EVERY tick of 60,000 to 64,000
// drawn. The bar: the shoulders' yaw of the face `drawAt` returns is the same on the two joins (to 1e-9 rad) on
// every one of those ticks. Printed with no bar: the head's yaw on the ticks his body steps on.
// What the row cannot read: `pace.before` itself, which `drawAt` does not return. It was read by a scratch hook
// (a print, numbers below); the row reads what it does to the drawing.
//
// MEASURED Dec 8, 2026 (Node, rough). On 93d17924, before the hold, this row reads 2 failed (2), 60 s:
//   Donnie, no list read: the shoulders' yaw differs on 12 ticks (61,704 to 61,715, most 0.022489 rad); the head's
//     on 3 of his body's step ticks (most 0.022184 rad). On tick 61,703 both joins drew 0.059713 rad; the read
//     answered 0.059713 joined in steps and 0.037225 joined smooth (the scratch hook).
//   Donnie, the list read first: 40 ticks (60,560 to 60,599, most 0.021697 rad); the head's on 10 (most 0.021546).
//   Vince, no list read: 12 ticks (60,376 to 60,387, each under 0.0000005 rad); the head's on 3. The scratch hook:
//     the read's answer differs between his joins on 124 ticks there (60,376 to 60,499, most 0.000398 rad).
//   Vince, the list read first: 0 ticks.
// Over the whole list-read night of seed 3 (ticks 0 to 102,169, a scratch probe on 93d17924, every tick): Donnie's
// shoulders' yaw differed between the joins on 952 ticks in 45 runs, Vince's on 484 ticks in 21 runs (most 0.021162
// rad). With the one read held in a scratch copy of each man.ts the same probe read 0 ticks on all four above and 0
// over the whole night for each man, `pace.before` the same on every tick. So that night shows no unheld read left
// at the other reads of `lookTickBefore` in those files, and they stand as they were.
// A count of one seed's 4,001 ticks on two nights, not a proof.
//
// THE JOIN'S READ, AND ITS GUARD ROW, NEVER SEEN RED (the lead's B4799 (3), Dec 9, 2026). A second read of the
// tick before stood unheld on the smooth join: `joinedPaceOf` in Donnie's man.ts (the turn before the step an
// action was joined on), and its twin in the sum (src/scenes/men/headsum.ts). MEASURED on cf3cf59d by scratch
// probes with hooks (rough, the list read first, every tick drawn). Over the whole night of seed 1987 Donnie's
// `pace.before` stood apart between his joins on 104 ticks in one run (56,584 to 56,687, 0.000260 rad; "lean
// back" since 56,572: the read named tick 56,583 and answered -0.008211 rad joined in steps, -0.008470 joined
// smooth, and both joins drew -0.008211 on 56,583), and on 0 ticks of the whole nights of seeds 2 and 3; his
// shoulders' yaw DRAWN was the same on both joins on every tick of the three nights. On ticks 56,300 to 56,800
// of seed 1987 the read's own answer stood apart between his joins on 164 ticks, and the sum's twin on the same
// count (164, 0.000260 rad). With the read held in a scratch copy of his man.ts: `pace.before` the same on
// every tick of the whole nights of seeds 1987, 2 and 3 (122,309, 71,632 and 102,170 ticks) and the drawn yaw
// as it was on both joins; with the sum's twin held in a scratch copy, its answer the same on those 501 ticks.
// The two holds are in his man.ts and in headsum.ts with this row.
// VINCE'S TWIN (`joinedPaceOf` in his man.ts) WAS LEFT AS IT WAS in that commit: on the whole nights of seeds 3,
// 2 and 1987 it was read on 224, 0 and 0 ticks and answered the same on his two joins on every one, and the
// same with a hold in a scratch copy; those nights do not show the unheld read for him. The sum's line is one
// line for both men, so his sum held where his body's read did not. IT IS HELD SINCE, in a commit of its own
// (the lead's B4834, Dec 9, 2026: "a sum that holds where the body does not is no twin of the body"), with no
// number of those nights changed; its rows are tests/men.joinread.
// THE ROW: seed 1987, the list read first, ticks 56,300 to 56,800, the same bar as above (the shoulders' yaw
// drawn the same on the two joins, both men). IT HAS NEVER BEEN SEEN RED: the drawn yaw was the same there
// before the hold as after it, so the row does not show the hold; it guards what is drawn on those ticks.
// `pace.before` is not told out of the draw for tests (B4799 (3)); no row reads it. Counts, not a proof.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 3;
const FROM = 60_000;
const TO = 64_000;
/** The guard row's night and ticks (B4799 (3)). */
const GUARD_SEED = 1987;
const GUARD_FROM = 56_300;
const GUARD_TO = 56_800;
/** The sound's list, read once in this process (it is kept once read: src/sound/testing/listread.ts). */
let listWas: Promise<unknown> | null = null;
const listFirst = async (): Promise<void> => { await (listWas ??= readTheList()); };
/** Two yaws nearer than this are the same yaw (radians). */
const SAME_RAD = 1e-9;
const k = config.clock.tickHz / config.clock.puppetStepHz;

type Yaws = { shoulders: number; head: number };
type Join = { stepped: boolean; yawsAt: (world: World, tick: number) => Yaws };
const NAMES = ["Donnie", "Vince"] as const;
type Name = (typeof NAMES)[number];

const joinsOf = async (name: Name): Promise<{ steps: Join; smooth: Join }> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const file = name.toLowerCase();
  const make = async (stepped: boolean): Promise<Join> => {
    const b = await parseGlb(repoPath("public", "assets", "men", `${file}-body.rough.glb`));
    const h = await parseGlb(repoPath("public", "assets", "men", `${file}-head.rough.glb`));
    const options = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf(name, "rough", h.scene), lines, stepped } as never;
    const man = name === "Donnie" ? joinDonnie(options) : joinVince(options);
    if (name === "Donnie") seatDonnie(man as never, config);
    else seatVince(man as never, config);
    return {
      stepped: man.stepped,
      yawsAt: (world, tick) => {
        const face = (man.drawAt(world as never, tick) as unknown as { face: { shoulders: { yaw: number }; head: { yaw: number } } }).face;
        return { shoulders: face.shoulders.yaw, head: face.head.yaw };
      },
    };
  };
  return { steps: await make(true), smooth: await make(false) };
};

/** Plays the night of `seed` to `from`, draws both joins of both men on every tick to `to`, and holds the bar. */
const read = async (night: string, seed: number, from: number, to: number): Promise<void> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = played.engine.world as World;
  const men = { Donnie: await joinsOf("Donnie"), Vince: await joinsOf("Vince") };
  for (const name of NAMES) {
    expect(men[name].steps.stepped, name).toBe(true);
    expect(men[name].smooth.stepped, name).toBe(false);
  }
  while (world.tick < from) played.engine.step(Math.min(500, from - world.tick));
  const got = { Donnie: { drawn: 0, differ: 0, most: 0, first: -1, last: -1, head: 0, headMost: 0 }, Vince: { drawn: 0, differ: 0, most: 0, first: -1, last: -1, head: 0, headMost: 0 } };
  for (; world.tick <= to && !world.game.over; played.engine.step(1)) {
    for (const name of NAMES) {
      const a = men[name].steps.yawsAt(world, world.tick);
      const b = men[name].smooth.yawsAt(world, world.tick);
      const g = got[name];
      g.drawn++;
      const d = Math.abs(a.shoulders - b.shoulders);
      if (d > SAME_RAD) {
        g.differ++;
        g.most = Math.max(g.most, d);
        if (g.first < 0) g.first = world.tick;
        g.last = world.tick;
      }
      if (world.tick % k === 0) {
        const dh = Math.abs(a.head - b.head);
        if (dh > SAME_RAD) { g.head++; g.headMost = Math.max(g.headMost, dh); }
      }
    }
  }
  for (const name of NAMES) {
    const g = got[name];
    console.log(
      `PACEJOIN ${night}, seed ${seed}, ${name}: ${g.drawn} ticks drawn (${from} to ${to}); the shoulders' yaw differs between the join in steps and the smooth join on ${g.differ} ticks` +
        (g.differ ? ` (${g.first} to ${g.last}, most ${g.most.toFixed(6)} rad)` : "") +
        `; the head's yaw on the body's step ticks on ${g.head}` + (g.head ? ` (most ${g.headMost.toFixed(6)} rad)` : "") + " (no bar)",
    );
  }
  for (const name of NAMES) {
    expect(got[name].drawn, `${name}, ${night}: ticks drawn`).toBe(to - from + 1);
    expect(got[name].differ, `${name}, ${night}: ticks on which the shoulders' yaw differs between the joins`).toBe(0);
  }
};

describe("the turn an action begins from is the turn that was drawn, joined in steps or smooth", () => {
  it("on the night with no list read, both joins of each man draw the same shoulders' yaw on every tick", async () => {
    await read("no list read", SEED, FROM, TO);
  }, 300_000);
  it("on the night with the sound's list read first, both joins of each man draw the same shoulders' yaw on every tick", async () => {
    await listFirst();
    await read("the list read first", SEED, FROM, TO);
  }, 300_000);
  it(`the guard row, never seen red (B4799 (3)): on seed ${GUARD_SEED}'s night with the list read first, ticks ${GUARD_FROM} to ${GUARD_TO}, both joins of each man draw the same shoulders' yaw on every tick`, async () => {
    await listFirst();
    await read("the list read first", GUARD_SEED, GUARD_FROM, GUARD_TO);
  }, 300_000);
});
