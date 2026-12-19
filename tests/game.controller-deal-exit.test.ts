import { expect, it } from "vitest";
import { tableLine } from "../src/capture/pagewords";
import { config } from "../src/core/config";
import { cardsOf, deckCards, kindOf, placeOf, TABLE } from "../src/scenes/table";
import { DEAL_ID, dealCounts } from "../src/sound/deal";
import { initialDeal } from "./deal-input";

// Like table.dealjoin, use actual X/Z: a card may already be named, marked row and
// assigned a path, yet still be sitting in the deck. Times are published world ticks.
const [x, z] = placeOf("deck").at;
const thickness = kindOf("card").size[1];
it.each([
  [735, 0], // Leave preempts deal_done
  [736, 0], // the table receives deal_done on the Leave tick
  [737, 0], // +1: Sal's deal schedules the paths
  [765, 0], // last tick before flight
  [766, 1], // first card has just launched
  [767, 1], // +1: already in the air
  [781, 2], // two cards in flight
  [1301, 20], // control, all twenty had time to land
])("initial deal: physical watch exit at world %i, preserve just %i launches", (exit, count) => {
  const launched = new Map<string, number>(), landed = new Map<string, number>();
  const presses: string[] = [];
  const sounds: number[] = [];
  let left = 0, done = 0, stuck = 0, queued = 0, unstarted = 0, firstLate = 0, checked = 0;
  const input = initialDeal(exit - 101, w => {
    const t = w.tick, cards = cardsOf(w.things);
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52) throw Error("deck at " + t);
    checked++;
    for (const p of w.hands.presses) presses.push(t + ":" + p);
    for (const e of w.game.happenings) {
      if (e.kind === "deal_done") done = t;
      if (e.kind === "player_left") left = t;
      if (e.kind === "move_refused") throw Error("refused at " + t);
    }
    if (left && w.things.waitingDeal) queued ||= t;
    if (t === exit || t === 1650) {
      const note = tableLine(w, config.game.stackValue);
      expect(note).toContain(", over | ");
      // The rules know the cards before the first flight. Neither leaving nor
      // the farewell may reveal the five if a single one never got to us.
      expect(/\b(?:10|[2-9JQKA])[cdhs]\b/.test(note), note).toBe(count === 20);
      const d = dealCounts(w);
      expect(d.sounds + d.waiting).toBe(count);
      if (t === 1650) {
        expect(d.waiting).toBe(0);
        for (const s of w.sound.events) if (s.id === DEAL_ID && s.action === "play") sounds.push(s.tick + 1);
      }
      const pile = deckCards(w.things);
      expect(pile).toHaveLength(52 - count);
      // takeFromTop closes gaps in height, not in the original slot numbers.
      // Only a cancelled deal squares the pile and assigns contiguous slots.
      if (count < 20) expect(pile.map(c => c.data.slot)).toEqual(pile.map((_, i) => i));
      for (const [i, c] of pile.entries()) {
        expect(c, c.id).toMatchObject({ owner: null, heldBy: null, asleep: true, where: "table" });
        expect(c.data, c.id).toMatchObject({ spot: "deck", seat: "", faceUp: false });
        expect(c.data.path || c.data.mvKind, c.id).toBeFalsy();
        expect(c.p, c.id).toEqual([x, TABLE.feltY + thickness * (i + 0.5), z]);
      }
    }
    for (const c of cards) {
      const away = c.p[0] !== x || c.p[2] !== z;
      if (away && !launched.has(c.id)) {
        launched.set(c.id, t);
        if (left && t > left) firstLate ||= t;
      }
      if (left && !launched.has(c.id) && (c.data.path || c.data.spot !== "deck")) unstarted ||= t;
      if (away && !c.data.path && c.where === "table" && c.asleep && !landed.has(c.id)) landed.set(c.id, t);
      if (t === 1650 && (c.where === "air" || c.data.path)) stuck++;
    }
  });
  const inTime = [...launched].filter(([,t]) => t <= exit);
  const settled = inTime.map(([id,t]) => [id, t, landed.get(id)]);
  expect(sounds).toHaveLength(count);
  expect(settled.slice(0, 2)).toEqual([["card.26", 766, 795], ["card.22", 779, 816]].slice(0, count));
  expect(input.skipped).toEqual([]);
  expect(checked).toBe(1650);
  expect(presses).toEqual(["504:watch.help", exit + ":watch.leave"]);
  expect(left).toBe(exit);
  expect(done).toBe(exit === 735 ? 0 : 735);
  expect(inTime).toHaveLength(count);
  if (count) expect(inTime[0][1]).toBe(766);
  for (const [id,t] of inTime) expect(landed.get(id)).toBeGreaterThan(t);
  expect(stuck).toBe(0);
  expect({ queued, unstarted, firstLate, total: launched.size }).toEqual({ queued: 0, unstarted: 0, firstLate: 0, total: count });
}, 60_000);
