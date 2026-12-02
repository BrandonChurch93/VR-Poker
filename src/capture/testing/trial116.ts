// A TRIAL, NEVER FOR agent/core (the lead's item 116): the seconds a hand takes before and after, when an
// action the game orders lasts the built performance's own length where that is longer.
//   npx tsx src/capture/testing/trial116.ts            the table, seeds 2, 3 and 1987, five ways
//   npx tsx src/capture/testing/trial116.ts --lengths  the actions whose two lengths differ
import { config } from "../../core/config";
import { trialGame } from "../../game/system";
import { ACTIONS, drawnSeconds } from "../../scenes/sal/puppet/actions";
import { trial116 } from "../../scenes/sal/puppet/system";
import { handSecondsOf } from "./handseconds";

const hz = config.clock.tickHz;
const k = hz / config.clock.puppetStepHz;
const r1 = (v: number): number => Math.round(v * 10) / 10;
const r2 = (v: number): number => Math.round(v * 100) / 100;

if (process.argv.includes("--lengths")) {
  console.log("| Action (kind) | The engine's seconds (puppet steps) | Sal's built rows, seconds (steps), by variant | Longer by, at most |");
  console.log("| --- | --- | --- | --- |");
  for (const [name, def] of Object.entries(ACTIONS)) {
    if (def.kind !== "game" && def.kind !== "react") continue;
    const sec = def.seconds([]);
    const steps = Math.max(1, Math.floor(Math.round(sec * hz) / k));
    const rows = Array.from({ length: def.variants }, (_, v) => drawnSeconds("sal", name, v));
    if (rows.every((d) => d === null)) continue;
    const built = rows.map((d) => (d === null ? "none" : `${r2(d)} (${Math.round(d * config.clock.puppetStepHz)})`)).join(", ");
    const most = Math.max(...rows.map((d) => (d === null ? 0 : d - sec)));
    const least = Math.min(...rows.map((d) => (d === null ? 0 : d - sec)));
    console.log(`| ${name} (${def.kind}) | ${r2(sec)} (${steps}) | ${built} | ${least < 0 ? `${r2(least)} to ` : ""}${most > 0 ? "+" : ""}${r2(most)} s |`);
  }
  process.exit(0);
}

const WAYS = [
  { name: "BEFORE (today)", sal: false, others: false, wholeTable: false },
  { name: "A1 Sal's rows; only his own next step waits", sal: true, others: false, wholeTable: false },
  { name: "A2 all three by Sal's rows; own next step waits", sal: true, others: true, wholeTable: false },
  { name: "B1 Sal's rows; the whole table waits", sal: true, others: false, wholeTable: true },
  { name: "B2 all three by Sal's rows; the whole table waits", sal: true, others: true, wholeTable: true },
  { name: "A3 Sal's rows; the gate is on Sal, whoever orders him (the ruling)", sal: true, others: false, wholeTable: false, queue: true },
  { name: "A4 as A3, and a man's step waits until Sal's ordered row is whole (the player's step is never held)", sal: true, others: false, wholeTable: false, queue: true, salHolds: true },
];
const only = process.argv.find((a) => a.startsWith("--way="))?.slice(6);
const seeds = process.argv.filter((a) => /^\d+$/.test(a)).map(Number);
for (const way of WAYS) {
  if (only && !way.name.startsWith(only)) continue;
  for (const seed of seeds.length ? seeds : [2, 3, 1987]) {
    trial116.sal = way.sal;
    trial116.others = way.others;
    trial116.starts = [];
    trial116.engineUntil = {};
    trial116.queue = !!(way as { queue?: boolean }).queue;
    trial116.waited = [];
    trialGame.wholeTable = way.wholeTable;
    trialGame.salHolds = !!(way as { salHolds?: boolean }).salHolds;
    trialGame.waited = {};
    const n = handSecondsOf(seed);
    // What was shown of each start of an action the game ordered that has a built row (by Sal's rows).
    const byMan: Record<string, typeof trial116.starts> = {};
    for (const s of trial116.starts) (byMan[s.man] ??= []).push(s);
    const shown: Record<string, { starts: number; whole: number; longer: number }> = {};
    for (const [man, list] of Object.entries(byMan)) {
      const o = (shown[man] = { starts: 0, whole: 0, longer: 0 });
      list.forEach((s, i) => {
        if (s.builtTicks === null) return;
        o.starts++;
        if (s.builtTicks > s.engineTicks) o.longer++;
        const next = list[i + 1]?.since ?? Infinity;
        const ran = Math.min(s.until, next) - s.since;
        if (ran >= s.builtTicks) o.whole++;
      });
    }
    // Every row of Sal's still cut: its name, what cut it, the ticks it ran of its own.
    const cut: string[] = [];
    (byMan.Sal ?? []).forEach((s, i, list) => {
      const next = list[i + 1];
      if (s.builtTicks === null || !next) return;
      const ran = Math.min(s.until, next.since) - s.since;
      if (ran < s.builtTicks) cut.push(`${s.action} #${s.variant} at tick ${s.since}: ran ${ran} of ${s.builtTicks} ticks, cut by ${next.action} at ${next.since}`);
    });
    const held = trial116.waited.filter((w) => w.started !== null).map((w) => ({ ...w, ticks: (w.started as number) - w.came }));
    const longestHeld = held.reduce((a, b) => (b.ticks > a.ticks ? b : a), { action: "", came: 0, started: 0, behind: "", to: "", cause: "", ticks: 0 });
    // The orders that still waited in Sal's queue, by what the game said on the tick they came.
    const byCause: Record<string, { n: number; seconds: number; longest: number }> = {};
    for (const h of held) {
      const key = `${h.action} for ${h.to || "nobody named"}, behind ${h.behind}`;
      const o = (byCause[key] ??= { n: 0, seconds: 0, longest: 0 });
      o.n++;
      o.seconds = r2(o.seconds + h.ticks / hz);
      o.longest = Math.max(o.longest, r2(h.ticks / hz));
    }
    // The table deals from the deck's place when Sal's "deal" has not begun 2 puppet steps after `deal_done` (src/scenes/table/index.ts, DEAL_WAITS_AT_MOST_STEPS).
    const dealsLate = held.filter((h) => h.action === "deal" && h.ticks > 2 * k).length;
    const waits = Object.entries(trialGame.waited).sort((a, b) => b[1] - a[1]);
    const total = waits.reduce((a, [, t]) => a + t, 0);
    const top = waits[0];
    console.log(
      JSON.stringify({
        way: way.name,
        seed,
        hands: n.hands,
        mean: r1(n.mean),
        shortest: r1(n.shortest),
        longest: r1(n.longest),
        nightMin: r1(n.lastTick / hz / 60),
        lastTick: n.lastTick,
        waitsAdded: waits.length,
        waitAddedSeconds: r1(total / hz),
        longestWaitAdded: top ? `${r2(top[1] / hz)} s at ${top[0]}` : "none",
        shown,
        cut,
        ordersHeld: held.length,
        ordersHeldSeconds: r1(held.reduce((a, b) => a + b.ticks, 0) / hz),
        ordersNeverStarted: trial116.waited.filter((w) => w.started === null).length,
        longestHeld: longestHeld.ticks ? `${r2(longestHeld.ticks / hz)} s: ${longestHeld.action} behind ${longestHeld.behind}, came at tick ${longestHeld.came}` : "none",
        byCause,
        dealsLate,
        each: n.seconds.map(r1),
      }),
    );
  }
}
