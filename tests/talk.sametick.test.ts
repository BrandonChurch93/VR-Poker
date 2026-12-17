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
// `npm run night` plays).
//
// THE TIE IS FOUND BY ITS SHAPE, NOT BY A TICK (the lead's B10920 and B10938, Dec 17, 2026). This row once named
// the tick of each tie (49202, 77503, 92060, from my reading of Dec 6, 2026). A tick moves whenever an earlier
// line of the night comes or goes: the ante reminder of hand 1 is no longer said to a player who has paid, the
// shuffle begins 17 ticks sooner, and the three ticks named held no tie any more though the ties were still
// there. So on the same three seeds, for the same entry of the same story, the tie is now found as:
//   the entry named begins on a tick on which Donnie's move is told; one tick before he was not bluffing; that
//   tick ends with him bluffing. Exactly one telling of the entry on the night has that shape.
// THE CONTROL is on the same night and is found by its shape too: every other entry of a story with that
// condition that begins with him not bluffing and is followed by its next entry with him never bluffing between.
// There is at least one, and behind none of them is there a note of waiting. So the wait is the tie's doing, not
// something every entry has.
// Read from outside: Donnie's bluffing as the game showed the table on the last call of each tick.
import { describe, expect, it } from "vitest";
import { brokenRules } from "../src/talk/check";
import { MOMENT } from "../src/talk/data";
import type { Said } from "../src/talk/facts";
import { madeNight } from "../src/talk/madeplay";

const NEED = "donnie_not_bluffing";
const CASES: { seed: number; line: string }[] = [
  { seed: 287, line: "D2.11" },
  { seed: 249, line: "D2.40" },
  { seed: 292, line: "D2.40" },
];

describe("an entry of Donnie's story on the very tick of his bluffing move: the story then waits until he bluffs no more", () => {
  for (const c of CASES) {
    it(`seed ${c.seed}'s own night: ${c.line} begins on the tick of his move that leaves him bluffing; the story waits and then goes on; entries begun with no bluff are not held`, () => {
      const m = madeNight(c.seed);
      const donnieMovesOn = (tick: number) => m.told.some((h) => h.tick === tick && h.kind === "move" && h.who === "Donnie");
      const isTie = (x: Said) => donnieMovesOn(x.tick) && !m.donnieBluffing(x.tick - 1) && m.donnieBluffing(x.tick);
      const entriesAfter = (x: Said) => m.said.filter((y) => y.moment === x.moment && y.tick > x.tick && y.what !== "stop" && y.lands !== "under the line");
      const waitNotes = (from: number, to: number) => m.notes.filter((n) => n.tick > from && n.tick < to && n.note.includes("waits") && n.note.includes(NEED));

      // The tie, found by its shape: exactly one telling of the entry on this night has it.
      const ties = m.said.filter((x) => x.what === "line" && x.lineId === c.line && isTie(x));
      expect(ties.map((x) => x.tick).length, `${c.line} begun on the tick of Donnie's move that leaves him bluffing`).toBe(1);
      const tie = ties[0];
      if (!tie) return;
      const story = MOMENT.get(tie.moment as string);
      expect(story?.teller, "it is a story").toBeTruthy();
      expect(story?.needs ?? []).toContain(NEED);

      // What must hold: no further entry of that story begins while he bluffs.
      let until = tie.tick;
      while (until <= m.lastTick && m.donnieBluffing(until)) until++;
      expect(until, "he bluffs past the tick of the tie").toBeGreaterThan(tie.tick + 1);
      const later = entriesAfter(tie);
      const whileBluffing = later.filter((x) => m.donnieBluffing(x.tick - 1) && m.donnieBluffing(x.tick));
      expect(whileBluffing.map((x) => `${x.lineId} at tick ${x.tick}`), "entries of the story begun while he bluffs").toEqual([]);

      // The story waits and says so, and goes on with the entry the note named once he bluffs no more.
      // One note for the one entry that waits.
      const waits = waitNotes(tie.tick, until);
      expect(waits.map((n) => `tick ${n.tick}: ${n.note}`).length, "one note that the story waits for the condition").toBe(1);
      if (!waits[0]) return;
      expect(later.length, "the story goes on that night").toBeGreaterThan(0);
      const next = later[0];
      if (!next) return;
      expect(waits[0].note.startsWith(`${next.lineId} waits`), `the note names the entry the story goes on with: ${waits[0].note}`).toBe(true);
      expect(next.tick, "it goes on no sooner than he bluffs no more").toBeGreaterThanOrEqual(until);
      expect(m.donnieBluffing(next.tick), "not bluffing when the next entry's tick ends").toBe(false);

      // The checker names nothing here, and the talk marks nothing (B2088, 1).
      expect(m.said.filter((x) => x.needsUntrue !== undefined).map((x) => x.lineId)).toEqual([]);
      expect(brokenRules(m.said, m.told).filter((x) => x.includes("a condition of the story is not true"))).toEqual([]);

      // THE CONTROL: every other entry of a story with the same need, begun with no bluff and no bluff until its next entry.
      const bluffsBetween = (from: number, to: number) => { for (let t = from; t <= to; t++) if (m.donnieBluffing(t)) return true; return false; };
      const controls = m.said
        .filter((x) => x.what === "line" && x !== tie && x.lands !== "under the line" && Boolean(MOMENT.get(x.moment as string)?.teller) && (MOMENT.get(x.moment as string)?.needs ?? []).includes(NEED))
        .map((x) => ({ entry: x, next: entriesAfter(x)[0] }))
        .filter((p) => p.next && !bluffsBetween(p.entry.tick - 1, p.next.tick));
      expect(controls.length, "entries of such stories begun with no bluff, and none until the next entry").toBeGreaterThan(0);
      for (const p of controls) expect(waitNotes(p.entry.tick, p.next.tick).map((n) => `tick ${n.tick}: ${n.note}`), "no note of waiting behind the control").toEqual([]);
      const control = controls[0];

      console.log(
        `MEASURED seed ${c.seed}: ${c.line} (${tie.speaker}) of ${tie.moment} begins on tick ${tie.tick}, his move on that tick; he bluffs until tick ${until}; ` +
          `first note tick ${waits[0].tick} (${waits[0].tick - tie.tick} after): ${waits[0].note}; it goes on with ${next.lineId} on tick ${next.tick} (${next.tick - tie.endTick} after ${c.line} ends); ` +
          (control ? `controls ${controls.length}, none with a note, the first ${control.entry.lineId} of ${control.entry.moment} on tick ${control.entry.tick}, next ${control.next.lineId} ${control.next.tick - control.entry.endTick} after it ends; ` : "") +
          `last tick ${m.lastTick}`,
      );
    });
  }
});
