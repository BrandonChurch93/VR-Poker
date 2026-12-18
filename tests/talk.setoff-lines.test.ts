// THE FIRST LINES OF PLAYS THAT ARE SET OFF AND HAVE SAID NOTHING YET (the lead's B11161, Dec 17, 2026).
// A play (a row of the talk that is set off) can wait in the engine's queue before its first line: for its gap,
// for the floor, for a calm table. Its first line is planned on the tick it is set off, but until the tick the
// line is said nothing told of it, so the sound could not decode its file before it. `linesSetOff()` names those
// lines. Held to here, on the real engine at the talk's bench (src/talk/bench.ts), with no sound:
//   - it reads and never runs: a night on which it is read on every tick says the same rows, byte for byte, as
//     the same night on which it is never read;
//   - it names only lines of the script, and each at most once;
//   - it gives notice: some line is named on ticks before the tick the engine says it;
//   - it names a line no longer once the engine has said it (the play has started).
import { describe, expect, test } from "vitest";
import { config } from "../src/core/config";
import { createBench } from "../src/talk/bench";
import { LINE } from "../src/talk/data";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const TICKS = 20 * config.clock.tickHz;
const ONE = 1 / config.clock.tickHz;

/** One hand at the bench, the player's first turn left open, stepped a tick at a time. */
const night = (seed: number, read: boolean) => {
  const b = createBench({ seed });
  b.dealHand(1);
  b.tell("turn.start", { who: "You", toCall: 0 });
  /** For each tick stepped: the lines named before the step, and after it. */
  const named: { tick: number; before: string[]; after: string[]; said: string[] }[] = [];
  for (let i = 0; i < TICKS; i++) {
    const before = read ? b.talk.linesSetOff() : [];
    const was = b.tick();
    const rows = b.said.length;
    b.run(ONE);
    expect(b.tick()).toBe(was + 1);
    // The lines the engine said in this step (stop rows and acts are not lines said).
    const said = b.said.slice(rows).filter((r) => r.what !== "stop" && r.what !== "act" && r.lineId !== null).map((r) => r.lineId as string);
    named.push({ tick: b.tick(), before, after: read ? b.talk.linesSetOff() : [], said });
  }
  return { b, named };
};

describe("the first lines of plays that are set off and have said nothing yet", () => {
  test("a night that has not begun names none", () => {
    expect(createBench({ seed: 1, startNight: false }).talk.linesSetOff()).toEqual([]);
  });

  test("reading it changes nothing: the rows said are the same bytes with it read on every tick and with it never read", () => {
    for (const seed of SEEDS) {
      const read = night(seed, true);
      const unread = night(seed, false);
      expect(read.b.said.length, `seed ${seed}`).toBeGreaterThan(0);
      expect(JSON.stringify(read.b.said), `seed ${seed}`).toBe(JSON.stringify(unread.b.said));
      expect(JSON.stringify(read.b.talk.memory()), `seed ${seed}`).toBe(JSON.stringify(unread.b.talk.memory()));
    }
  });

  test("it names lines of the script only, each once; it gives notice of a line before the tick it is said; and a line that has been said is named no longer", () => {
    let withNotice = 0;
    let mostNotice = 0;
    for (const seed of SEEDS) {
      const { b, named } = night(seed, true);
      for (const n of named) {
        for (const id of [...n.before, ...n.after]) expect(LINE.has(id), `seed ${seed} tick ${n.tick} ${id}`).toBe(true);
        expect(new Set(n.before).size, `seed ${seed} tick ${n.tick}`).toBe(n.before.length);
      }
      for (let at = 0; at < named.length; at++) {
        for (const lineId of named[at].said) {
          if (!named[at].before.includes(lineId)) continue;
          // Named just before the step that said it: how many ticks in a row was it named before that?
          let notice = 0;
          for (let k = at; k >= 0 && named[k].before.includes(lineId); k--) notice++;
          withNotice++;
          mostNotice = Math.max(mostNotice, notice);
          // Said now: its play has started, and the line is named no longer.
          expect(named[at].after.includes(lineId), `seed ${seed}: ${lineId} is said in the step to tick ${named[at].tick} and still named after it`).toBe(false);
        }
      }
    }
    expect(withNotice).toBeGreaterThan(0);
    // At least one line of these nights waits more than a tick between being set off and being said.
    expect(mostNotice).toBeGreaterThan(1);
  });
});
