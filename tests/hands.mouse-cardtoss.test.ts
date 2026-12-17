// B9314. A card in a man's lap is a joke, not an instruction to fold.
// Play from a real ante. No synthetic shop presses, collisions, dealt cards or poker inputs.
import { beforeAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent, ManName } from "../src/game/events";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf, stepPaths } from "../src/scenes/table/cards";
import { rowPlace } from "../src/scenes/table/layout";
import { moneyOf } from "../src/scenes/table/money";
import { FAN_ID, hold, release, stepCardThrows } from "../src/scenes/table/queries";
import { stepFreeThings } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const men = ["Sal", "Vince", "Donnie"] as const;
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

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
  const mine = () => handOf(w.things, "You");
  const hand = () => mine().map(c => c.id);
  const before = hand();
  expect(before).toHaveLength(5);
  const heard = () => n.set.shop.dispatchedEvents().map(d => d.event).filter(e => e.startsWith("hands.cards."));
  const takeCards = (single: boolean) => {
    take(FAN_ID);
    if (!single) return;
    key("KeyF");
    step(50);
    key("Tab");
    step(4);
    up();
    step(2);
    take(before[2]);
  };
  const face = (man: ManName) => point(w.men[man].headDrawn!.p);
  return { w, n, step, key, takeCards, face, up, mouse, mine, hand, before, heard, waitFor, point, take };
}

function follow(t: ReturnType<typeof atTurn>, id: string) {
  const { w } = t;
  const flights = new Set<string>();
  const throws = new Set<string>();
  const hits: string[] = [];
  const lines: string[] = [];
  const events: GameEvent[] = [];
  let release = -1, back = -1, peak = 0, stepM = 0, firstHit = -1;
  const side = t.mouse.active();
  let lost = false;
  for (let k = 0; k < 480; k++) {
    const h = w.hands[side];
    const held = h.holds === id;
    const was = [...h.wrist.p] as Vec3;
    t.step(1);
    for (const flight of w.things.cardThrows ?? []) throws.add(flight.id);
    if (held) {
      peak = Math.max(peak, dist(shoulderOf(side, config), h.wrist.p));
      stepM = Math.max(stepM, dist(h.wrist.p, was));
      if (h.holds === null) release = w.tick;
    }
    if (cardsOf(w.things).length !== 52 || t.hand().join() !== t.before.join()) lost = true;
    for (const c of t.mine()) if (c.where === "air" && !c.data.path) flights.add(c.id);
    if (release >= 0 && back < 0 && t.mine().every(c => {
      if (id !== FAN_ID && c.id !== id) return c.heldBy !== null && c.data.spot === "fan";
      const [x, z] = rowPlace("You", Number(c.data.slot));
      return c.where === "table" && c.asleep && !c.data.path && !c.data.faceUp && c.data.spot === "row" && Math.hypot(x - c.p[0], z - c.p[2]) < 0.001;
    })) back = w.tick;
    for (const r of w.things.happened) if (r.what === "hit" && t.before.includes(r.id) && men.some(m => m === r.on)) {
      hits.push(r.on);
      if (firstHit < 0) firstHit = w.tick;
    }
    for (const r of w.talk.started) if (r.lineId.startsWith("C10.")) lines.push(r.lineId);
    events.push(...w.game.happenings);
  }
  return { flights: [...flights], throws: [...throws], release, firstHit, back, peak, stepM, lost, hits, lines, events };
}

describe("real cards at a man", () => {
  for (const single of [false, true]) for (const man of men) {
    it(`${single ? "one card" : "fan"} to ${man}: one reply, same five, still your bet`, () => {
      const t = atTurn();
      const pot = t.w.game.view!.potStacks;
      t.takeCards(single);
      t.face(man);
      const id = single ? t.before[2] : FAN_ID;
      expect(t.w.hands[t.mouse.active()].holds).toBe(id);
      t.key("KeyT", true);
      t.up();
      const r = follow(t, id);
      console.log(id, man, "ticks to first hit and home", r.firstHit - r.release, r.back - r.release);
      expect(r.flights.sort()).toEqual(single ? [id] : [...t.before].sort());
      expect(r.throws.sort()).toEqual(r.flights);
      expect(r.release).toBeGreaterThan(0);
      expect(r.firstHit).toBeGreaterThan(r.release);
      expect([...new Set(r.hits)]).toEqual([man]);
      expect(t.heard()).toEqual([`hands.cards.${man.toLowerCase()}`]);
      expect(r.lines).toEqual(["C10.07"]);
      expect(r.events.filter(e => ["move", "move_refused", "money_spent", "hand_ended", "cards_swapped"].includes(e.kind))).toEqual([]);
      expect(r.lost).toBe(false);
      expect(r.back).toBeGreaterThan(r.firstHit);
      expect(r.back - r.release).toBeLessThanOrEqual(config.shop.returnSeconds * config.clock.tickHz);
      expect(r.peak).toBeLessThanOrEqual(arm + 0.002);
      expect(r.stepM).toBeLessThanOrEqual(0.055);
      expect(t.w.game.pending).toMatchObject({ actor: "You", what: "turn" });
      expect(t.w.game.view!.potStacks).toBe(pot);
      expect(t.w.things.cardThrows).toBeUndefined();
    }, 90_000);
  }
  it("keeps the fan on an empty aim, plain T, focus, or Tab without a fresh press", () => {
    const t = atTurn();
    t.takeCards(false);
    const side = t.mouse.active();
    t.key("KeyT", true);
    t.step(50);
    t.face("Sal");
    t.key("KeyT");
    t.step(50);
    t.key("KeyT", true, true);
    t.step(50);
    for (let i = 0; i < 2; i++) {
      t.key("Tab");
      t.step(3);
      t.key("KeyT", true);
      t.step(50);
    }
    t.up();
    t.step(150);
    expect(t.w.hands[side].holds).toBe(FAN_ID);
    expect(t.w.game.pending).toMatchObject({ actor: "You", what: "turn" });
    expect(t.heard()).toEqual([]);
    expect(t.hand()).toEqual(t.before);
    expect(t.w.things.cardThrows).toBeUndefined();
  }, 90_000);
  it("letting go over the line without the key still folds exactly once", () => {
    const t = atTurn();
    t.takeCards(false);
    t.point([0, tablePort.layout(t.w).feltY, 0.06]);
    t.up();
    const r = follow(t, FAN_ID);
    expect(r.events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([{ move: "fold" }]);
    expect(r.throws).toEqual([]);
    expect(t.heard()).toEqual([]);
    expect(t.w.things.cardThrows).toBeUndefined();
  }, 90_000);
  it("B9835: gathering the hand cancels a folded player's four cards still in flight", () => {
    const t = atTurn();
    const { w } = t;
    t.takeCards(true);
    t.point([-0.07, tablePort.layout(w).feltY, 0.085]);
    t.up();
    t.point([-0.25, tablePort.layout(w).feltY, 0.42]);
    for (let i = 0; i < 300 && !w.game.view!.seats.You.folded; i++) t.step(1);
    expect(w.game.view!.seats.You.folded).toBe(true);
    // Seed 1987: the other players finish 3018 ticks after the fold. Start the
    // mouse gesture late enough to overlap the gather, not a normal return.
    t.step(2933);
    t.key("Tab");
    t.mouse.push(w.tick, { type: "down" });
    t.face("Vince");
    t.key("KeyT", true);
    t.up();
    const remaining = t.before.filter(id => id !== t.before[2]);
    for (let i = 0; i < 100 && !w.game.happenings.some(e => e.kind === "hand_ended"); i++) t.step(1);
    expect(w.game.happenings.some(e => e.kind === "hand_ended")).toBe(true);
    expect(w.things.cardThrows?.map(f => f.id).sort()).toEqual(remaining.sort());
    t.step(1);
    expect(w.things.cardThrows).toBeUndefined();
    t.waitFor("ante");
    expect(w.game.view!.handNumber).toBe(2);
    expect(t.hand()).toEqual([]);
    expect(cardsOf(w.things)).toHaveLength(52);
  }, 90_000);
  it("at the draw, a toss trades nothing but a deliberate put-down exchanges one", () => {
    const t = atTurn();
    const y = tablePort.layout(t.w).feltY;
    t.point([0.1, y, 0.3]);
    t.key("KeyK");
    t.waitFor("draw");
    t.takeCards(false);
    t.face("Vince");
    t.key("KeyT", true);
    t.up();
    const r = follow(t, FAN_ID);
    expect(r.throws.sort()).toEqual([...t.before].sort());
    expect(r.hits).toContain("Vince");
    expect(t.heard()).toEqual(["hands.cards.vince"]);
    expect(r.lost).toBe(false);
    expect(r.back).toBeGreaterThan(r.firstHit);
    expect(t.w.game.pending).toMatchObject({ actor: "You", what: "draw" });
    t.takeCards(true);
    t.point([-0.07, y, 0.085]);
    t.up();
    t.point([-0.25, y, 0.42]);
    const events: GameEvent[] = [];
    for (let i = 0; i < 660; i++) {
      t.step(1);
      expect(t.w.things.cardThrows).toBeUndefined();
      events.push(...t.w.game.happenings);
    }
    expect(events.filter(e => e.kind === "cards_swapped" && e.seat === "You")).toMatchObject([{ count: 1 }]);
    expect(t.heard()).toEqual(["hands.cards.vince"]);
    expect(cardsOf(t.w.things)).toHaveLength(52);
  }, 90_000);
});

describe("free card physics after the hand releases", () => {
  it("a miss returns face down and catching a card in flight cancels only that card's return", () => {
    const t = atTurn();
    const { things, tick } = t.w;
    const clock = clockNumbers();
    const raised = { p: [0, tablePort.layout(t.w).feltY + 0.32, 0.22] as Vec3, q: t.w.hands.right.wrist.q };
    expect(hold(things, FAN_ID, "right", raised)).toBe(true);
    release(things, FAN_ID, [0.9, 1.7, -1.2], undefined, undefined, tick);
    expect(things.cardThrows).toHaveLength(5);
    const caught = t.mine()[1];
    const hits: string[] = [];
    for (let k = 1; k <= config.shop.returnSeconds * clock.tickHz; k++) {
      things.happened = [];
      if (k === 4) expect(hold(things, caught.id, "left", raised)).toBe(true);
      stepPaths(things, tick + k);
      stepFreeThings(things, clock, tick + k);
      stepCardThrows(things, tick + k, clock);
      for (const h of things.happened) if (h.cardThrow) hits.push(h.on);
    }
    expect(hits).toEqual([]);
    expect(things.cardThrows).toBeUndefined();
    expect(caught).toMatchObject({ where: "hand", heldBy: "left" });
    expect(t.hand()).toEqual(t.before);
    for (const c of t.mine()) if (c !== caught) {
      expect(c).toMatchObject({ where: "table", heldBy: null, asleep: true, data: { spot: "row", faceUp: false } });
      const [x, z] = rowPlace("You", Number(c.data.slot));
      expect(Math.hypot(x - c.p[0], z - c.p[2])).toBeLessThan(0.001);
    }
  }, 90_000);
});
