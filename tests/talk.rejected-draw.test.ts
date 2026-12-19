// B12251: same draw, same input and voice list. Only the time of the correction changes.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
it.each([false, true])("four offered on first draw deadline; correct immediately: %s", immediate => {
  const n = startNight({ preset: "night.later", seed: 2, autoplay: true });
  const { engine } = n, w = engine.world;
  while (!(w.game.pending?.actor === "You" && w.game.pending.what === "draw") && w.tick < 12000) engine.step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "draw" });
  w.hands.autoplay = false;
  const { waitingSince, stepNumber } = w.game;
  const [first, second] = config.game.turnNudgeSeconds.map(t => waitingSince + Math.round(t * config.clock.tickHz));
  const correct = immediate ? first + 1 : second + 240;
  const money = () => [w.game.view!.seats.You.stacks, w.game.view!.potStacks];
  const before = money();
  engine.setSource(scriptedSource([
    { tick: first, moves: [{ do: "cards_past_line", cards: [0, 1, 2, 3] }] },
    { tick: correct, moves: [{ do: "knock" }] },
  ], config));
  const due: number[] = [], refused: string[] = [], swaps: number[] = [];
  const spoke: [string, number | undefined, number][] = [];
  while (w.tick <= correct + 480) {
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") refused.push(e.reason + "@" + e.tick);
      if (e.kind === "nudge_due" && e.about === "draw") due.push(e.tick);
      if (e.kind === "cards_swapped" && e.seat === "You" && !e.count) swaps.push(e.tick);
    }
    if (w.tick === first + 1 || w.tick === correct) {
      expect(w.game).toMatchObject({ waitingSince, stepNumber });
      expect(money()).toEqual(before);
    }
    for (const l of w.talk.started) if (/^(B6\.|A5\.32)/.test(l.lineId))
      spoke.push([l.lineId, l.setOffTick, l.startTick]);
  }
  const notes = n.set.talk.talk()!.takeNotes().filter(x => x.moment.startsWith("B6."));
  console.log({ waitingSince, first, second, refused, due, swaps, spoke, notes });
  expect(refused).toEqual(["too_many_cards@" + first]);
  expect(due).toEqual(immediate ? [first] : [first, second]);
  expect(swaps).toEqual([correct]);
  expect(spoke.map(([id, tick]) => [id, tick])).toEqual(immediate ? [["A5.32", first]] :
    [["A5.32", first], ["B6.01", first], ["B6.04", second]]);
  if (immediate) expect(notes).toMatchObject([{ tick: correct, moment: "B6.m01", note: expect.stringContaining("not said") }]);
  else expect(spoke[1][2]).toBeGreaterThan(spoke[0][2]);
});
