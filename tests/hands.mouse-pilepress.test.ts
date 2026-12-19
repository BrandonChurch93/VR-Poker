// A POINTER PRESS ON THE DEALER'S PILES IS A PRESS ON THE PILE (the lead's B12213, B12229 and B12235, Dec 18, 2026:
// "positively checking that the press does not start a look, name a neighbour or move the pile"; B12196: the deck and
// the discards are not the hands' to take).
//
// The mouse night of tests/hands.mouse-cardtoss.test.ts (preset night.later, seed 1987, the player by the mouse hands).
// Row 1, at his draw (the game waits for him): the pointer on the deck's top card, the button held 150 ticks.
// Row 2, after his fold (his other four cards in his hand, the men play on): the same on the discards' top card.
// Row 3, after his fold: the same on the deck's top card.
// In each: the press starts no look (the mouse's own look flag), the mouse names no thing for a hand that it had not
// named before the press, no card still lying in the pile moves, no new thing comes into a hand, no closing is told as
// a grab, his dollars and the table's total are as they were. At his draw the game still waits for his draw, the deck
// has the cards it had and his five cards are his.
// The look flag and the named thing are read from the source's own saved state (mouse.save()); nothing is set.
// Asserted by ticks, not the clock. An emulated pointer is not a headset.
import { beforeAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { moneyOf } from "../src/scenes/table/money";
import { FAN_ID } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

type Pile = "deck" | "discards";

function atTurn() {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n;
  const w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const ahead: Vec3 = [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  n.setSource(mouse);
  const step = (ticks: number) => engine.step(ticks);
  const waitFor = (what: "ante" | "turn" | "draw") => {
    for (let i = 0; i < 4800 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    step(120);
  };
  const key = (code: string, shift = false, focused = false) => {
    for (const down of [true, false]) mouse.push(w.tick, { type: "key", code, shift, focused, down });
  };
  let x = 0, y = -0.2;
  const move = (toX: number, toY: number) => {
    const [x0, y0] = [x, y];
    for (let i = 1; i <= 28; i++) {
      x = x0 + (toX - x0) * i / 28;
      y = y0 + (toY - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(18);
  };
  const point = (p: Vec3) => {
    const screen = mouse.screenOf(p);
    expect(screen && screen.every(v => Math.abs(v) <= 1), `on screen: ${screen}`).toBe(true);
    move(screen![0], screen![1]);
  };
  const up = () => mouse.push(w.tick, { type: "up" });
  const take = (id: string) => {
    point(tablePort.shape(w, id)!.p);
    mouse.push(w.tick, { type: "down" });
    step(90);
    expect(w.hands[mouse.active()].holds, `in ${mouse.active()} hand`).toBe(id);
  };
  waitFor("ante");
  take(moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!.id);
  point([-0.04, tablePort.layout(w).feltY, 0.09]);
  up();
  waitFor("turn");
  // The near edge is just out of picture on the page. Drag on the empty wall to see it.
  move(-0.1, 0.95);
  mouse.push(w.tick, { type: "down" });
  step(2);
  move(-0.1, 0.74);
  up();
  step(15);
  const before = handOf(w.things, "You").map(c => c.id);
  expect(before).toHaveLength(5);
  const takeCards = () => {
    take(FAN_ID);
    key("KeyF");
    step(50);
    key("Tab");
    step(4);
    up();
    step(2);
    take(before[2]!);
  };
  return { w, step, key, takeCards, up, mouse, before, waitFor, point };
}

const lying = (t: Thing) => t.where === "table" && t.heldBy === null && !t.data.path;

/** The pointer on the pile's top card, the button held `ticks` ticks, let go, 60 ticks more. */
function pressAt(t: ReturnType<typeof atTurn>, pile: Pile, ticks = 150) {
  const { w, mouse } = t;
  const of = cardsOf(w.things).filter(c => c.data.spot === pile);
  const top = of.filter(lying).sort((a, b) => b.p[1] - a.p[1])[0];
  expect(top, `a card of the ${pile} lies on the table`).toBeDefined();
  const ids = new Set(of.map(c => c.id));
  const lay = new Map(of.map(c => [c.id, [c.p[0], c.p[1], c.p[2]] as Vec3]));
  const money = () => ({ his: w.game.view?.seats.You.dollars ?? null, all: w.game.view?.totalDollars ?? null });
  const moneyBefore = money();
  const began = w.tick;
  // what his hands held before the press (after a fold: his other cards in one hand) is not counted
  const held0 = [w.hands.left.holds, w.hands.right.holds];
  // the mouse's own state: its look flag, and the thing it names for each hand (the thing a hand is sent to take)
  const src = () => (mouse.save() as { s: { looking: boolean; left: { holds: string | null }; right: { holds: string | null } } }).s;
  const named0 = [src().left.holds, src().right.holds];
  let looked = false;
  const named: string[] = [];
  let heldAny: string | null = null;
  let movedMm = 0;
  const told: string[] = [];
  const each = () => {
    for (const [i, h] of [w.hands.left.holds, w.hands.right.holds].entries()) if (h !== null && h !== held0[i]) heldAny ??= h;
    const ms = src();
    looked ||= ms.looking;
    for (const [i, h] of [ms.left.holds, ms.right.holds].entries()) if (h !== null && h !== named0[i] && !named.includes(h)) named.push(h);
    for (const c of of) if (c.data.spot === pile && lying(c)) movedMm = Math.max(movedMm, dist(c.p, lay.get(c.id)!) * 1000);
    for (const h of w.things.happened as unknown as { what: string; id: string; on?: string }[]) if (h.what === "grabbed") {
      if (ids.has(h.id)) throw Error(`a card of the ${pile}, ${h.id}, was told as grabbed on ${String(h.on)} at tick ${w.tick}`);
      told.push(`${h.id} of ${String(h.on)} at tick ${w.tick}`);
    }
  };
  // the pointer comes to the pile (the idle hand follows it): the cards are measured from where they lay before
  t.point([top!.p[0], top!.p[1], top!.p[2]]);
  each();
  mouse.push(w.tick, { type: "down" });
  for (let i = 0; i < ticks; i++) { t.step(1); each(); }
  t.up();
  for (let i = 0; i < 60; i++) { t.step(1); each(); }
  const at = `the ${pile}'s top card ${top!.id}, pressed from tick ${began}`;
  expect(heldAny, `${at}: a thing in either hand on a tick of the press`).toBeNull();
  expect(movedMm, `${at}: a card still lying in the ${pile} moved, mm`).toBe(0);
  expect(money(), `${at}: his dollars and the table's total`).toEqual(moneyBefore);
  return { top: top!.id, began, count: of.length, still: cardsOf(w.things).filter(c => c.data.spot === pile).length, movedMm, told, money: moneyBefore, looked, named };
}

describe("a pointer press on the dealer's piles while a hand is played", () => {
  it("at his draw: a press held on the deck's top card takes nothing, moves nothing, and the game still waits for his draw", () => {
    const t = atTurn();
    const { w } = t;
    t.point([0.1, tablePort.layout(w).feltY, 0.3]);
    t.key("KeyK");
    t.waitFor("draw");
    const mine = () => handOf(w.things, "You").map(c => c.id).sort();
    const mineBefore = mine();
    const deckBefore = cardsOf(w.things).filter(c => c.data.spot === "deck").map(c => c.id).sort();
    const r = pressAt(t, "deck");
    expect(w.game.pending, "the game still waits for his draw").toMatchObject({ actor: "You", what: "draw" });
    expect(cardsOf(w.things).filter(c => c.data.spot === "deck").map(c => c.id).sort(), "the deck's cards").toEqual(deckBefore);
    expect(mine(), "his five cards").toEqual(mineBefore);
    expect(r.told, "closings told as a grab on a man").toEqual([]);
    console.log(`MEASURED draw, mouse: look started ${String(r.looked)}; named for a hand: ${r.named.join(", ") || "none"}`);
    console.log(`MEASURED draw: pointer press at ${r.top}, top of ${r.count} deck cards, from tick ${r.began}: nothing in either hand on any tick, moved ${r.movedMm.toFixed(1)} mm, his dollars ${String(r.money.his)} of ${String(r.money.all)}, pending draw of You after`);
    expect(r.named, "a thing the mouse named for a hand in the press").toEqual([]);
    expect(r.looked, "the press started a look").toBe(false);
  }, 120_000);

  const afterFold = () => {
    const t = atTurn();
    const { w } = t;
    const y = tablePort.layout(w).feltY;
    t.takeCards();
    t.point([-0.07, y, 0.085]);
    t.up();
    t.point([-0.25, y, 0.42]);
    for (let i = 0; i < 300 && !w.game.view!.seats.You.folded; i++) t.step(1);
    expect(w.game.view!.seats.You.folded, "he has folded").toBe(true);
    // the card he threw lies in the discards (v4: waits for a lying discard; v3 stopped the wait while it flew)
    for (let i = 0; i < 600 && !cardsOf(w.things).some(c => c.data.spot === "discards" && lying(c)); i++) t.step(1);
    t.step(20);
    return t;
  };
  for (const pile of ["discards", "deck"] as const) {
    it(`after his fold: a press held on the top card of the ${pile} starts no look, names no thing, takes nothing and moves nothing`, () => {
      const t = afterFold();
      const { w } = t;
      const heldAfterFold = [w.hands.left.holds, w.hands.right.holds];
      const hand = w.game.view!.handNumber;
      const r = pressAt(t, pile);
      console.log(`MEASURED fold: pointer press at ${r.top}, top of ${r.count} ${pile} cards (${r.still} after), from tick ${r.began}: his hands hold ${JSON.stringify(heldAfterFold)}, nothing new in a hand, moved ${r.movedMm.toFixed(1)} mm, told ${r.told.join("; ") || "none"}; his dollars ${String(r.money.his)} of ${String(r.money.all)}; look started ${String(r.looked)}; named for a hand: ${r.named.join(", ") || "none"}`);
      expect(w.game.view!.handNumber, "the same hand of the night").toBe(hand);
      expect(w.game.view!.seats.You.folded, "still folded").toBe(true);
      expect([w.hands.left.holds, w.hands.right.holds], "his hands hold what they held after the fold").toEqual(heldAfterFold);
      expect(r.told, "closings told as a grab on a man").toEqual([]);
      expect(r.named, "a thing the mouse named for a hand in the press").toEqual([]);
      expect(r.looked, "the press started a look").toBe(false);
    }, 120_000);
  }
});
