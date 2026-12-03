// A small table for the tests: one talk, and a hand to tell it things one at a time and let ticks
// pass. No poker is played here; the test says what happens.
import { config as defaultConfig, type ShowcaseConfig } from "../core/config";
import { createTalk, type Talk } from "./engine";
import { firstNightMemory, type Happening, type HandKind, type Said, type Seat, type Strength, type TableView, type TalkMemory } from "./facts";

export interface Bench {
  talk: Talk;
  /** Everything the talk has answered so far, in order. */
  said: Said[];
  happenings: Happening[];
  /** What the talk can see of the table. The test sets these. */
  table: { kind: Partial<Record<Seat, HandKind>>; bluffing: Partial<Record<Seat, boolean>>; stillIn: Seat[]; salBald: boolean; donnieMustacheWhole: boolean };
  tell(kind: Happening["kind"], fields?: Partial<Happening>): Said[];
  /** Let this many seconds pass. */
  run(seconds: number): void;
  /** Let ticks pass until nothing is being said and nothing waits (two minutes at most). */
  settle(): void;
  /** The start of a hand as far as the first turn: ante called and paid, shuffle, deal, first round. */
  dealHand(hand: number, fields?: Partial<Happening>): void;
  /** The end of a hand: the pot goes to these seats and is pushed. */
  endHand(fields: Partial<Happening>): void;
  ids(): string[];
  moments(): Set<string>;
  tick(): number;
}

export const strengthOf = (k: HandKind): Strength => (k === "nothing" ? "weak" : k === "pair" ? "pair" : "strong");

/** A memory of a man who has played here before, so the first-night teaching is out of the way. */
export const secondNightMemory = (): TalkMemory => ({ ...firstNightMemory(), nightsPlayed: 1 });

export const createBench = (
  options: { seed?: number; memory?: TalkMemory; config?: ShowcaseConfig; startNight?: boolean; lineSeconds?: (lineId: string) => number | undefined; lineReady?: (lineId: string) => boolean; soundingSpan?: (soundId: string) => { start: number; end: number; seconds?: number } | null | undefined } = {},
): Bench => {
  const cfg = options.config ?? defaultConfig;
  const hz = cfg.clock.tickHz;
  const table: Bench["table"] = { kind: {}, bluffing: {}, stillIn: ["Donnie", "You", "Vince", "Sal"], salBald: true, donnieMustacheWhole: true };
  const view: TableView = {
    strength: (s) => (table.kind[s] ? strengthOf(table.kind[s] as HandKind) : null),
    bluffing: (s) => !!table.bluffing[s],
    handKind: (s) => table.kind[s] ?? null,
    stillIn: (s) => table.stillIn.includes(s),
    salBald: () => table.salBald,
    donnieMustacheWhole: () => table.donnieMustacheWhole,
  };
  const memory = options.memory ?? secondNightMemory();
  const talk = createTalk({ seed: options.seed ?? 1, view, memory, config: cfg, lineSeconds: options.lineSeconds, lineReady: options.lineReady, soundingSpan: options.soundingSpan });
  let tick = 0;
  const bench: Bench = {
    talk,
    said: [],
    happenings: [],
    table,
    tell(kind, fields = {}) {
      const h = { ...fields, kind, tick } as Happening;
      bench.happenings.push(h);
      const out = talk.tell(h);
      bench.said.push(...out);
      return out;
    },
    run(seconds) {
      const to = tick + Math.round(seconds * hz);
      while (tick < to) {
        tick++;
        bench.said.push(...talk.step(tick));
      }
    },
    settle() {
      const limit = tick + 120 * hz;
      while (talk.busy() && tick < limit) {
        tick++;
        bench.said.push(...talk.step(tick));
      }
    },
    dealHand(hand, fields = {}) {
      table.stillIn = ["Donnie", "You", "Vince", "Sal"];
      bench.tell("hand.start", { hand, ...fields });
      bench.run(1);
      if (!fields.keysHand) bench.tell("ante.paid");
      bench.settle();
      bench.tell("shuffle.start");
      bench.run(2);
      bench.settle();
      bench.tell("deal.done");
      bench.tell("round.start", { round: "before_draw", playerIn: true });
    },
    endHand(fields) {
      bench.tell("pot.end", { pot: 80, by: "fold", putIn: { Sal: 20, Vince: 20, Donnie: 20, You: 20 }, losers: [], tie: null, lastBetBy: null, called: false, calledBy: [], ...fields });
      bench.run(1);
      bench.settle();
      bench.tell("pot.pushed");
      bench.settle();
      table.kind = {};
      table.bluffing = {};
    },
    ids: () => bench.said.filter((s) => s.what !== "stop" && s.what !== "act" && s.lineId).map((s) => s.lineId as string),
    moments: () => new Set(bench.said.filter((s) => s.what !== "stop").map((s) => s.moment)),
    tick: () => tick,
  };
  if (options.startNight !== false) {
    bench.tell("night.start", { nightNumber: memory.nightsPlayed + 1, lastNightBust: memory.lastNightBust });
    bench.run(1);
    bench.settle();
  }
  return bench;
};
