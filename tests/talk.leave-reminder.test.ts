// LEAVING THE TABLE ON TOP OF A REMINDER (the lead's B12330, Dec 19, 2026).
//
// The game counts the player's wait and tells a reminder as nudge_due; the talk says the reminder's line on that
// word (A1.m02 for his ante, B6.m01 for his draw). He may press Leave on his watch on any tick of that wait.
//
// WHAT IS HELD, in a night that is played (night.later, seed 2, the whole engine, the watch's own press):
//   before, on: Leave pressed one tick before the first reminder is due, and on the due tick itself. The game tells
//               no reminder, no reminder's line is begun, the goodbye is said, the night ends "left".
//               (tests/talk.idle-resume.test.ts holds "on" for the draw; tests/game.antenudge-hold.test.ts holds the
//               game's half for the ante. The ante through the talk, and "before", are held here.)
//   begun, middle: Leave pressed on the first tick after the reminder's line has begun, and half way through it.
//               The line is said to its end: it is never marked cut, it is being said on every tick to its last,
//               the sound has one play row for it and no stop row. The man who says it begins nothing else before
//               it has ended. The goodbye is said after it. No reminder is told or begun after he has left. The
//               night ends "left".
//
// WHAT THE KIT SAYS (kit/11-TALK.md, section 4): rule 1, "Level 1 always plays and is never cut off"; Interruption,
// "A line of level 1 or 2 is never stopped. A line of level 1 that comes due while a level 2 line is being said
// waits for it to end". A1.m02 and the goodbye (E9.m02) are level 1; B6.m01 is level 2.
//
// HOW IT IS READ. No tick is written by hand: the due tick is the game's own (world.game.waitingSince and
// config.game), the line's start and end are the talk's own (world.talk.started), and an idle night of the same
// seed shows that the reminder comes on that due tick when he does not leave.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import type { SpokenLine } from "../src/core/world";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const hz = config.clock.tickHz;
/** The watch's own press for leaving (src/hands/moves.ts reads it and gives the game {"do":"leave"}). */
const LEAVE = "watch.leave";
const WAITS = {
  ante: { moment: "A1.m02", seconds: config.game.anteNudgeSeconds },
  draw: { moment: "B6.m01", seconds: config.game.turnNudgeSeconds },
} as const;
type Wait = keyof typeof WAITS;
/** When Leave is pressed. null: never (the idle night). */
type When = "before" | "on" | "begun" | "middle" | null;
const GOODBYE = "E9.m02";

function play(what: Wait, when: When) {
  const { moment, seconds } = WAITS[what];
  const { engine } = startNight({ preset: "night.later", seed: 2, autoplay: true });
  const w = engine.world;
  if (what === "ante") w.hands.autoplay = false;
  const waiting = () => w.game.pending?.actor === "You" && w.game.pending.what === what;
  while (!waiting() && w.tick < 12000) engine.step(1);
  expect(waiting(), `the game waits on the player's ${what}`).toBe(true);
  w.hands.autoplay = false;
  const due = w.game.waitingSince + Math.round(seconds[0] * hz);
  let press: number | null = when === "before" ? due - 1 : when === "on" ? due : null;
  if (press !== null) engine.setSource(scriptedSource([{ tick: press, presses: [LEAVE] }], config));
  const nudges: number[] = [];
  const lines: SpokenLine[] = [];
  let reminder: SpokenLine | null = null;
  /** The reminder's line as the talk held it: every cut mark seen on it, and the last tick it was being said. */
  const cutMarks = new Set<number>();
  let saidTo: number | null = null;
  let left: number | null = null;
  const ended: string[] = [];
  const until = due + 60 * hz;
  while (w.tick <= until && !w.game.over) {
    engine.step(1);
    const tick = w.tick - 1;
    for (const e of w.game.happenings) {
      if (e.kind === "nudge_due" && e.about === what) nudges.push(e.tick);
      if (e.kind === "player_left") left = e.tick;
      if (e.kind === "night_ended") ended.push(e.reason);
    }
    for (const l of w.talk.started) {
      lines.push({ ...l });
      if (l.momentId !== moment || reminder) continue;
      reminder = l;
      if (when === "begun" || when === "middle") {
        press = when === "begun" ? w.tick : l.startTick + Math.floor((l.endTick - l.startTick) / 2);
        engine.setSource(scriptedSource([{ tick: press, presses: [LEAVE] }], config));
      }
    }
    if (reminder) {
      if (reminder.cutTick !== null) cutMarks.add(reminder.cutTick);
      if (w.talk.speaking.includes(reminder)) saidTo = tick;
    }
  }
  const rows = reminder ? w.sound.events.filter((r) => r.kind === "line" && r.id === reminder!.lineId && r.tick >= reminder!.startTick) : [];
  return {
    due, press, nudges, left, ended, over: w.game.over, lines, cutMarks: [...cutMarks], saidTo,
    reminder: reminder ? { lineId: reminder.lineId, speaker: reminder.speaker, setOffTick: reminder.setOffTick, startTick: reminder.startTick, endTick: reminder.endTick } : null,
    reminders: lines.filter((l) => l.momentId === moment).length,
    goodbye: lines.filter((l) => l.momentId === GOODBYE).map((l) => l.startTick),
    plays: rows.filter((r) => r.action === "play").length,
    stops: rows.filter((r) => r.action === "stop").length,
  };
}

describe.each(["ante", "draw"] as const)("he leaves the table on top of the first reminder of his %s", (what) => {
  it("idle: the game tells the reminder on the due tick and its line is begun on that word, said whole", () => {
    const r = play(what, null);
    console.log(`MEASURED ${what}, idle: due ${r.due}, told ${r.nudges[0]}, line ${r.reminder?.lineId} by ${r.reminder?.speaker} from ${r.reminder?.startTick} to ${r.reminder?.endTick}, said to ${r.saidTo}`);
    expect(r.nudges[0]).toBe(r.due);
    expect(r.reminder?.setOffTick).toBe(r.due);
    expect(r.cutMarks).toEqual([]);
    expect(r.saidTo).toBe(r.reminder!.endTick - 1);
    expect([r.plays, r.stops]).toEqual([1, 0]);
    expect(r.left).toBeNull();
  });

  it.each(["one tick before the due tick", "on the due tick"] as const)("Leave pressed %s: no reminder is told, no reminder's line is begun, the goodbye is said and the night ends", (words) => {
    const when = words === "on the due tick" ? "on" : "before";
    const r = play(what, when);
    console.log(`MEASURED ${what}, ${when}: due ${r.due}, pressed ${r.press}, left ${r.left}, reminders told ${JSON.stringify(r.nudges)}, begun ${r.reminders}, goodbye from ${r.goodbye[0]}, ended ${JSON.stringify(r.ended)}`);
    expect(r.left).toBe(r.press);
    expect(r.nudges).toEqual([]);
    expect(r.reminders).toBe(0);
    expect(r.goodbye.length).toBeGreaterThan(0);
    expect(r.goodbye[0]).toBeGreaterThanOrEqual(r.left!);
    expect(r.ended).toEqual(["left"]);
    expect(r.over).toBe(true);
  });

  it.each(["has just begun", "is half said"] as const)("Leave pressed once the reminder's line %s: the line is said to its end, the goodbye comes after it, and no reminder comes after he has left", (words) => {
    const when = words === "is half said" ? "middle" : "begun";
    const r = play(what, when);
    const line = r.reminder!;
    console.log(`MEASURED ${what}, ${when}: due ${r.due}, line ${line?.lineId} by ${line?.speaker} from ${line?.startTick} to ${line?.endTick}, pressed ${r.press}, left ${r.left}, said to ${r.saidTo}, cut marks ${JSON.stringify(r.cutMarks)}, play rows ${r.plays}, stop rows ${r.stops}, goodbye from ${r.goodbye[0]}, ended ${JSON.stringify(r.ended)}`);
    // The case itself: the reminder was told on its tick, and he left while its line was being said.
    expect(r.nudges).toEqual([r.due]);
    expect(line.setOffTick).toBe(r.due);
    expect(r.left).toBe(r.press);
    expect(r.left!).toBeGreaterThan(line.startTick);
    expect(r.left!).toBeLessThan(line.endTick);
    // The line is said to its end.
    expect(r.cutMarks).toEqual([]);
    expect(r.saidTo).toBe(line.endTick - 1);
    expect([r.plays, r.stops]).toEqual([1, 0]);
    // The man who says it begins nothing else before it has ended, and no reminder is begun again.
    expect(r.lines.filter((l) => l.speaker === line.speaker && l.startTick > line.startTick && l.startTick < line.endTick).map((l) => l.lineId)).toEqual([]);
    expect(r.reminders).toBe(1);
    expect(r.lines.filter((l) => l.startTick > r.left! && (l.momentId === "A1.m02" || (l.momentId ?? "").startsWith("B6."))).map((l) => l.lineId)).toEqual([]);
    // The goodbye is said, after the line.
    expect(r.goodbye.length).toBeGreaterThan(0);
    expect(r.goodbye[0]).toBeGreaterThanOrEqual(line.endTick);
    expect(r.ended).toEqual(["left"]);
    expect(r.over).toBe(true);
  });
});
