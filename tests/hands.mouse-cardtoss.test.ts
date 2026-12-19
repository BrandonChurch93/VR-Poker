// B9314. A card in a man's lap is a joke, not an instruction to fold.
// Play from a real ante. No synthetic shop presses, collisions, dealt cards or poker inputs.
import { beforeAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type Vec3 } from "../src/core/world";
import type { GameEvent, ManName } from "../src/game/events";
import { add, dist, lerp3, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { emulatedController } from "../tools/emulator/controllers-map";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardIdOf, cardsOf, handOf, stepPaths } from "../src/scenes/table/cards";
import { rowPlace } from "../src/scenes/table/layout";
import { moneyOf } from "../src/scenes/table/money";
import { FAN_ID, hold, release, stepCardThrows } from "../src/scenes/table/queries";
import { stepFreeThings } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const men = ["Sal", "Vince", "Donnie"] as const;
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const moveTicks = 28, settleTicks = 18;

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
    for (let i = 1; i <= moveTicks; i++) {
      x = x0 + (toX - x0) * i / moveTicks;
      y = y0 + (toY - y0) * i / moveTicks;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
    step(settleTicks);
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
  const ante = () => {
    take(moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0]!.id);
    point([-0.04, tablePort.layout(w).feltY, 0.09]);
    up();
    waitFor("turn");
  };
  waitFor("ante");
  ante();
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
  return { w, n, step, key, takeCards, face, up, mouse, mine, hand, before, heard, waitFor, point, take, ante };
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
  it("B10867: folding one card keeps the other grip until gather, never into the next deal", () => {
    const t = atTurn();
    const { w, before } = t;
    const wallet = w.game.view!.seats.You.dollars;
    const pack = cardsOf(w.things).map(c => c.id).sort();
    expect(new Set(pack).size).toBe(52);
    t.takeCards(true);
    const fan = t.mouse.active() === "left" ? "right" : "left";
    const kept = before.filter(id => id !== before[2]);
    expect(w.hands[fan].holds).toBe(FAN_ID);
    t.point([-0.07, tablePort.layout(w).feltY, 0.085]);
    t.up();

    // No X, second release, input source change or artificial progress of the game.
    // The other four are still physically available, but they can't win or bet.
    const events: GameEvent[] = [];
    let fold = -1, end = -1, firstMissing = -1;
    for (let i = 0; i < 4800 && end < 0; i++) {
      t.step(1);
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "move" && e.seat === "You" && e.move === "fold") fold = w.tick;
        if (e.kind === "hand_ended") end = w.tick;
      }
      if (fold < 0 || firstMissing >= 0) continue;
      const held = t.mine().filter(c => c.heldBy === fan && c.data.spot === "fan").map(c => c.id);
      if (w.hands[fan].holds !== FAN_ID || held.join() !== kept.join()) firstMissing = w.tick;
    }
    expect(fold).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(fold);
    expect(firstMissing, "the free hand must not take the other hand's cards").toBe(-1);
    expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([{ move: "fold", stacks: 0 }]);
    expect(events.filter(e => e.kind === "move_refused" || e.kind === "money_spent" ||
      e.kind === "player_showed_after_win" || ((e.kind === "hand_shown" || e.kind === "cards_swapped") && e.seat === "You"))).toEqual([]);
    expect(events.filter(e => e.kind === "pot_pushed")).toHaveLength(1);
    expect(events.filter(e => e.kind === "hand_ended")).toMatchObject([{ dollarsAfter: { You: wallet } }]);

    // The table reads hand_ended on the next step, then the hands see its empty fan.
    t.step(1);
    expect(t.hand()).toEqual([]);
    expect(cardsOf(w.things).every(c => c.heldBy === null && c.data.spot === "deck")).toBe(true);
    t.step(1);
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
    t.waitFor("ante");
    expect(w.game.view!.handNumber).toBe(2);
    expect(w.game.view!.seats.You.dollars).toBe(wallet);
    expect(t.hand()).toEqual([]);
    expect(w.things.cardThrows).toBeUndefined();
    expect(t.heard()).toEqual([]);
    t.ante();
    expect(w.game.view!.seats.You.dollars).toBe(wallet - config.game.anteStacks * config.game.stackValue);
    expect(cardsOf(w.things).map(c => c.id).sort()).toEqual(pack);
    expect(t.hand()).toHaveLength(5);
    expect(t.hand()).toEqual(w.game.view!.seats.You.cards.map(cardIdOf));
    expect(t.mine().every(c => c.heldBy === null && !c.data.path && c.data.spot === "row" && !c.data.faceUp)).toBe(true);
    t.take(FAN_ID);
    expect(t.mine().filter(c => c.heldBy === t.mouse.active())).toHaveLength(5);
    console.log("MEASURED physical fold", fold, "hand ended", end, "hand two picked up", w.tick);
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
    // The approach can change when the fold occurs. Aim relative to the
    // actual payout so that the throw, not a normal return, overlaps gather.
    for (let i = 0; i < 4800 && !w.game.happenings.some(e => e.kind === "pot_pushed"); i++) t.step(1);
    expect(w.game.happenings.filter(e => e.kind === "pot_pushed")).toHaveLength(1);
    expect(w.game.pending).toMatchObject({ what: "end_hand" });
    // The order may wait behind Sal's previous action. His previous
    // busyUntil is not the end of the push.
    for (let i = 0; i < 4800 && w.men.Sal.action !== "push the pot"; i++) t.step(1);
    expect(w.men.Sal.action).toBe("push the pot");
    expect(w.men.Sal.busyUntil).toBeGreaterThan(w.tick);
    const due = w.game.nextStepTick;
    if (due == null) throw new Error("No scheduled gather after the payout");
    // Sal cannot gather before his hands are free. We observe the event
    // one tick later. Allow 34 ticks for the windup and the start of flight.
    const gather = Math.max(due, w.men.Sal.busyUntil ?? 0) + 1;
    const aimAt = gather - moveTicks - settleTicks - 34;
    expect(aimAt).toBeGreaterThanOrEqual(w.tick);
    expect(aimAt - w.tick).toBeLessThan(4800);
    t.step(aimAt - w.tick);
    expect(w.game.view!.handNumber).toBe(1);
    expect(w.things.cardThrows).toBeUndefined();
    t.key("Tab");
    t.mouse.push(w.tick, { type: "down" });
    t.face("Vince");
    expect(w.game.pending?.what).toBe("end_hand");
    expect(w.hands[t.mouse.active()].holds).toBe(FAN_ID);
    t.key("KeyT", true);
    t.up();
    const remaining = t.before.filter(id => id !== t.before[2]);
    for (let i = 0; i < 100 && !w.game.happenings.some(e => e.kind === "hand_ended"); i++) t.step(1);
    expect(w.game.happenings.some(e => e.kind === "hand_ended")).toBe(true);
    expect(w.things.cardThrows?.map(f => f.id).sort()).toEqual(remaining.sort());
    expect(cardsOf(w.things).filter(c => remaining.includes(c.id) && c.where === "air" && !c.data.path && !c.heldBy)).toHaveLength(4);
    t.step(1);
    expect(w.things.cardThrows).toBeUndefined();
    expect(cardsOf(w.things).every(c => !c.heldBy && c.data.spot === "deck")).toBe(true);
    t.waitFor("ante");
    expect(w.game.view!.handNumber).toBe(2);
    expect(t.hand()).toEqual([]);
    expect(cardsOf(w.things)).toHaveLength(52);
    expect(new Set(cardsOf(w.things).map(c => c.id)).size).toBe(52);
    expect(w.things.cardThrows).toBeUndefined();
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

describe("B10247: a look at a card is not a play behind it", () => {
  it.each(["right", "left"] as const)("keeps the inspected card with three others in the %s hand, trades only the drag", fan => {
    const t = atTurn();
    const { w, mouse, before } = t;
    const free = fan === "right" ? "left" : "right";
    const y = tablePort.layout(w).feltY;
    t.point([0.1, y, 0.3]);
    t.key("KeyK");
    t.waitFor("draw");
    if (fan === "left") {
      // The nearer hand can be on loan from having paid the ante.
      for (let i = 0; i < 2; i++) {
        t.key("Tab");
        t.step(4);
        if (mouse.active() === fan) break;
      }
    }
    t.takeCards(false);
    expect(w.hands[fan].holds).toBe(FAN_ID);
    t.key("KeyF");
    t.step(50);
    t.key("Tab");
    t.step(4);
    t.up();
    t.step(2);
    t.take(before[1]);
    t.point([-0.05, y, 0.08]);
    t.up();
    for (let i = 0; i < 90 && w.hands[free].holds; i++) t.step(1);
    t.take(before[3]);
    expect(t.mine().filter(c => c.heldBy === fan)).toHaveLength(3);
    expect(w.hands[free].holds).toBe(before[3]);
    t.up();
    t.step(60);
    expect(w.hands[free].holds).toBeNull();
    const kept = before.filter((_, i) => i !== 1);
    expect(t.mine().filter(c => c.heldBy === fan && c.data.spot === "fan").map(c => c.id)).toEqual(kept);
    expect(w.things.cardThrows).toBeUndefined();
    t.point([free === "left" ? -0.25 : 0.25, y, 0.38]);
    t.waitFor("turn");
    expect(w.game.view!.stage).toBe("after_draw");
    expect(t.hand().filter(id => before.includes(id))).toEqual(kept);
    expect(t.hand()).toHaveLength(5);
    expect(cardsOf(w.things)).toHaveLength(52);
    expect(w.game.view!.totalDollars).toBe(800);
  }, 90_000);

  it("keeps a picked card through focus loss, a turn and a quiet release", () => {
    const t = atTurn();
    t.takeCards(true);
    const { w, mouse } = t;
    mouse.push(w.tick, { type: "cancel" });
    t.point([-0.1, tablePort.layout(w).feltY, 0.08]);
    expect(w.hands.left.holds).toBe(t.before[2]);
    mouse.push(w.tick, { type: "down" });
    t.step(2);
    t.key("KeyF");
    t.step(45);
    t.up();
    t.step(150);
    expect(t.mine().filter(c => c.heldBy === "right" && c.data.spot === "fan").map(c => c.id)).toEqual(t.before);
    expect(w.hands.left.holds).toBeNull();
    expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
    expect(w.game.view!.seats.You.folded).toBe(false);
  }, 90_000);
});

describe("B9872: one settled row card beside four held cards", () => {
  it("holding a guide leaves the returned fifth on the felt and out of both hands' targets", () => {
    const t = atTurn();
    const id = t.before[2];
    t.takeCards(true);
    t.face("Vince");
    t.key("KeyT", true);
    t.up();
    expect(follow(t, id).throws).toEqual([id]);
    expect(tablePort.all(t.w).some(s => s.id === id)).toBe(true);
    const guide = t.w.things.list.find(s => s.kind === "ranking_card" && s.where === "table")!;
    t.take(guide.id);
    expect(t.w.hands.left.holds).toBe(guide.id);
    expect(t.w.hands.right.holds).toBe(FAN_ID);
    expect(tablePort.all(t.w).some(s => s.id === id)).toBe(false);
    expect(t.mine()[2]).toMatchObject({ id, heldBy: null, where: "table", data: { spot: "row" } });
    expect(t.hand()).toEqual(t.before);
  }, 90_000);

  it("a mouse press takes only the returned card; releasing on the other hand's cards joins it", () => {
    const t = atTurn();
    const id = t.before[2];
    t.takeCards(true);
    t.face("Vince");
    t.key("KeyT", true);
    t.up();
    const r = follow(t, id);
    expect(r.throws).toEqual([id]);
    expect(r.back).toBeGreaterThan(r.release);
    const p = tablePort.shape(t.w, id)!.p;
    expect(tablePort.near(t.w, p, 0.01, "right").some(s => s.id === id)).toBe(false);
    t.take(id);
    expect(t.w.hands.right.holds).toBe(FAN_ID);
    expect(t.mine().filter(c => c.heldBy === "right")).toHaveLength(4);
    t.point(tablePort.shape(t.w, t.before[1])!.p);
    t.up();
    t.step(100);
    expect(t.w.hands.left.holds).toBeNull();
    expect(t.mine().filter(c => c.heldBy === "right" && c.data.spot === "fan")).toHaveLength(5);
    expect(t.hand()).toEqual(t.before);
    expect(t.w.game.pending).toMatchObject({ actor: "You", what: "turn" });

    // Pull another card normally. A put over the line at draw must still trade it.
    const felt = tablePort.layout(t.w).feltY;
    const put = () => {
      t.point([-0.07, felt, 0.085]);
      t.up();
      t.point([-0.25, felt, 0.42]);
      t.step(250);
    };
    t.point([0.1, felt, 0.3]);
    t.key("KeyK");
    t.waitFor("draw");
    t.take(t.before[1]);
    put();
    t.waitFor("turn");
    expect(t.w.game.view!.stage).toBe("after_draw");
    const replacement = t.hand()[1];
    expect(replacement).not.toBe(t.before[1]);
    expect(t.hand()).toEqual([t.before[0], replacement, ...t.before.slice(2)]);
    // The newly dealt card can be picked up after landing, not before.
    t.take(replacement);
    expect(t.w.hands.right.holds).toBe(FAN_ID);
    put();
    expect(t.w.game.view!.seats.You.folded).toBe(true);
    t.waitFor("ante");
    expect(t.w.game.view!.handNumber).toBe(2);
    expect(t.hand()).toEqual([]);
    expect(t.w.things.cardThrows).toBeUndefined();
    expect(cardsOf(t.w.things)).toHaveLength(52);
  }, 90_000);

  it.each(["left", "right"] as const)("%s controller pinch retrieves a landed fifth card without dropping the four", side => {
    const fan = side === "left" ? "right" : "left";
    const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
    const w = n.engine.world;
    const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
    let flick = -1, offset: Vec3 = [0, 0, 0], open = false;
    // Only poses, trigger and squeeze cross the headset boundary, never object ids or game commands.
    n.setSource(headsetSource((tick, world) => {
      const a = hands.at(tick, world);
      const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
      const single = side === "left" ? left : right;
      if (flick >= 0) {
        const i = flick++;
        offset = [0, 0.115 * Math.max(0, Math.min(1, i / 22, (78 - i) / 22)), -0.15 * Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24))];
      }
      single.grip.p = add(single.grip.p, offset);
      if (open) single.trigger = single.squeeze = 0;
      return { head: a.head, left: { ...left, joints: null }, right: { ...right, joints: null } };
    }, stillInputs(0, config)));
    const wait = (test: () => boolean) => {
      for (let i = 0; i < 2400 && !test(); i++) n.engine.step(1);
      expect(test()).toBe(true);
    };
    const play = (...steps: ScriptStep[]) => {
      hands.add(steps);
      n.engine.step(1);
      wait(() => hands.idle());
    };
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
    // Check, then toss a card while another seat acts. It is not another play.
    play({ do: "knock", hand: side }, { do: "rest", hand: side });
    const mine = () => handOf(w.things, "You");
    const card = mine()[2];
    play({ do: "pull", hand: side, card: 2 });
    expect(w.hands[side].holds).toBe(card.id);
    flick = 0;
    hands.add([{ do: "toss", hand: side, toward: [0.18, 0.02] }, { do: "rest", hand: side }]);
    wait(() => !!w.things.cardThrows?.some(f => f.id === card.id));
    expect(w.game.pending?.actor).not.toBe("You");
    wait(() => card.data.spot === "row" && !!card.data.path);
    expect(tablePort.all(w).some(s => s.id === card.id)).toBe(false);
    wait(() => hands.idle() && card.asleep && !card.data.path);
    flick = -1;
    play({ do: "take", hand: side, thing: card.id });
    expect(w.hands[side].holds).toBe(card.id);
    expect(w.hands[fan].holds).toBe(FAN_ID);
    expect(tablePort.all(w).some(s => s.id === card.id)).toBe(false);
    const to = sub(mine()[1].p, card.p);
    for (let i = 1; i <= 30; i++) {
      offset = lerp3([0, 0, 0], to, i / 30);
      n.engine.step(1);
    }
    n.engine.step(12);
    open = true;
    n.engine.step(20);
    expect(w.hands[side].holds).toBeNull();
    expect(mine().filter(c => c.heldBy === fan && c.data.spot === "fan")).toHaveLength(5);
    expect(cardsOf(w.things)).toHaveLength(52);
    wait(() => w.game.pending?.actor === "You");
    expect(w.game.pending).toMatchObject({ actor: "You", what: "draw" });

    // Finish opening, withdraw and trade a different card. End of the
    // gesture is not end of the quiet period: no retry or extra button.
    hands.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
    for (let i = 1; i <= 32; i++) {
      offset = lerp3(to, [0, 0, 0], i / 32);
      n.engine.step(1);
    }
    open = false;
    wait(() => hands.idle());
    const trade = mine()[1];
    play({ do: "pull", hand: side, card: 1 });
    expect(w.hands[side].holds).toBe(trade.id);
    play({ do: "put", hand: side, at: [-0.07, 0.085] }, { do: "rest", hand: side });
    expect(w.hands.reading.some(r => r.input.do === "cards_past_line")).toBe(true);
    wait(() => w.game.happenings.some(e => e.kind === "cards_swapped" && e.seat === "You" && e.count === 1));
    wait(() => w.game.view?.stage === "after_draw" && mine().length === 5);
    expect(mine()[1].id).not.toBe(trade.id);
    expect(mine()[2].id).toBe(card.id);
    expect(new Set(cardsOf(w.things).map(c => c.id)).size).toBe(52);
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
