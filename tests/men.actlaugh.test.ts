// A LAUGHING LINE WHOSE ACT IS NOT DONE HAS THE LAUGH IN THE BODY (the lead's B2130 (3), B2153 (6), B2192 (4), Dec 6,
// 2026: "a laughing line with no laugh in the body while he shuffles or reads his cards"; "the bar is 0 drawn steps
// of a laugh with none in the body, and no step under 0.60 of the whole"). A line of the three men whose act is the
// laugh (CHARACTERS[man].flags.acts) and whose act is not done on the line's first step, because the game has him
// at something or for another reason, is laid over what he does (B1581 (2): src/scenes/men/laughs.ts,
// src/scenes/men/laughover.ts). This row reads whether it is.
//
// What it reads: whole nights, the three built men, rough files, each man's own `drawAt` on the drawn steps of the
// laugh: from the step the row's laugh begins on to the step it stops on (`laughOverTicks`: `from` to `stop`; the
// fall after `stop` is not read). On each such step the size of the laugh the drawer laid over his body
// (`laidSizeOf`; 1 where his action is the laugh itself by then).
//   - the puppet's nights (playMenNight, tests/men.test.ts's seeds: config.seed, 2, 3): SILENT LENGTHS, no list read;
//   - the page's nights (night.first, seeds 2, 1987, 3): THE LIST READ (B810), so their ticks are the page's.
// The bars, said here and not tuned toward (B843 (2)):
//   - NONE_BAR: 0 drawn steps with no laugh laid (and no such line whose row has no laugh to lay);
//   - SHORT_BAR: no drawn step with less than 0.60 of the whole laugh laid.
// A READING, no bar: the largest change of the laid size between two neighbouring drawn steps of one laugh.
//
// MEASURED on c51ac0e8 with a scratch of this row, Dec 6, 2026, 11:28 to 11:33 PM MT (public/assets/men, rough:
// sal-body e770c8fa, sal-head 9a9ba351, vince-body 7f999dd3, vince-head 68d887f7, donnie-body 1d932e15, donnie-head
// f0d99bea). The puppet's nights, silent lengths: 5 such lines begun, 3 not done; Donnie D2.78 (seed 2, line since
// 55,540, a look at his cards) the whole laugh on 10 of 10 steps; Sal D2.10 (seed 3, 55,504, the shuffle) on 3 of 4,
// 0.68 on tick 55,532; Sal D2.38 (seed 3, 78,414) on 15 of 15. The page's nights, list read: 4 begun, 2 not done; Sal
// D2.38 (seed 3, 93,204, the shuffle) the whole laugh on 8 of 15 steps and 0.80 to 0.94 on 7; Sal D2.10 (57,094) on
// 24 of 24. No step with none. Sal's steps short of the whole are his own drawer's (src/scenes/sal, not the men's
// builder's file): named to his scene's builder as a reading, no mend ordered (B2192 (4)).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { laidSizeOf } from "../src/scenes/men/laughover";
import { laughOverTicks } from "../src/scenes/men/laughs";
import { MEN, seatThree, type Man, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { actionOf } from "../src/scenes/sal/puppet/actions";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { readTheList } from "../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const NONE_BAR = 0;
const SHORT_BAR = 0.6;
const WHOLE = 0.999;

interface Open {
  man: Man; lineId: string; since: number; has: string;
  at: { from: number; stop: number; end: number } | null;
  steps: number; whole: number; none: number;
  least: number; leastAt: number;
  was: number | null; change: number; changeAt: number;
}
interface Read { begun: number; done: number; held: number; other: number; steps: number; none: string[]; short: string[]; change: { by: number; at: string } }

/**
 * The tick the read of a row's whole laugh ends before: the step it stops on. A row of ONE beat has no whole part
 * (src/scenes/men/laughs.ts: its laugh is over at the row's end, so the overlay is whole on the step it begins on and
 * falls from there to the row's end; `stop` is `from`): its read is the one step it begins on (the lead's B4027 (2),
 * Dec 8, 2026: "(i) stands (the test reads the one step the row begins on, bars as they are, no src change), with
 * the same guard: a row with no step read stays red"; the guard is `none` below: a row with 0 drawn steps read
 * is listed and the row fails).
 */
const lastOf = (at: { from: number; stop: number }): number => Math.max(at.stop, at.from + K);

/** One night read: `walk` plays it and calls `each` on every tick. */
const readNight = (seed: number, seated: SeatedMen, out: Read, walk: (each: (world: World) => void) => void): number => {
  const line: Partial<Record<Man, { id: string; since: number }>> = {};
  const open: Open[] = [];
  let last = 0;
  walk((world) => {
    const tick = world.tick;
    last = tick;
    if (tick % K !== 0) return;
    for (const man of MEN) {
      const s = world.men[man];
      if (s.lineId === null) { line[man] = undefined; continue; }
      const now = line[man];
      if (now && now.id === s.lineId && now.since === s.lineSince) continue;
      line[man] = { id: s.lineId, since: s.lineSince };
      if (CHARACTERS[man].flags.acts[s.lineId]?.action !== "laugh") continue;
      out.begun++;
      if (s.action === "laugh" && s.actionSince === tick) { out.done++; continue; }
      const game = actionOf(s.action).kind === "game" && s.actionSince <= tick && tick < s.actionUntil;
      if (game) out.held++; else out.other++;
      open.push({
        man, lineId: s.lineId, since: s.lineSince, has: `${s.action} (${actionOf(s.action).kind}), ticks ${s.actionSince} to ${s.actionUntil}`,
        at: laughOverTicks(s.lineId, s.lineSince, K, (s as { lineUntil?: number }).lineUntil),
        steps: 0, whole: 0, none: 0, least: 1, leastAt: -1, was: null, change: 0, changeAt: -1,
      });
    }
    for (const o of open) {
      if (!o.at || tick < o.at.from || tick >= lastOf(o.at)) continue;
      const s = world.men[o.man];
      const man = seated.men[o.man];
      man.drawAt(world, tick);
      const laid = s.action === "laugh" && tick < s.actionUntil ? 1 : laidSizeOf(man.root);
      o.steps++;
      if (laid >= WHOLE) o.whole++;
      if (laid <= 0) o.none++;
      if (laid < o.least) { o.least = laid; o.leastAt = tick; }
      if (o.was !== null && Math.abs(laid - o.was) > o.change) { o.change = Math.abs(laid - o.was); o.changeAt = tick; }
      o.was = laid;
    }
    for (let i = open.length - 1; i >= 0; i--) {
      const o = open[i]!;
      if (o.at && tick < lastOf(o.at)) continue;
      const head = `seed ${seed}, ${o.man}, line ${o.lineId} since tick ${o.since}; he is at ${o.has}`;
      if (!o.at || o.steps === 0) out.none.push(`${head}: ${o.at ? `no drawn step read from ${o.at.from} to ${o.at.stop}` : "the row has no laugh to lay"}`);
      else {
        out.steps += o.steps;
        console.log(`LINE ${head}: the laugh from ${o.at.from} to ${o.at.stop}, ${o.steps} drawn steps, the whole laugh on ${o.whole}, none on ${o.none}, the least ${o.least.toFixed(2)} of the whole${o.least < WHOLE ? ` (tick ${o.leastAt})` : ""}; the largest change between two neighbouring steps ${o.change.toFixed(2)}${o.change > 0 ? ` (tick ${o.changeAt})` : ""}`);
        if (o.none > NONE_BAR) out.none.push(`${head}: none on ${o.none} of ${o.steps} drawn steps`);
        if (o.least < SHORT_BAR) out.short.push(`${head}: ${o.least.toFixed(2)} of the whole on tick ${o.leastAt}`);
        if (o.change > out.change.by) out.change = { by: o.change, at: `seed ${seed}, ${o.man}, line ${o.lineId}, tick ${o.changeAt}` };
      }
      open.splice(i, 1);
    }
  });
  for (const o of open) out.none.push(`seed ${seed}, ${o.man}, line ${o.lineId} since tick ${o.since}: the night ended on tick ${last} before its laugh's last step`);
  return last;
};

const fresh = (): Read => ({ begun: 0, done: 0, held: 0, other: 0, steps: 0, none: [], short: [], change: { by: 0, at: "none" } });
const say = (out: Read, how: string): void => {
  console.log(`MEASURED (${how}): ${out.begun} lines with the act "laugh" begun; the act done on the line's first step in ${out.done}, held off by an action of the game in ${out.held}, not done for another reason in ${out.other}; of the ${out.held + out.other} not done: ${out.steps} drawn steps of their laughs read, lines with a step with none laid ${out.none.length} (bar ${NONE_BAR}), lines with a step under ${SHORT_BAR.toFixed(2)} of the whole ${out.short.length} (bar 0); a reading, no bar: the largest change of the laid size between two neighbouring steps ${out.change.by.toFixed(2)} (${out.change.at})`);
};

describe("a laughing line whose act is not done has the laugh in the body (B2130 (3), B2192 (4))", () => {
  let seated: SeatedMen | undefined;

  // First of the two, so that no list has been read in this file when it runs.
  it("the puppet's three nights, silent lengths: no drawn step of such a laugh with none laid, none under 0.60 of the whole", async () => {
    seated ??= await seatThree("rough");
    const out = fresh();
    const seeds = [config.seed, 2, 3];
    for (const seed of seeds) {
      const last = readNight(seed, seated, out, (each) => void playMenNight({ seed, each: (w) => each(w as World) }));
      console.log(`NIGHT seed ${seed}: the puppet's night (playMenNight), silent lengths (no list read), last tick ${last}`);
    }
    say(out, `the puppet's nights, seeds ${seeds.join(", ")}, silent lengths`);
    expect(out.held + out.other, "lines with the act not done, to read").toBeGreaterThan(0);
    expect(out.none, "lines with a drawn step of the laugh with none laid").toEqual([]);
    expect(out.short, `lines with a drawn step under ${SHORT_BAR} of the whole laugh`).toEqual([]);
  }, 120_000);

  it("the page's three nights, the list read: no drawn step of such a laugh with none laid, none under 0.60 of the whole", async () => {
    const read = await readTheList();
    seated ??= await seatThree("rough");
    const out = fresh();
    const seeds = [2, 1987, 3];
    for (const seed of seeds) {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const last = readNight(seed, seated, out, (each) => { while (!world.game.over && world.tick < 400_000) { night.engine.step(1); each(world); } });
      expect(world.game.over, `seed ${seed}: the night is played to its end`).toBe(true);
      console.log(`NIGHT seed ${seed}: the page's night (night.first), ${String(read.said).slice(0, 60)}, last tick ${last}`);
    }
    say(out, `the page's nights, seeds ${seeds.join(", ")}, list read`);
    expect(out.held + out.other, "lines with the act not done, to read").toBeGreaterThan(0);
    expect(out.none, "lines with a drawn step of the laugh with none laid").toEqual([]);
    expect(out.short, `lines with a drawn step under ${SHORT_BAR} of the whole laugh`).toEqual([]);
    seated.leave();
  }, 240_000);
});
