// npx tsx tools/lib/gate-night.ts [--mode capture|autopilot] [--seeds 1,2,3] [--out FILE.json] [--ceiling TICKS] [--timed list|silent]
// A whole night by the scripted (made-up) player, played to its end, for tools/gate.mjs (kit/08-BUILD-ORDER.md,
// Phase 7: "the scripted whole night plays to its end in `capture`"; kit/09-QA-GAUNTLET.md, row 10: "A whole night
// by the scripted player, three seeds, in `capture` and in `autopilot`": "Plays to its end; no stuck turn; no line
// twice against the rules of the script; exactly 52 cards throughout").
// The night is the game's own: src/capture/worldtake.ts `startNight` at the preset "night.first" with every system
// of the game (makeSystems), stepped a tick at a time until the game says it is over. On EVERY tick: the cards are
// counted (52, each once) and the tick of the last happening of the game is kept, so a turn that never moves is seen.
// "No line twice against the rules of the script": every line the talk starts (world.talk.started, read on every
// tick) is kept, and two rules of kit/11-TALK.md are read from them as src/talk/check.ts reads them: no line twice
// back to back, no `repeat: once` line twice in a night. The script's other rules stay with the talk's own tests.
// The night is the PAGE's: the sound's list is read first (src/sound/testing/listread.ts, readTheList), as the page
// does before a night, so a line lasts its voice file's length. --timed silent asks for Node's old night, where
// every line lasts its silent length: another night, with other ticks, that the gate does not take for the game's.
// Ticks are the game's own; no wall clock is read but to print how long the measure took. No browser, nothing drawn.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { config } from "../../src/core/config";
import type { Mode, World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { readTheList, silentLengths } from "../../src/sound/testing/listread";
import { MOMENTS } from "../../src/talk/data";

/** The lines the script lets be said once a night (kit/11-TALK.md, section 4, rule 5: `repeat: once`). */
const ONCE: ReadonlySet<string> = new Set(MOMENTS.flatMap((m) => m.entries.filter((e) => e.repeat === "once").map((e) => e.id)));

/** The longest a night may run before it is called not ended, in ticks (two hours of the game's time). */
export const CEILING_TICKS = config.clock.tickHz * 60 * 120;
/** The longest the game may give no happening before the turn is called stuck, in ticks (two minutes of the game's time). */
export const STUCK_TICKS = config.clock.tickHz * 120;

export interface NightResult {
  seed: number;
  mode: string;
  ended: boolean;
  ticks: number;
  seconds: number;
  reason: string | null;
  handsPlayed: number | null;
  playerDollars: number | null;
  happenings: number;
  longestQuietTicks: number;
  stuck: boolean;
  cardsWrongAtTick: number | null;
  cardsWrong: string | null;
  /** The ticks on which 52 cards were out and counted. 0: the count never ran, and proves nothing. */
  cardTicks: number;
  /** How many lines (rows with a caption) the talk started in the night. 0: no line was heard, and the rule proves nothing. */
  linesSaid: number;
  /** Each line said twice against the two rules read here, with its tick. */
  linesTwice: string[];
  threw: string | null;
}

/** Every card in the world's things, by rank and suit: null when there are exactly 52, each once; else what is wrong. */
export const cardsFault = (world: Readonly<World>): string | null => {
  const seen = new Map<string, number>();
  let n = 0;
  for (const t of world.things.list) {
    if (t.kind !== "card") continue;
    const d = t.data as { rank?: unknown; suit?: unknown } | undefined;
    const key = `${String(d?.rank)} of ${String(d?.suit)}`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    n++;
  }
  if (n === 0) return null; // before the deck is on the table there are no cards to count
  const twice = [...seen].filter(([, c]) => c > 1).map(([k]) => k);
  if (n !== 52) return `${n} cards`;
  if (twice.length) return `twice: ${twice.slice(0, 3).join(", ")}`;
  return null;
};

export const playNight = (seed: number, mode: Mode, ceiling = CEILING_TICKS): NightResult => {
  const r: NightResult = { seed, mode, ended: false, ticks: 0, seconds: 0, reason: null, handsPlayed: null, playerDollars: null, happenings: 0, longestQuietTicks: 0, stuck: false, cardsWrongAtTick: null, cardsWrong: null, cardTicks: 0, linesSaid: 0, linesTwice: [], threw: null };
  try {
    const night = startNight({ preset: "night.first", seed, mode, autoplay: true });
    const world = night.engine.world;
    let quiet = 0;
    let before = world.game.happeningsBefore + world.game.happenings.length;
    let lastLine: string | null = null;
    const once = new Set<string>();
    while (!world.game.over && r.ticks < ceiling) {
      night.engine.step(1);
      r.ticks++;
      const now = world.game.happeningsBefore + world.game.happenings.length;
      if (now !== before) {
        quiet = 0;
        before = now;
      } else if (++quiet > r.longestQuietTicks) r.longestQuietTicks = quiet;
      for (const l of world.talk.started) {
        if (l.what === "line") {
          r.linesSaid++;
          if (lastLine === l.lineId) r.linesTwice.push(`${l.lineId} twice back to back at tick ${world.tick}`);
          lastLine = l.lineId;
        }
        if (ONCE.has(l.lineId)) {
          if (once.has(l.lineId)) r.linesTwice.push(`the once line ${l.lineId} twice in the night at tick ${world.tick}`);
          once.add(l.lineId);
        }
      }
      if (r.cardsWrongAtTick === null) {
        const fault = cardsFault(world);
        if (!fault && world.things.list.some((t) => t.kind === "card")) r.cardTicks++;
        if (fault) {
          r.cardsWrongAtTick = world.tick;
          r.cardsWrong = fault;
        }
      }
      for (const h of world.game.happenings as readonly { kind?: string; reason?: string; handsPlayed?: number; playerDollars?: number }[]) {
        if (h.kind === "night_ended") {
          r.reason = h.reason ?? null;
          r.handsPlayed = h.handsPlayed ?? null;
          r.playerDollars = h.playerDollars ?? null;
        }
      }
    }
    r.ended = world.game.over;
    r.happenings = before;
    r.stuck = r.longestQuietTicks > STUCK_TICKS;
  } catch (e) {
    r.threw = (e as Error).message.split("\n")[0]!.slice(0, 300);
  }
  r.seconds = +(r.ticks / config.clock.tickHz).toFixed(1);
  return r;
};

export const nightOk = (n: NightResult): boolean => n.ended && !n.stuck && n.cardsWrong === null && n.cardTicks > 0 && n.linesSaid > 0 && n.linesTwice.length === 0 && n.threw === null;

const main = async () => {
  const arg = (name: string) => {
    const i = process.argv.indexOf(name);
    return i > 0 ? process.argv[i + 1] : undefined;
  };
  const mode = (arg("--mode") ?? "capture") as Mode;
  const seeds = (arg("--seeds") ?? String(config.seed ?? 1)).split(",").map(Number).filter(Number.isFinite);
  const ceiling = Number(arg("--ceiling") ?? CEILING_TICKS);
  const out = arg("--out");
  const timedAsked = arg("--timed") ?? "list";
  if (timedAsked !== "list" && timedAsked !== "silent") {
    console.error("--timed is list (the page's night, the default) or silent.");
    process.exit(2);
  }
  const read = timedAsked === "list" ? await readTheList() : silentLengths();
  console.log(read.said);
  const nights = seeds.map((s) => playNight(s, mode, ceiling));
  for (const n of nights) {
    const ok = nightOk(n);
    console.log(`${ok ? "PASS" : "FAIL"}  seed ${n.seed}, ${n.mode}: ${n.threw ? `threw: ${n.threw}` : n.ended ? `ended (${n.reason ?? "no reason given"}) after ${n.handsPlayed ?? "?"} hands, ${n.ticks} ticks (${n.seconds} s of the game)` : `not ended in ${n.ticks} ticks (${n.seconds} s of the game)`}; longest with no happening ${n.longestQuietTicks} ticks${n.stuck ? " (stuck)" : ""}; cards ${n.cardsWrong ? `wrong at tick ${n.cardsWrongAtTick}: ${n.cardsWrong}` : `52, each once, on each of the ${n.cardTicks} ticks they were out`}; lines ${n.linesTwice.length ? `twice against the script: ${n.linesTwice.slice(0, 4).join(", ")}` : `${n.linesSaid} said, none twice back to back, no once line twice`}`);
  }
  if (out) {
    mkdirSync(dirname(resolve(out)), { recursive: true });
    writeFileSync(resolve(out), JSON.stringify({ what: "gate-night", mode, timed: read.timed, listRead: read.said, tickHz: config.clock.tickHz, ceilingTicks: ceiling, stuckTicks: STUCK_TICKS, nights }, null, 1) + "\n");
  }
  process.exit(nights.length > 0 && nights.every(nightOk) ? 0 : 1);
};
if (process.argv[1] && /gate-night\.ts$/.test(process.argv[1])) void main();
