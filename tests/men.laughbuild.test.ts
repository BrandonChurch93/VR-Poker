// WHAT THE LAUGH'S OVERLAY ASKS OF A DRAW (the lead's B3717 (3), B3754, Dec 8, 2026).
//
// The wrist's builder found one draw of Sal at 50.7 ms on the whole night of seed 2 (tick 9,668; the draws round it
// 2.6 ms). MEASURED Dec 8, 2026, 8:14 AM MT (scratch of 72608c07, night.first, list read, seeds 2, 1987 and 3, both
// tiers): src/scenes/men/laughover.ts builds the overlay once for a body, in the first draw that lays a laugh over an
// action, and that build poses the home pose and EVERY step of EVERY laugh clip of the body's file through the
// caller's pose: Sal 216 poses (5 clips, 215 steps; his pose with its guards), 39.2 to 61.1 ms in the build on six
// reads; Donnie 151 poses (6 clips, 150 steps), 1.3 to 3.2 ms. Vince's drawer did not call it then.
//
// THREE MEN (the lead's B4018 (1), Dec 8, 2026): Vince's row D2.r04 is in the table of beats and his drawer makes
// the overlay as Donnie's does, so he is read here with the other two, held to the same bars (a) and (b). The
// floors of "the read is made" (more than 40 draws, more than 100 steps of his laugh clips, more than 700 turns
// compared) were sized on Sal's and Donnie's clips; Vince has two laugh clips (vince.action.laugh.1 and
// vince.act.C6.21.1). No floor is invented for him: his read is held to be made where the overlay is built with
// more than 0 steps and turns, and the counts are printed. His DRAWS have no floor: MEASURED 0 on these three
// nights, both tiers (D2.r04 falls under no action of the game in them), so on his row (a) an empty read is not
// let pass: with 0 draws it holds that his overlay asked poses at all (54) and every one outside the draws. His
// laid draws are read from a made start in tests/men.laughover (D2.r04 under his look at his cards).
//
// THE BARS (named in my 8:15 AM MT mail, ruled by the lead's B3754 (1); none is tuned toward):
//   (a) no draw of a man asks the overlay for more than 2 poses. (As first named: "the home pose and the one step
//       it lays". That was named without reading what the caller hands it: a laugh pose the drawn pose still holds
//       is taken off before the step is laid, one pose more. The lead's B3772 (1): the bar stays 2, the home pose
//       is read at the man's making, outside any draw; a draw then asks the pose carried and the step laid.)
//   (b) the turns the overlay keeps for every clip and step are the same bit for bit as the whole build's, both tiers
//       (the every-tick hash of the bones on seeds 2 and 3 is a print beside this file, not a row of it);
//   (c) the build's ms in one draw stands in the title as a number, no bar.
//
// WITH THE HOME POSE READ AT THE MAN'S MAKING and each laugh step read when it is first laid (the lead's B3772 (1),
// road (i)), MEASURED Dec 8, 2026, 9:08 to 9:12 AM MT, both tiers the same counts: laugh poses a drawer hands the
// overlay to take off, each time a laugh is laid: Donnie 0 or 1 on every one of 120, 92 and 60 times (seeds 2, 1987,
// 3); Sal 0 or 1 on 92 of 92 (seed 2), 2 on 24 of 152 (seed 1987), 2 on 12 of 260 (seed 3). The most poses in one
// draw: Donnie 2 on all three; Sal 2 on seeds 2 and 3 and 3 ON SEED 1987 (tick 25,044: two laugh poses of his blend
// chain taken off and the step laid, none of the three read before; 0.4 ms rough, 0.5 ms film in them). The lead's
// B3791 (1): "Donnie's rows land green; Sal's row on seed 1987 stands red by name (3 poses against 2, 0.5 ms at
// most) with the number in its title; no bar moved." So two rows of this file are red by name: rough and film,
// Sal, seed 1987.
//
// WITH EVERY STEP READ AT THE MAN'S MAKING (the lead's B3832 (1), Dec 8, 2026: "Try 1 is taken as the second commit
// over e0df671e: every step read at his making, 0 poses in any draw"): at tick 25,044 the three poses fall in the
// FIRST draw of an overlay (the draw of the overlay before it is tick 14,676), so there is no earlier draw to read a
// pose ahead in. src/scenes/men/laughover.ts now reads the home pose and every step where the overlay is made.
// MEASURED Dec 8, 2026, 9:44 AM MT (scratch, a gate's lane beside it; seeds 2, 1987, 3): the most poses in one draw
// none (0), every man, seed and tier; poses at the making Sal 216, Donnie 151, where a night's draws lay or take
// off 26 to 61 of Sal's (with the home pose) and 14 to 27 of Donnie's; ms in the making, once a man: Sal rough 36.8,
// 37.1, 36.9, film 39.2, 40.0, 44.8; Donnie rough 1.5, 1.3, 1.3, film 2.3, 2.3, 2.2; turns off the whole build's 0
// of 1,505 and 0 of 1,050. No row of this file is red by name any more; bar (a) stands at 2 and is not moved. Each
// read prints the making's ms and the count made against the count the night asks.
//
// The read: night.first seeds 2, 1987 and 3 (the lead's B3791 (1): "The row reads all three seeds"), each tier,
// stepped whole; Sal, Donnie and Vince are drawn on every tick on which a laugh may be laid over (`laidOverOf` of the
// man's slice is not null), which is every draw that can touch the overlay. The
// overlay's poses are counted where it asks them: the `pose` the drawer hands `makeLaughOver` is wrapped (the man
// by his clips' names), and so is its `over`, for the count of laugh poses a drawer hands it to take off.
import type * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
type Made = { man: { root: unknown; bones: readonly unknown[] }; pose: (name: string, step: number) => void; laughs: ReadonlyMap<string, number>; home: { name: string; step: number }; body: { turnsAt(name: string, step: number): readonly THREE.Quaternion[] | null } | null };
const seen = vi.hoisted(() => ({ poses: {} as Record<string, number>, ms: {} as Record<string, number>, made: {} as Record<string, unknown>, carried: {} as Record<string, number[]>, asked: {} as Record<string, Set<string>> }));
vi.mock("../src/scenes/men/laughover", async (original) => {
  const real = await original<typeof import("../src/scenes/men/laughover")>();
  return {
    ...real,
    makeLaughOver: (man: Parameters<typeof real.makeLaughOver>[0], pose: (name: string, step: number) => void, laughs: ReadonlyMap<string, number>, home: { name: string; step: number }) => {
      const who = [...laughs.keys()].some((n) => n.startsWith("sal.")) ? "Sal" : [...laughs.keys()].some((n) => n.startsWith("vince.")) ? "Vince" : "Donnie";
      const counted = (name: string, step: number): void => {
        const t = performance.now();
        pose(name, step);
        seen.ms[who] = (seen.ms[who] ?? 0) + performance.now() - t;
        seen.poses[who] = (seen.poses[who] ?? 0) + 1;
      };
      const made = real.makeLaughOver(man, counted, laughs, home);
      // (how many laugh poses the drawer hands it to take off, each time it lays a laugh)
      const body = made && {
        ...made,
        over: (laid: Parameters<typeof made.over>[0], carried: Parameters<typeof made.over>[1] = []) => {
          if (laid && laid.size > 0) (seen.carried[who] ??= []).push(carried.length);
          // (which steps the night's draws lay or take off: the laid step by the clip's steps, or held on its last;
          // a carried one held on its last, as `over` takes them)
          if (laid && laid.size > 0 && laughs.has(laid.name)) {
            const held = (name: string, step: number): number => Math.min(Math.floor(laughs.get(name)!) - 1, Math.max(0, Math.floor(step)));
            const n = Math.floor(laughs.get(laid.name)!);
            const asked = (seen.asked[who] ??= new Set<string>());
            asked.add(`${laid.name} ${laid.held === true ? held(laid.name, laid.step) : ((Math.floor(laid.step) % n) + n) % n}`);
            for (const c of carried) if (laughs.has(c.name) && c.share !== 0) asked.add(`${c.name} ${held(c.name, c.step)}`);
          }
          return made.over(laid, carried);
        },
      };
      seen.made[who] = { man, pose, laughs, home, body };
      return body;
    },
  };
});
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { wholeLaughTurns } from "../src/scenes/men/laughover";
import { laidOverOf } from "../src/scenes/men/laughs";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

const SEEDS = [2, 1987, 3] as const;
type Seed = (typeof SEEDS)[number];
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const MEN = ["Sal", "Donnie", "Vince"] as const;
type Man = (typeof MEN)[number];
/** (a): the most poses the overlay may ask in one draw. */
const POSES_A_DRAW_MOST = 2;
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));

interface Read { inMs: number; asked: number; draws: number; built: boolean; most: number; mostAt: string; mostMs: number; all: number; inDraws: number; carried: string; clips: number; steps: number; off: number; offAt: string; compared: number }
const reads = new Map<string, Promise<Record<Man, Read>>>();
const readOf = (SEED: Seed, tier: Tier): Promise<Record<Man, Read>> => {
  let r = reads.get(`${SEED} ${tier}`);
  if (!r) {
    r = (async () => {
      await readTheList();
      for (const who of MEN) { seen.poses[who] = 0; seen.ms[who] = 0; seen.carried[who] = []; seen.asked[who] = new Set<string>(); delete seen.made[who]; }
      const seated = await seatMen(tier);
      seated.enter();
      const sal = await joinFromDisk(tier);
      seatSal(sal, config);
      const draw: Record<Man, (w: World) => unknown> = {
        Sal: (w) => sal.drawAt(w as never, w.tick),
        Donnie: (w) => seated.men.Donnie.drawAt(w, w.tick),
        Vince: (w) => seated.men.Vince.drawAt(w, w.tick),
      };
      const out = {} as Record<Man, Read>;
      for (const who of MEN) out[who] = { inMs: 0, asked: 0, draws: 0, built: false, most: 0, mostAt: "", mostMs: 0, all: 0, inDraws: 0, carried: "", clips: 0, steps: 0, off: 0, offAt: "", compared: 0 };
      try {
        const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
        const world = (): World => night.engine.world as World;
        for (let n = 0; n < 400000 && !world().game.over; n++) {
          night.engine.step(1);
          const w = world();
          for (const who of MEN) {
            if (laidOverOf((w.men as unknown as Record<Man, never>)[who], w.tick, K, () => "x") === null) continue;
            const o = out[who];
            const had = seen.poses[who]!, hadMs = seen.ms[who]!;
            draw[who](w);
            o.draws++;
            const asked = seen.poses[who]! - had;
            o.inDraws += asked;
            o.inMs += seen.ms[who]! - hadMs;
            if (asked > o.most) { o.most = asked; o.mostMs = seen.ms[who]! - hadMs; o.mostAt = `${asked} poses in the draw of tick ${w.tick}, ${o.mostMs.toFixed(1)} ms in them`; }
          }
        }
        // (b): what the overlay keeps against the whole build, with what the drawer itself handed it; the overlay is
        // asked from the last clip and step to the first.
        for (const who of MEN) {
          const o = out[who];
          const made = seen.made[who] as Made | undefined;
          o.all = seen.poses[who]!;
          o.asked = seen.asked[who]?.size ?? 0;
          const handed = seen.carried[who] ?? [];
          const by = new Map<number, number>();
          for (const n of handed) by.set(n, (by.get(n) ?? 0) + 1);
          o.carried = `${handed.length} times a laugh was laid, laugh poses handed to take off: ${[...by].sort((a, b) => a[0] - b[0]).map(([n, times]) => `${n} on ${times}`).join(", ") || "none"}; the most ${handed.reduce((a, b) => Math.max(a, b), 0)}; the first time ${handed[0] ?? "none"}`;
          if (!made || !made.body) continue;
          o.built = true;
          const whole = wholeLaughTurns(made.man as never, made.pose, made.laughs, made.home)!;
          const names = [...made.laughs.keys()].reverse();
          o.clips = names.length;
          for (const name of names) {
            const rows = whole.get(name)!;
            o.steps += rows.length;
            for (let st = rows.length - 1; st >= 0; st--) {
              const kept = made.body.turnsAt(name, st);
              const want = rows[st]!;
              for (let i = 0; i < want.length; i++) {
                o.compared++;
                const a = kept?.[i], b = want[i]!;
                if (!a || !Object.is(a.x, b.x) || !Object.is(a.y, b.y) || !Object.is(a.z, b.z) || !Object.is(a.w, b.w)) {
                  if (o.off++ === 0) o.offAt = `${name} step ${st}, bone ${i} of the trunk: kept ${a ? [a.x, a.y, a.z, a.w].join(", ") : "none"}, the whole build ${[b.x, b.y, b.z, b.w].join(", ")}`;
                }
              }
            }
          }
        }
      } finally {
        seated.leave();
        sal.dispose();
      }
      for (const who of MEN) {
        const o = out[who];
        console.log(`LAUGHBUILD ${tier} night.first seed ${SEED} ${who}: ${o.draws} draws on ticks where a laugh may be laid over; the overlay ${o.built ? "built" : "NOT built"}; poses it asked in all ${o.all}, of them ${o.all - o.inDraws} outside the draws (at his making, the home pose and every step: ${(seen.ms[who]! - o.inMs).toFixed(1)} ms in them) against ${o.asked} steps the night's draws lay or take off (${o.asked + 1} with the home pose); ${o.carried}; the most in one draw: ${o.mostAt || "none"}; ${o.clips} clips, ${o.steps} steps; turns compared with the whole build ${o.compared}, off ${o.off}${o.off ? ` (the first: ${o.offAt})` : ""}`);
      }
      return out;
    })();
    reads.set(`${SEED} ${tier}`, r);
  }
  return r;
};

/** (c), a number and no bar: the build's ms in one draw as it was, six reads (seeds 2, 1987, 3; rough and film), Dec 8, 2026, 8:14 AM MT; and at the making now, 9:44 AM MT. */
const MS: Record<Man, string> = {
  Sal: " (no bar: the whole build was in one draw, 216 poses, 39.2 to 61.1 ms on six reads; at his making now, rough 36.8 to 37.1 ms, film 39.2 to 44.8 ms)",
  Donnie: " (no bar: the whole build was in one draw, 151 poses, 1.3 to 3.2 ms on six reads; at his making now, rough 1.3 to 1.5 ms, film 2.2 to 2.3 ms)",
  Vince: " (no bar: made at his making since B4018 (1); its poses and ms are printed by the read; with 0 draws to read, every pose asked is asked outside the draws)",
};
/**
 * The floors of "the read is made" (sized on Sal's and Donnie's clips). Vince: steps and turns more than 0; his
 * draws have NO floor and are printed: MEASURED Dec 8, 2026, 1:55 PM MT, 0 draws of these three nights lay his
 * overlay, both tiers (his one row of the table, D2.r04, falls under no action of the game in them; a scan of
 * the page's nights of seeds 1987 and 2 to 12 read 0 of 40 sayings under one). His row (a) below is then held
 * on what there is to read: every pose his overlay asks is asked at his making, none in a draw.
 */
const MADE: Record<Man, { draws: number; steps: number; compared: number }> = {
  Sal: { draws: 40, steps: 100, compared: 700 },
  Donnie: { draws: 40, steps: 100, compared: 700 },
  Vince: { draws: -1, steps: 0, compared: 0 },
};

/** Rows that stand red by name, by the lead's ruling, with their number: none since every step is read at the making (B3832 (1)). */
const RED: Record<string, string> = {};

for (const seed of SEEDS) describe(`B3717 (3), B3754, B3791 (1): what the laugh's overlay asks of a draw (night.first seed ${seed}, Sal, Donnie and Vince drawn on every tick where a laugh may be laid over)`, () => {
  for (const tier of TIERS) {
    it(`${tier}: the read is made: the overlay is built for Sal, for Donnie and for Vince and laid on draws of Sal and of Donnie; Vince's draws are printed with no floor (0 where no row of his falls under an action of the game)`, async () => {
      const x = await readOf(seed, tier);
      for (const who of MEN) {
        expect(x[who].built, `${who}: the overlay was not built`).toBe(true);
        expect(x[who].draws, `${who}: draws`).toBeGreaterThan(MADE[who].draws);
        expect(x[who].steps, `${who}: steps of his laugh clips`).toBeGreaterThan(MADE[who].steps);
      }
    }, 240_000);
    for (const who of MEN) {
      it(`${tier}, ${who}: no draw asks the overlay for more than ${POSES_A_DRAW_MOST} poses${MS[who]}${RED[`${seed} ${who}`] ?? ""}`, async () => {
        const x = await readOf(seed, tier);
        expect(x[who].most, `the most in one draw: ${x[who].mostAt}`).toBeLessThanOrEqual(POSES_A_DRAW_MOST);
        // An empty read does not pass: with no draw to read (Vince on these nights) the row holds that his
        // overlay asked its poses at all and asked every one of them outside the draws.
        if (x[who].draws === 0) {
          expect(x[who].all, `${who}: poses asked in all`).toBeGreaterThan(0);
          expect(x[who].inDraws, `${who}: poses asked in draws`).toBe(0);
        }
      }, 240_000);
      it(`${tier}, ${who}: the trunk's turns the overlay keeps are the whole build's bit for bit, every clip and step`, async () => {
        const x = await readOf(seed, tier);
        expect(x[who].compared).toBeGreaterThan(MADE[who].compared);
        expect(x[who].off, `turns off: the first ${x[who].offAt}`).toBe(0);
      }, 240_000);
    }
  }
});
