// HOW LONG EACH HAND OF A NIGHT TAKES, IN THE GAME ITSELF (the lead's item 116; the manager: "the seconds a hand
// takes before and after on seeds 2, 3 and 1987"). A whole night with `startNight`: every system, the talk
// joined, a made-up player. A hand is counted from its `hand_started` to the next hand's `hand_started`; the
// night's last hand is counted to the night's end. Nothing is drawn and nothing waits on wall time.
//
//   npx tsx src/capture/testing/handseconds.ts            the three nights of seeds 2, 3 and 1987
//   npx tsx src/capture/testing/handseconds.ts 7 11       the nights of the seeds named
//   npx tsx src/capture/testing/handseconds.ts --json     one line of JSON a night in place of the words
//
// About 15 s a night. It reads the game and changes nothing.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";

/** The longest night stepped, ticks: a night is over well inside it. */
const MOST_TICKS = 400_000;

export interface NightHands {
  seed: number;
  hands: number;
  lastTick: number;
  /** Seconds of each hand, in order. */
  seconds: number[];
  mean: number;
  shortest: number;
  longest: number;
}

export const handSecondsOf = (seed: number, eachTick?: (world: World) => void): NightHands => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const starts: number[] = [];
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    for (const e of world.game.happenings) if (e.kind === "hand_started") starts.push(e.tick);
    eachTick?.(world);
  }
  const hz = config.clock.tickHz;
  const seconds = starts.map((tick, i) => ((starts[i + 1] ?? world.tick) - tick) / hz);
  const sum = seconds.reduce((a, b) => a + b, 0);
  return { seed, hands: starts.length, lastTick: world.tick, seconds, mean: seconds.length ? sum / seconds.length : 0, shortest: Math.min(...seconds), longest: Math.max(...seconds) };
};

const round1 = (v: number): number => Math.round(v * 10) / 10;

export const wordsOf = (n: NightHands): string =>
  `seed ${n.seed}: ${n.hands} hands, last tick ${n.lastTick} (${round1(n.lastTick / config.clock.tickHz / 60)} min); a hand takes mean ${round1(n.mean)} s, shortest ${round1(n.shortest)} s, longest ${round1(n.longest)} s; each hand: ${n.seconds.map(round1).join(", ")}`;

const ranByHand = typeof process !== "undefined" && /handseconds\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const named = args.filter((a) => /^\d+$/.test(a)).map(Number);
  for (const seed of named.length ? named : [2, 3, 1987]) {
    const n = handSecondsOf(seed);
    console.log(json ? JSON.stringify(n) : wordsOf(n));
  }
}
