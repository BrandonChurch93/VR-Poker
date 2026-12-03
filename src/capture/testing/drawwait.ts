// FROM THE PLAYER'S PRESS TO HIS NEW CARDS (the manager's word of Dec 2, 2026, 4:15 PM MT: "If in any hand of
// the three nights his new cards would start to move more than 1.5 s after his press, I hear the number
// before the key is turned"). Whole nights with `startNight`, every system, a made-up player.
//
// For every draw of the player (the game's `cards_swapped` for seat You with one card or more) it reads:
//   the press        the tick the game tells the swap: the tick of the player's own step
//   the row begins   the tick Sal's hands begin "deal the draw" for You (`actionSince`), the tick the table's
//                    request names; the seconds between are the order's wait (the puppet step and his queue)
//   the first card   the tick of the row's first `card:You` mark, as `marksOf` gives it (the engine's own
//                    keys, the stand-in's; the table reads the same marks for the first deal)
// It also counts a hand's seconds as handseconds.ts does (every hand, the last one to the night's end).
//
//   npx tsx src/capture/testing/drawwait.ts                 seeds 2, 3 and 1987, the key true
//   npx tsx src/capture/testing/drawwait.ts 7 --key=false   the seeds named, the key as the config has it today
//   npx tsx src/capture/testing/drawwait.ts --each          every draw on a line of its own
//   npx tsx src/capture/testing/drawwait.ts --rows=1.6,2,2.4   A TRIAL: a made-up table of the draw's lengths by
//                    count (1, 2, 3 cards), the same for every place and for "dealer draws", read through
//                    `rowSeconds` (puppet/rowseconds.ts) in place of the scene's one length. The scene's table
//                    is not touched. With it every draw's wait is printed too.
//
// About 20 s a night. It reads the game and changes nothing.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { marksOf } from "../../scenes/sal/puppet/api";
import builtSeconds from "../../scenes/sal/built/seconds.json";
import { useRowTable, type RowTable } from "../../scenes/sal/puppet/rowseconds";

const MOST_TICKS = 400_000;
/** The manager's limit, seconds from the press to the first card's move. */
export const PRESS_TO_CARD_MOST_SECONDS = 1.5;

export interface Draw {
  hand: number;
  cards: number;
  press: number;
  /** What Sal's hands were in on the press's tick, or "free". */
  salAtPress: string;
  rowBegins: number | null;
  firstCard: number | null;
}
export interface NightDraws {
  seed: number;
  keyTrue: boolean;
  hands: number;
  lastTick: number;
  handSeconds: { mean: number; shortest: number; longest: number };
  draws: Draw[];
}

export const drawsOf = (seed: number, keyTrue: boolean): NightDraws => {
  const c = { ...config, game: { ...config.game, orderedRowsWhole: keyTrue } } as typeof config;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, config: c });
  const world = night.engine.world as World;
  const starts: number[] = [];
  const draws: Draw[] = [];
  const open: Draw[] = [];
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    const sal = world.men.Sal;
    for (const e of world.game.happenings) {
      if (e.kind === "hand_started") {
        starts.push(e.tick);
        open.length = 0;
      }
      if (e.kind === "cards_swapped" && e.seat === "You" && e.count > 0) {
        const d: Draw = { hand: starts.length, cards: e.count, press: e.tick, salAtPress: sal.action !== "idle" && e.tick < sal.actionUntil && sal.actionSince < e.tick ? `${sal.action}${sal.args.length ? ` for ${sal.args[0]}` : ""}` : "free", rowBegins: null, firstCard: null };
        draws.push(d);
        open.push(d);
      }
    }
    if (open.length > 0 && sal.action === "deal the draw" && sal.args[0] === "You" && sal.actionSince >= open[0].press) {
      const d = open.shift() as Draw;
      d.rowBegins = sal.actionSince;
      d.firstCard = marksOf(sal, "Sal").find((m) => m.mark === "card:You")?.tick ?? null;
    }
  }
  const hz = config.clock.tickHz;
  const seconds = starts.map((tick, i) => ((starts[i + 1] ?? world.tick) - tick) / hz);
  const sum = seconds.reduce((a, b) => a + b, 0);
  return { seed, keyTrue, hands: starts.length, lastTick: world.tick, handSeconds: { mean: seconds.length ? sum / seconds.length : 0, shortest: Math.min(...seconds), longest: Math.max(...seconds) }, draws };
};

const r1 = (v: number): number => Math.round(v * 10) / 10;
const r2 = (v: number): number => Math.round(v * 100) / 100;

export const wordsOf = (n: NightDraws, each: boolean): string => {
  const hz = config.clock.tickHz;
  const read = n.draws.filter((d) => d.rowBegins !== null && d.firstCard !== null);
  const wait = (d: Draw) => ((d.rowBegins as number) - d.press) / hz;
  const lead = (d: Draw) => ((d.firstCard as number) - (d.rowBegins as number)) / hz;
  const all = (d: Draw) => ((d.firstCard as number) - d.press) / hz;
  const most = (f: (d: Draw) => number) => (read.length ? read.reduce((a, b) => (f(b) > f(a) ? b : a)) : null);
  const line = (d: Draw) => `hand ${d.hand}, ${d.cards} card${d.cards === 1 ? "" : "s"}, press at tick ${d.press} (Sal: ${d.salAtPress}): the row begins ${d.rowBegins === null ? "NEVER" : `${r2(wait(d))} s later`}, its first card leaves ${d.firstCard === null ? "UNKNOWN" : `${r2(lead(d))} s into it`}${d.rowBegins !== null && d.firstCard !== null ? `, ${r2(all(d))} s after the press` : ""}`;
  const longest = most(all);
  const longestWait = most(wait);
  const shortest = read.length ? read.reduce((a, b) => (all(b) < all(a) ? b : a)) : null;
  const out = [
    `seed ${n.seed}, the key ${n.keyTrue ? "true" : "false"}: ${n.hands} hands, last tick ${n.lastTick} (${r1(n.lastTick / hz / 60)} min); a hand takes mean ${r1(n.handSeconds.mean)} s, shortest ${r1(n.handSeconds.shortest)} s, longest ${r1(n.handSeconds.longest)} s (every hand, the last one to the night's end)`,
    `  the player's draws with a card or more: ${n.draws.length}; with no row of Sal's for them: ${n.draws.length - read.length}; from the press to the first card's mark: shortest ${shortest ? r2(all(shortest)) : "none"} s, longest ${longest ? r2(all(longest)) : "none"} s; over ${PRESS_TO_CARD_MOST_SECONDS} s: ${read.filter((d) => all(d) > PRESS_TO_CARD_MOST_SECONDS).length} of ${read.length}`,
    `  the wait before the row begins: longest ${longestWait ? r2(wait(longestWait)) : "none"} s; over ${PRESS_TO_CARD_MOST_SECONDS} s by the wait alone: ${read.filter((d) => wait(d) > PRESS_TO_CARD_MOST_SECONDS).length}; the row's own seconds before its first card: ${read.length ? `${r2(Math.min(...read.map(lead)))} to ${r2(Math.max(...read.map(lead)))}` : "none"} s`,
  ];
  if (longest) out.push(`  the longest: ${line(longest)}`);
  if (each) for (const d of n.draws) out.push(`    ${line(d)}`);
  return out.join("\n");
};

const ranByHand = typeof process !== "undefined" && /drawwait\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const named = args.filter((a) => /^\d+$/.test(a)).map(Number);
  const keyTrue = !args.includes("--key=false");
  const rows = args.find((x) => x.startsWith("--rows="));
  if (rows) {
    const by = rows.slice(7).split(",").map(Number);
    if (by.length === 0 || by.some((v) => !(v > 0))) throw new Error("--rows wants seconds by count, as 1.6,2,2.4");
    const table: RowTable = { drawn: (builtSeconds as RowTable).drawn, drawnByPlace: { sal: { "deal the draw": { Donnie: by, You: by, Vince: by }, "dealer draws": { Sal: by } } } };
    useRowTable(table);
    console.log(`A TRIAL, not the scene's table: "deal the draw" and "dealer draws" last ${by.join(", ")} s for 1, 2, 3 cards at every place.`);
  }
  for (const seed of named.length ? named : [2, 3, 1987]) console.log(wordsOf(drawsOf(seed, keyTrue), args.includes("--each")));
}
