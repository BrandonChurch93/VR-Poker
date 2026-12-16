// THE ACTS OF SAL'S LINES, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// For every line of ACT_LINES (src/scenes/sal/puppet/actions.ts) it starts a night with no made-up player, has
// the talk say the line (src/talk/system.ts, sayLine: the road every line of the night takes), and draws the
// built man of the rough tier on every tick after it. It prints, for each line: the ticks from the line's
// first tick to his act's start, the ticks his own act was drawn, and his two hands against the table's top
// through it (answers.tool.ts's reading). Two settings: the night's first minute, his hands empty
// (night.first), and a hand's betting, his cards in his left hand (hand.before-draw).
//
// Run: npx tsx src/scenes/men/acts.tool.ts [--seed 1987] [--only E2.01] [--preset night.first] [--at 60]
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { sayLine } from "../../talk/system";
import { ACT_LINES, actActionOf } from "../sal/puppet/actions";
import { handPointsOf, handsOverTop } from "./answers.tool";
import { UNDER_MM } from "./handsunder.tool";
import { seatThree, type SeatedMen } from "./nightwrists.tool";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

export interface ActRead {
  line: string; preset: string; at: number;
  /** True where the talk took the line. */
  said: boolean;
  /** Ticks from the line's first tick to the start of its act; -1 where he did not start it. */
  startsAfter: number;
  /** Ticks the action lasted and ticks his own act was what his body drew. */
  ticks: number; drawn: number;
  /** Reads of each hand through the action (every tick), those under the top, and the deepest, mm (under 0: under the top). */
  reads: number; underL: number; underR: number; deepestMm: number;
  /** What cut it, if another action did before its end. */
  cutBy: string | null;
}

/** One line said `at` ticks into the preset; the man is drawn for `more` ticks after it. */
export const readAct = (seated: SeatedMen, line: string, preset: string, seed: number, at: number, more = 260): ActRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: false, script: [] as never });
  const world = night.engine.world as World;
  const sal = seated.men.Sal;
  const points = handPointsOf(sal.root);
  const out: ActRead = { line, preset, at, said: false, startsAfter: -1, ticks: 0, drawn: 0, reads: 0, underL: 0, underR: 0, deepestMm: Infinity, cutBy: null };
  const action = actActionOf(line), name = `sal.act.${line}.1`;
  for (let n = 0; n < at; n++) night.engine.step(1);
  out.said = sayLine(world, line);
  let since = -1, until = -1;
  for (let n = 0; n < more; n++) {
    night.engine.step(1);
    const s = world.men.Sal!;
    if (since < 0 && s.action === action && s.lineId === line) { since = s.actionSince; until = s.actionUntil; out.startsAfter = since - s.lineSince; out.ticks = until - since; }
    if (since < 0) continue;
    if (world.tick >= until) break;
    if (s.action !== action) { out.cutBy = s.action; break; }
    const shown = sal.drawAt(world, world.tick) as unknown as { drawn?: { name?: string | null }; now?: { name?: string | null } };
    if ((shown.drawn?.name ?? shown.now?.name) === name) out.drawn++;
    const low = handsOverTop(sal.root, points);
    out.reads++;
    if (low.L < -UNDER_MM) out.underL++;
    if (low.R < -UNDER_MM) out.underR++;
    out.deepestMm = Math.min(out.deepestMm, low.L, low.R);
  }
  return out;
};

export const sayActRead = (r: Readonly<ActRead>): string =>
  r.startsAfter < 0
    ? `${r.line}\t${r.preset}\tNOT STARTED in the ticks read (the talk took the line: ${r.said})`
    : `${r.line}\t${r.preset}\tstarts ${r.startsAfter} ticks after the line's first\t${r.ticks} ticks\tdrawn ${r.drawn}\tunder the top L ${r.underL} R ${r.underR} of ${r.reads}\tdeepest ${Number.isFinite(r.deepestMm) ? r.deepestMm.toFixed(1) : "none inside the edge"} mm${r.cutBy ? `\tCUT by ${r.cutBy}` : ""}`;

const main = async (): Promise<void> => {
  await readTheList();
  const seed = Number(arg("seed") ?? 1987);
  const only = arg("only");
  const settings: [string, number][] = arg("preset") ? [[arg("preset")!, Number(arg("at") ?? 60)]] : [["night.first", 60], ["hand.before-draw", 40]];
  const seated = await seatThree("rough");
  for (const [preset, at] of settings) for (const line of ACT_LINES) if (!only || only === line) console.log(sayActRead(readAct(seated, line, preset, seed, at)));
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("acts.tool.ts")) void main();
