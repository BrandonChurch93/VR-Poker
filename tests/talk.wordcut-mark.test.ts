// THE MARK ON A SPOKEN LINE'S STOP ROW (the lead's B11142, Dec 17, 2026): `atWord`, on the stop row of a spoken
// line the talk cut at the end of the word being said, and on no other row. Held to here, through the real sound
// system on the made-up night (src/sound/testing/night.ts):
//   - a cut the talk names as a word's end gives a stop row with `atWord: true`;
//   - the same cut not named gives the row exactly as before: no `atWord` key at all, so the same bytes;
//   - a line that runs to its end gives no stop row; a note told for another line or on another tick marks nothing.
// And the talk's own side: the engine's stop row at a word's end carries the typed key `atWord`, and no other row does.
import { describe, expect, test } from "vitest";
import { createSoundSystem, lineKey, noteWordCut } from "../src/sound/system";
import { stepNight } from "../src/sound/testing/night";
import { config } from "../src/core/config";
import { createBench } from "../src/talk/bench";
import { LINE } from "../src/talk/data";

const T = config.talk;
const sec = (x: number) => Math.round(x * config.clock.tickHz);

const stopRows = (opts: { atWord?: boolean; cut?: number }) => {
  const world = stepNight(1987, "capture", 400, {
    system: createSoundSystem(),
    quietTable: true,
    lines: [{ tick: 100, speaker: "Sal", lineId: "D4.05", ticks: 200, ...(opts.cut === undefined ? {} : { cut: opts.cut }), ...(opts.atWord ? { atWord: true } : {}) }],
  });
  return world.sound.events.filter((e) => e.key === lineKey("Sal") && e.action === "stop");
};

describe("the mark on a spoken line's stop row", () => {
  test("a cut the talk names as a word's end: one stop row, on the cut's tick, marked", () => {
    const rows = stopRows({ cut: 194, atWord: true });
    expect(rows.length).toBe(1);
    expect(rows[0].tick).toBe(194);
    expect(rows[0].atWord).toBe(true);
  });

  test("the same cut, not named: the row as it has always been, with no such key, and the two rows differ in that key alone", () => {
    const [plain] = stopRows({ cut: 194 });
    const [marked] = stopRows({ cut: 194, atWord: true });
    expect("atWord" in plain).toBe(false);
    expect(JSON.stringify(plain)).not.toContain("atWord");
    const { atWord: _mark, ...rest } = marked;
    expect(JSON.stringify(rest)).toBe(JSON.stringify(plain));
  });

  test("a line that runs to its end has no stop row", () => {
    expect(stopRows({}).length).toBe(0);
  });

  test("a note for another line, another man or another tick marks nothing, and is not kept for a later tick", () => {
    for (const wrong of ["line", "man", "tick"] as const) {
      const sound = createSoundSystem();
      const world = stepNight(1987, "capture", 400, {
        // The note is told just before the sound steps, as the talk tells it: for the wrong line or the wrong man
        // on the cut's own tick, or for the right line a tick too soon.
        system: {
          ...sound,
          step(w, inputs, tick, ctx) {
            if (wrong === "line" && tick === 194) noteWordCut(w, "Sal", "D4.06");
            if (wrong === "man" && tick === 194) noteWordCut(w, "Vince", "D4.05");
            if (wrong === "tick" && tick === 193) noteWordCut(w, "Sal", "D4.05");
            sound.step(w, inputs, tick, ctx);
          },
        },
        quietTable: true,
        lines: [{ tick: 100, speaker: "Sal", lineId: "D4.05", ticks: 200, cut: 194 }],
      });
      const rows = world.sound.events.filter((e) => e.key === lineKey("Sal") && e.action === "stop");
      expect(rows.length, wrong).toBe(1);
      expect("atWord" in rows[0], wrong).toBe(false);
    }
  });
});

// THE TALK'S SIDE, TYPED (the lead's mail of 7:21 PM MT, Dec 17, 2026): the engine writes `atWord: true` on its
// stop row for a line cut at the end of the word being said, and on no other row; the talk's system reads that key
// and no reason. The engine here is the real one on the talk's bench (src/talk/bench.ts), with no sound.
describe("the engine's own stop rows: `atWord` on the cut at a word's end, and on no other row", () => {
  // A man is well into a spoken line of level 3 or 4, with some of it still to say (as tests/talk-parts.test.ts).
  const midLine = () => {
    for (let seed = 1; seed <= 40; seed++) {
      const b = createBench({ seed });
      b.dealHand(1);
      b.tell("turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 400; i++) {
        b.run(0.05);
        const v = b.talk.saying().find((x) => x.level >= 3);
        if (v && b.tick() - v.startTick >= sec(T.betweenCausesSeconds) + 6 && v.endTick - b.tick() >= sec(0.5) && LINE.get(v.lineId)?.kind === "line") return { b, v };
      }
    }
    throw new Error("no seed of forty had a man in the middle of a spoken line of level 3 or 4 on the player's first turn");
  };

  test("a line cut for the game's own call: one stop row, before the line's end, with `atWord: true`; no other row of the night so far has the key", () => {
    const { b, v } = midLine();
    b.tell("move", { who: "You", move: "check" });
    b.run(10);
    const stops = b.said.filter((s) => s.what === "stop" && s.lineId === v.lineId);
    expect(stops.length).toBe(1);
    expect(stops[0].tick).toBeLessThan(v.endTick);
    expect(stops[0].atWord).toBe(true);
    // The key and nothing else tells it: every row that has the key is a stop row, and its value is `true`.
    for (const s of b.said) if ("atWord" in s) expect([s.what, s.atWord]).toEqual(["stop", true]);
    expect(b.said.filter((s) => "atWord" in s).length).toBe(b.said.filter((s) => s.what === "stop").length);
  });

  test("a line stopped at once for a line that was asked for: its stop row has no such key", () => {
    const { b, v } = midLine();
    const now = b.tick();
    const answer = b.talk.sayLine("E2.02", now);
    expect(answer.ok).toBe(true);
    const stops = answer.said.filter((s) => s.what === "stop" && s.lineId === v.lineId);
    expect(stops.length).toBe(1);
    expect(stops[0].tick).toBe(now);
    expect("atWord" in stops[0]).toBe(false);
    for (const s of answer.said) expect("atWord" in s).toBe(false);
  });
});
