// AN ENTRY ON THE VERY TICK OF DONNIE'S BLUFFING MOVE, AND WHAT MUST FOLLOW (the lead's B2088, points 1 and 3).
// kit/11-TALK.md, section 3: "A moment or entry whose `needs` are not all true is not played." The lead's B1966
// (3): a story's needs are asked each time an entry of it is about to begin. Inside one tick the game asks the
// talk before a man's move lands (src/game/night.ts asks mayMove, and that steps the talk). So when a line of
// level 1 or 2 ends on a tick, two things are freed on that same tick: the story's next entry begins, asked with
// the condition true, and Donnie, who could not move while that line was live, moves. If his move leaves him
// bluffing, the tick ends with him bluffing and an entry of his story just begun.
// The lead's word (B2088, 1): that entry was asked with the condition true and does not count as begun untrue;
// the order inside a tick stays. What must hold is what follows: no further entry of that story begins while he
// bluffs. The story waits (a note says so) and goes on when the condition is true again.
// The nights are the seeds' own, nothing made (src/talk/madeplay.ts with no made move is the night
// `npm run night` plays). The ticks named are the lead's (B2088, 3), from my reading of Dec 6, 2026.
// Read from outside: Donnie's bluffing as the game showed the table on the last call of each tick.
import { describe, expect, it } from "vitest";
import { brokenRules } from "../src/talk/check";
import { MOMENT } from "../src/talk/data";
import { madeNight } from "../src/talk/madeplay";

const NEED = "donnie_not_bluffing";
const CASES: { seed: number; line: string; tick: number; noteTick?: number }[] = [
  { seed: 287, line: "D2.11", tick: 49202, noteTick: 49472 },
  { seed: 249, line: "D2.40", tick: 77503 },
  { seed: 292, line: "D2.40", tick: 92060 },
];

describe("an entry of Donnie's story on the very tick of his bluffing move: the story then waits until he bluffs no more", () => {
  for (const c of CASES) {
    it(`seed ${c.seed}'s own night: ${c.line} begins on tick ${c.tick} with his move on that tick, and no further entry of the story begins while he bluffs`, () => {
      const m = madeNight(c.seed);
      const tie = m.said.find((x) => x.lineId === c.line && x.tick === c.tick && x.what === "line");
      expect(tie, `${c.line} begins on tick ${c.tick}`).toBeTruthy();
      if (!tie) return;
      const story = MOMENT.get(tie.moment);
      expect(story?.teller, "it is a story").toBeTruthy();
      expect(story?.needs ?? []).toContain(NEED);

      // The shape: his move is told on that tick; one tick before he was not bluffing; the tick ends with him bluffing.
      expect(m.told.some((h) => h.tick === c.tick && h.kind === "move" && h.who === "Donnie"), "Donnie's move is on that tick").toBe(true);
      expect(m.donnieBluffing(c.tick - 1), "not bluffing one tick before").toBe(false);
      expect(m.donnieBluffing(c.tick), "bluffing when that tick ends").toBe(true);

      // What must hold: no further entry of that story begins while he bluffs (bluffing coming into its tick and
      // still bluffing when its tick ends). What starts under another entry's line is inside that entry.
      let until = c.tick;
      while (until <= m.lastTick && m.donnieBluffing(until)) until++;
      const later = m.said.filter((x) => x.moment === tie.moment && x.tick > c.tick && x.what !== "stop" && x.lands !== "under the line");
      const whileBluffing = later.filter((x) => m.donnieBluffing(x.tick - 1) && m.donnieBluffing(x.tick));
      expect(whileBluffing.map((x) => `${x.lineId} at tick ${x.tick}`), "entries of the story begun while he bluffs").toEqual([]);

      // The story waits and says so: a note that its next entry waits for this condition, while he bluffs.
      const waits = m.notes.filter((n) => n.tick > c.tick && n.tick < until && n.note.includes("waits") && n.note.includes(NEED));
      expect(waits.length, "a note that the story waits for the condition").toBeGreaterThan(0);
      if (c.noteTick !== undefined) expect(waits.map((n) => n.tick)).toContain(c.noteTick);

      // The checker names nothing here, and the talk marks nothing (B2088, 1).
      expect(m.said.filter((x) => x.needsUntrue !== undefined).map((x) => x.lineId)).toEqual([]);
      expect(brokenRules(m.said, m.told).filter((x) => x.includes("a condition of the story is not true"))).toEqual([]);

      console.log(
        `MEASURED seed ${c.seed}: ${c.line} (${tie.speaker}) of ${tie.moment} begins on tick ${c.tick}, his move on that tick; he bluffs until tick ${until}; ` +
          `the story waits: ${waits.map((n) => `tick ${n.tick}: ${n.note}`).join(" | ")}; ` +
          `it goes on with ${later.length ? `${later[0].lineId} on tick ${later[0].tick}` : "nothing more that night"}; last tick ${m.lastTick}`,
      );
    });
  }
});
