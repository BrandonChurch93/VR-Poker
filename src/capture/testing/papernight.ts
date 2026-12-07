// THE NIGHT ON PAPER WITH THE ROOM'S STREET (the lead's ruling of Dec 2, 2026, 6:35 PM MT, way 1). The game's
// night on paper (`runNight`, src/game/night.ts) has no room, so it had no sirens; the engine's night has the
// room's street (src/scenes/room/street.ts), whose sirens change what the men say and when. This plays the
// night on paper with the same sirens: the talk as the night's hook, and on the tick a hand starts from which
// the room's schedule says a siren is due (`sirenHands`, by the seed alone), the talk is told so, as the room
// tells it (`sirenDue`, after the game's step of that tick). The siren's span is the sound's `soundingSpanOf`,
// the one the engine hands the talk (src/core/systems.ts). For tests and measures; the game never calls it.
// Brought on Dec 7, 2026 from d6013785 (origin/agent/core-street, Dec 3) as it was written there, by the lead's
// B2382 (2), when the street was laid on the scratch: tests/engine.test.ts and tests/engine.keysnight.test.ts
// hold the engine's night against this one.
//
//   npx tsx src/capture/testing/papernight.ts [seeds]   last tick, happenings and sirens of each night on paper
import { config } from "../../core/config";
import { createNight, type NightResult } from "../../game/night";
import { sirenHands } from "../../scenes/room";
import { soundingSpanOf } from "../../sound/book";
import type { SirenRecord } from "../../talk";
import { talkForANight } from "../../talk/adapter";

export interface PaperNight {
  result: NightResult;
  /** The talk's own record of the night's sirens. */
  sirens: SirenRecord[];
  /** The hands from whose start a siren was due, and whether the talk took the word. */
  due: { hand: number; tick: number; taken: boolean }[];
  lastTick: number;
}

/** `street` false: the night on paper as it was before the street, with no siren (`runNight` with the talk's hook). */
export const paperNight = (seed: number, options: { street?: boolean; untilTick?: number } = {}): PaperNight => {
  const street = options.street ?? true;
  const hook = talkForANight({ seed, soundingSpan: soundingSpanOf });
  const night = createNight({ seed, hook });
  const dueHands = street ? sirenHands(seed, config.game.phases) : [];
  const due: PaperNight["due"] = [];
  let seen = 0;
  while (!night.over && (options.untilTick === undefined || night.tick < options.untilTick)) {
    night.step();
    const events = night.events;
    for (; seen < events.length; seen++) {
      const e = events[seen];
      if (e.kind === "hand_started" && dueHands.includes(e.hand)) due.push({ hand: e.hand, tick: night.tick, taken: hook.sirenDue() });
    }
  }
  return { result: night.result(), sirens: hook.talk.sirens().map((s) => ({ ...s, held: [...s.held] })), due, lastTick: night.tick };
};

const ranByHand = typeof process !== "undefined" && /papernight\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const seeds = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
  const off = process.argv.includes("--street=off");
  for (const seed of seeds.length ? seeds : [2, 3, 1987]) {
    const n = paperNight(seed, { street: !off });
    console.log(`seed ${seed} on paper, the street ${off ? "off" : "on"}: last tick ${n.lastTick}, ${n.result.events.length} happenings, ${n.result.events.filter((e) => e.kind === "line_said").length} lines said; sirens ${n.sirens.map((s) => `hand ${s.hand} due ${s.dueTick} start ${s.startTick}`).join("; ") || "none"}`);
  }
}
