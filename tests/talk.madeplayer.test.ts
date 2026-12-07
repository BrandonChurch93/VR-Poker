// A STORY OF DONNIE'S AND A PLAYER WHO MOVES INSIDE ITS WAIT (the lead's B2027, point 2).
// kit/02-SUBJECT.md: "Donnie starts a story only when he is not bluffing". kit/11-TALK.md, section 3: "A moment or
// entry whose `needs` are not all true is not played." The lead's B1990 (3): a story set off whose need turns
// untrue before its first entry is not played; it goes back among the stories that may be chosen that night.
// On the paper nights of seeds 1 to 300 that path is never taken: a story set off at the player's turn begins 14
// or 18 ticks later, before anyone can move. A live player can move on any tick, so this row makes one:
// on three seeds the player's own move is laid on each tick of that wait in turn (0 to 18 ticks after the story
// is set off), and the men after him take the shortest waits the game has (src/talk/madeplay.ts).
// THE THREE SEEDS are 17, 67 and 124: of seeds 1 to 300 they are the three on which, with the move made inside
// the wait, Donnie's next move is a bluff while the story has still not begun. They are the nearest a made play
// comes to the path, and on them it is NOT REACHED: the story has gone stale and been dropped (rule 1, 4 seconds)
// before Donnie's move comes round. So this row binds what it can see and names the rest:
//   bound: the made move lands on its tick; no story begins while Donnie is bluffing; a story that is still
//          waiting unbegun when Donnie's move leaves him bluffing is dropped as "not played" and is not begun.
//   named, not bound: the last of these is true of no run here (the path is not reached), so it holds emptily.
// The table is printed per tick of the wait.
import { describe, expect, it } from "vitest";
import { MOMENT } from "../src/talk/data";
import { madeNight } from "../src/talk/madeplay";

const SEEDS = [17, 67, 124];
const STORIES = ["D2.m01", "D2.m02"];
const WAIT_TICKS = 18;
/** How far past the set-off a made night is read: the rest of the hand and more. */
const READ_TICKS = 1500;

interface Run {
  k: number;
  /** All in ticks after the story was set off; null when it did not happen. */
  playerMove: number | null;
  begun: number | null;
  stale: number | null;
  notPlayed: number | null;
  donnieMove: number | null;
  donnieBluffsAfterMove: boolean;
  begunUntrue: boolean;
}

/** The first story of Donnie's on the seed's own night that was set off at the player's turn and had to wait. */
const storyOf = (seed: number) => {
  const base = madeNight(seed);
  for (const line of base.said) {
    if (line.what !== "line" || !STORIES.includes(line.moment ?? "")) continue;
    if (line.lineId !== MOMENT.get(line.moment as string)?.entries[0]?.id || line.tick === line.setOffTick) continue;
    const plan = [...base.plans].reverse().find((p) => p.tick <= line.setOffTick);
    const move = plan ? base.told.find((h) => h.kind === "move" && h.who === "You" && h.tick >= plan.tick) : undefined;
    if (plan && plan.what === "turn" && move && move.tick >= line.setOffTick) return { moment: line.moment as string, first: line.lineId as string, setOff: line.setOffTick, begun: line.tick, plan };
  }
  return null;
};

const runOf = (seed: number, story: NonNullable<ReturnType<typeof storyOf>>, k: number): Run => {
  const s = story.setOff;
  const m = madeNight(seed, { planNumber: story.plan.number, moveTick: s + k }, s + READ_TICKS);
  const mine = m.told.find((h) => h.kind === "move" && h.who === "You" && h.tick >= story.plan.tick);
  const handEnds = m.told.find((h) => h.kind === "hand.start" && h.tick > s)?.tick ?? s + READ_TICKS;
  const at = mine ? m.told.indexOf(mine) : -1;
  const donnie = at < 0 ? undefined : m.told.slice(at + 1).find((h) => h.kind === "move" && h.who === "Donnie" && h.tick < handEnds);
  const line = m.said.find((x) => x.what === "line" && x.moment === story.moment && x.lineId === story.first && x.tick >= story.plan.tick);
  const noteAt = (words: string) => m.notes.find((x) => x.moment === story.moment && x.tick >= s && x.tick <= s + READ_TICKS && x.note.includes(words))?.tick ?? null;
  const stale = noteAt("went stale");
  const notPlayed = noteAt("not played:");
  return {
    k,
    playerMove: mine ? mine.tick - s : null,
    begun: line ? line.tick - s : null,
    stale: stale === null ? null : stale - s,
    notPlayed: notPlayed === null ? null : notPlayed - s,
    donnieMove: donnie ? donnie.tick - s : null,
    donnieBluffsAfterMove: donnie ? m.donnieBluffing(donnie.tick) : false,
    begunUntrue: line ? m.donnieBluffing(line.tick) : false,
  };
};

/** The tick the story stopped waiting unbegun: it began, went stale or was dropped as not played. */
const waitEnds = (r: Run) => r.begun ?? r.stale ?? r.notPlayed ?? Number.POSITIVE_INFINITY;
/** Donnie's move left him bluffing while the story was still waiting unbegun: the dropped-story path is needed. */
const pathNeeded = (r: Run) => r.donnieMove !== null && r.donnieBluffsAfterMove && r.donnieMove < waitEnds(r);

describe("a made player moves on each tick of a story's wait (kit/02-SUBJECT.md, Donnie; kit/11-TALK.md, section 3; the lead's B1990 and B2027)", () => {
  const all: { seed: number; run: Run }[] = [];
  for (const seed of SEEDS) {
    it(`seed ${seed}: the move laid on each of the ${WAIT_TICKS + 1} ticks; no story begins while Donnie is bluffing`, () => {
      const story = storyOf(seed);
      expect(story, `seed ${seed}: a story of Donnie's set off at the player's turn that waits`).not.toBeNull();
      if (!story) return;
      expect(story.begun - story.setOff, `seed ${seed}: the story's own wait is inside the ticks this row sweeps`).toBeLessThanOrEqual(WAIT_TICKS);
      const runs: Run[] = [];
      for (let k = 0; k <= WAIT_TICKS; k++) runs.push(runOf(seed, story, k));
      for (const r of runs) all.push({ seed, run: r });
      // The made move lands on the tick named, every time.
      expect(runs.map((r) => r.playerMove)).toEqual(runs.map((r) => r.k));
      // The story is accounted for on every run: begun, or dropped with a note that says why.
      expect(runs.filter((r) => r.begun === null && r.stale === null && r.notPlayed === null).map((r) => r.k)).toEqual([]);
      // The lead's count: none begun untrue.
      expect(runs.filter((r) => r.begunUntrue).map((r) => `k ${r.k}: begun ${r.begun} ticks after set-off while Donnie was bluffing`)).toEqual([]);
      // Where the path is needed it is taken: the story is not begun, and it is dropped as not played.
      for (const r of runs.filter(pathNeeded)) {
        expect(r.begun, `seed ${seed}, k ${r.k}: Donnie bluffed at ${r.donnieMove} with the story unbegun; it must not begin`).toBeNull();
        expect(r.notPlayed, `seed ${seed}, k ${r.k}: the story is dropped as not played`).not.toBeNull();
      }
      const gaps = runs.filter((r) => r.donnieMove !== null && Number.isFinite(waitEnds(r))).map((r) => (r.donnieMove as number) - waitEnds(r));
      console.log(
        `MEASURED seed ${seed}: ${story.moment} set off at tick ${story.setOff} (the seed's own night begins it ${story.begun - story.setOff} ticks later); ` +
          `per k (begun at / stale at / not played at / Donnie's move at, b = left bluffing): ` +
          runs.map((r) => `${r.k}: ${r.begun ?? "-"}/${r.stale ?? "-"}/${r.notPlayed ?? "-"}/${r.donnieMove ?? "-"}${r.donnieBluffsAfterMove ? "b" : ""}`).join("  ") +
          `; least gap from the end of the story's wait to Donnie's move ${gaps.length ? Math.min(...gaps) : "none"} ticks`,
      );
    }, 600_000);
  }
  it("the three seeds together, per tick of the wait", () => {
    expect(all.length).toBe(SEEDS.length * (WAIT_TICKS + 1));
    const rows: string[] = [];
    for (let k = 0; k <= WAIT_TICKS; k++) {
      const runs = all.filter((x) => x.run.k === k).map((x) => x.run);
      const afterDonnie = runs.filter((r) => r.begun !== null && r.donnieMove !== null && r.donnieMove <= r.begun).length;
      rows.push(
        `k ${k}: begun inside the wait ${runs.filter((r) => r.begun !== null && r.begun <= WAIT_TICKS).length}, begun later ${runs.filter((r) => r.begun !== null && r.begun > WAIT_TICKS).length}, ` +
          `begun after Donnie's own move ${afterDonnie}, begun untrue ${runs.filter((r) => r.begunUntrue).length}, dropped stale ${runs.filter((r) => r.stale !== null).length}, dropped as not played ${runs.filter((r) => r.notPlayed !== null).length}`,
      );
    }
    const needed = all.filter((x) => pathNeeded(x.run)).length;
    const bluffs = all.filter((x) => x.run.donnieBluffsAfterMove).length;
    console.log(`MEASURED seeds ${SEEDS.join(", ")}, ${all.length} made nights:\n${rows.join("\n")}\nruns in which Donnie's move left him bluffing ${bluffs}; of them with the story still waiting unbegun (the dropped-story path needed) ${needed}`);
    // The reading can see a bluff: Donnie's move leaves him bluffing on some of these nights.
    expect(bluffs).toBeGreaterThan(0);
    expect(all.filter((x) => x.run.begunUntrue).length).toBe(0);
  });
});
