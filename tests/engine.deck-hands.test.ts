// A pinch at Sal's deck or the dead discards must not turn a card over, lift it,
// or take anything behind the pile. A dropped player card must still come back.
import { describe, expect, it } from "vitest";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type InputSource, type Thing, type World } from "../src/core/world";
import { playerHands } from "../src/hands";
import { dist, lerp3, qSlerp } from "../src/hands/math";
import { autoplayHands } from "../src/hands/player-script";
import { carryPose, CURLS, graspPose, type HandPose } from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import { FAN_ID, gripPointOf, reachOf } from "../src/scenes/table/queries";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";
import { LOSE_H1, shortBrokeConfig } from "./helpers/keys-decks";

type Pile = "deck" | "discards";

// A rejected pinch is visible at the table first. The game hears it on the
// next tick and the neighbour may answer later, so sample all three signals.
const cardReactions = (w: World) => {
  const grabs: { id: string; on: string; tick: number }[] = [];
  const actions: { name: string; man: string | null; tick: number }[] = [];
  const warnings: { speaker: string; id: string; words: string; tick: number }[] = [];
  const read = () => {
    for (const h of w.things.happened) {
      if (h.what === "grabbed") grabs.push({ id: h.id, on: h.on, tick: w.tick });
    }
    for (const e of w.game.happenings) {
      if (e.kind === "thing_done" && e.name.startsWith("hands.grab.cards.")) {
        actions.push({ name: e.name, man: e.man, tick: w.tick });
      }
      if (e.kind === "line_said" && e.line.lineId.startsWith("B8.")) {
        warnings.push({ speaker: e.line.speaker, id: e.line.lineId, words: e.line.words, tick: w.tick });
      }
    }
  };
  const quiet = () => {
    expect(grabs, "no closing on anyone else's property").toEqual([]);
    expect(actions, "no accusation of grabbing cards").toEqual([]);
    expect(warnings, "no warning about peeking").toEqual([]);
  };
  return { read, quiet, grabs, actions, warnings };
};

const night = async () => {
  await readTheList();
  const cfg = shortBrokeConfig();
  const man = await joinFromDisk("rough");
  seatSal(man, cfg);
  const off = registerSalHandSteps(man, cfg);
  const set = makeSystems({ config: cfg, playerByHands: true, stackedDeck: (hand) => (hand === 1 ? LOSE_H1 : null) });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  let other: InputSource = scriptedSource([], cfg);
  engine.setSource(autoplayHands(playerHands(cfg, tablePort, engine.ctx.random, {}), { name: "scripted", at: (tick, world) => other.at(tick, world) }));
  let left: HeadsetHand = noHeadsetHand();
  const first = stillInputs(0, cfg);
  const cards = () => w.things.list.filter((t) => t.kind === "card");
  const name = (t: Thing) => `${t.id} (${String(t.data.rank)}${String(t.data.suit)})`;
  /** The game's own play of his hands, to the first tick `when` is true (or the cap). */
  const playTo = (when: () => boolean, cap: number): boolean => {
    w.hands.autoplay = true;
    left = noHeadsetHand();
    let ok = when();
    for (let i = 0; i < cap && !w.game.over && !ok; i++) { engine.step(1); ok = when(); }
    w.hands.autoplay = false;
    // The page's own line at a session's start (src/capture/api.ts): a headset source on the engine's last inputs.
    other = headsetSource(() => ({ head: first.head, left, right: noHeadsetHand() }), engine.lastInputs ?? stillInputs(w.tick, cfg));
    return ok;
  };
  /** No hands of his for `ticks` (what he held falls). */
  const rest = (ticks: number, each?: () => void) => {
    left = noHeadsetHand();
    for (let i = 0; i < ticks && !w.game.over; i++) { engine.step(1); each?.(); }
  };
  /** The whole take at a lying card: open at it, shut, lifted 0.12 m, held, opened. `each` runs after every tick. */
  const takeAt = (t: Thing, each?: () => void) => {
    const own = cards().find((c) => c.data.seat === "You" && tablePort.shape(w, c.id) !== null);
    const like = tablePort.shape(w, t.id) ?? (own ? tablePort.shape(w, own.id) : null);
    expect(like, "a card's shape for the hand's pose").not.toBeNull();
    return takeShape({ ...like!, p: [t.p[0]!, t.p[1]!, t.p[2]!], q: [...t.q] as ThingShape["q"] }, each);
  };
  const takeShape = (shape: ThingShape, each?: () => void) => {
    const from = graspPose("left", cfg, shape), over = carryPose("left", cfg, shape, [shape.p[0]!, shape.p[1]! + 0.12, shape.p[2]!]);
    const step = (h: HandPose, ticks: number) => {
      left = { ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null };
      for (let i = 0; i < ticks && !w.game.over; i++) { engine.step(1); each?.(); }
    };
    step(from, 16);
    step({ ...from, pinch: over.pinch, curl: over.curl }, 18);
    const took = w.hands.left.holds;
    for (let i = 1; i <= 36; i++) step({ ...over, p: lerp3(from.p, over.p, i / 36), q: qSlerp(from.q, over.q, i / 36) }, 1);
    step(over, 30);
    const held = w.hands.left.holds;
    step({ ...over, pinch: 0, curl: CURLS.open }, 40);
    return { took, held };
  };
  /** The whole take at the top card of the pile. Throws on the first tick a card of the pile is in his hand. */
  const takeAtTopOf = (pile: Pile) => {
    const of = cards().filter((t) => t.data.spot === pile);
    const ids = new Set(of.map((t) => t.id));
    const top = [...of].filter((t) => t.where === "table" && t.heldBy === null && !t.data.path).sort((x, y) => y.p[1]! - x.p[1]!)[0];
    expect(top, `a card of the ${pile} lies on the table`).toBeDefined();
    expect({ owner: top!.owner ?? null, seat: top!.data.seat, faceUp: top!.data.faceUp === true }).toEqual({ owner: null, seat: "", faceUp: false });
    const began = w.tick;
    const money = () => ({ his: w.game.view?.seats.You.dollars ?? null, all: w.game.view?.totalDollars ?? null });
    const moneyBefore = money();
    const lay = new Map(of.map((t) => [t.id, [t.p[0]!, t.p[1]!, t.p[2]!] as [number, number, number]]));
    let movedMm = 0;
    const reactions = cardReactions(w);
    takeAt(top!, () => {
      reactions.read();
      const had = cards().find((t) => ids.has(t.id) && (t.heldBy === "left" || t.heldBy === "right" || t.where === "hand"));
      const holds = w.hands.left.holds ?? w.hands.right.holds;
      if (had || (holds !== null && ids.has(holds))) throw Error(`his hand has ${had ? name(had) : holds} of the ${pile} at tick ${w.tick}, ${w.tick - began} ticks into the take (stage ${String(w.game.view?.stage)}, pending ${String(w.game.pending?.what)} of ${String(w.game.pending?.actor)})`);
      // no way through the pile to another thing
      if (holds !== null) throw Error(`his hand holds ${holds}, no card of the ${pile}, at tick ${w.tick}, ${w.tick - began} ticks into the take at the ${pile}: the refused take went through the pile to another thing`);
      for (const t of of) if (t.data.spot === pile && t.where === "table" && t.heldBy === null && !t.data.path) movedMm = Math.max(movedMm, dist(t.p, lay.get(t.id)!) * 1000);
    });
    expect(money(), "his dollars and the table's total after the take").toEqual(moneyBefore);
    expect(cards().filter((t) => t.data.spot === "loose").map(name), "no card left loose").toEqual([]);
    expect(movedMm, `a card still lying in the ${pile} moved under the refused take, mm`).toBe(0);
    reactions.quiet();
    const told = reactions.grabs.map(h => `${h.id} of ${h.on} at tick ${h.tick}`);
    return { top: name(top!), began, stage: String(w.game.view?.stage), count: of.length, movedMm, money: moneyBefore, told };
  };
  const lyingOfAMan = (up: boolean) => () => cards().some((t) => typeof t.data.seat === "string" && t.data.seat !== "" && t.data.seat !== "You" && t.where === "table" && t.heldBy === null && !t.data.path && (t.data.faceUp === true) === up);
  return { w, cards, name, playTo, rest, takeAt, takeShape, takeAtTopOf, lyingOfAMan, end: () => { off(); man.dispose(); } };
};

describe("the deck and the discards under the player's hand while a hand is played", () => {
  it("the deal: with a man's dealt card lying, a take at the deck's top card takes no card", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    expect(n.playTo(n.lyingOfAMan(false), 20_000), "a man's dealt card lies").toBe(true);
    expect(n.w.game.view!.handNumber).toBe(1);
    const t = n.takeAtTopOf("deck");
    console.log(`MEASURED deal: take at ${t.top}, top of ${t.count} deck cards, from tick ${t.began}: no card of the deck in his hand, nothing in either hand on any tick; a card still in the pile moved at most ${t.movedMm.toFixed(1)} mm; his dollars ${String(t.money.his)} of ${String(t.money.all)} before and after; closings told: ${t.told.join("; ") || "none"}`);
  }, 120_000);

  it("the draw: a take at the deck's top card takes no card", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    expect(n.playTo(() => n.w.game.view?.stage === "draw", 20_000), "the draw").toBe(true);
    const t = n.takeAtTopOf("deck");
    console.log(`MEASURED draw: take at ${t.top}, top of ${t.count} deck cards, from tick ${t.began}: no card of the deck in his hand, nothing in either hand on any tick; a card still in the pile moved at most ${t.movedMm.toFixed(1)} mm; his dollars ${String(t.money.his)} of ${String(t.money.all)} before and after; closings told: ${t.told.join("; ") || "none"}`);
  }, 120_000);

  it("the showdown: with a man's shown card lying, a take at the discards' top card takes no card", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    expect(n.playTo(n.lyingOfAMan(true), 20_000), "a man's shown card lies").toBe(true);
    expect(n.w.game.view!.stage).toBe("showdown");
    const t = n.takeAtTopOf("discards");
    console.log(`MEASURED showdown: take at ${t.top}, top of ${t.count} discards, from tick ${t.began}: no discard in his hand, nothing in either hand on any tick; a card still in the pile moved at most ${t.movedMm.toFixed(1)} mm; his dollars ${String(t.money.his)} of ${String(t.money.all)} before and after; closings told: ${t.told.join("; ") || "none"}`);
  }, 120_000);

  it("between hands: a take at the top card of the deck Sal has gathered takes no card", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    expect(n.playTo(() => n.w.game.happenings.some((e) => e.kind === "keys_offered"), 40_000), "hand 1 over, the keys offered").toBe(true);
    expect(n.cards().filter((c) => c.data.spot === "deck").length, "all 52 gathered").toBe(52);
    const t = n.takeAtTopOf("deck");
    console.log(`MEASURED gathered deck: take at ${t.top}, top of ${t.count} deck cards, from tick ${t.began}: no card of the deck in his hand, nothing in either hand on any tick; a card still in the pile moved at most ${t.movedMm.toFixed(1)} mm; his dollars ${String(t.money.his)} of ${String(t.money.all)} before and after; closings told: ${t.told.join("; ") || "none"}`);
  }, 120_000);

  it("the positive control: his own card, let fall from his hand at his draw, is back in his row, and his row is his to take up again", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    const { w } = n;
    // The game's own play of his hands has one of his cards pinched out of his fan (his discard on its way).
    expect(n.playTo(() => typeof w.hands.left.holds === "string" && w.hands.left.holds.startsWith("card."), 20_000), "one of his cards in his left hand").toBe(true);
    const card = n.cards().find((c) => c.id === w.hands.left.holds)!;
    expect(card.data.seat, "his own card").toBe("You");
    const balance = () => [w.game.view!.seats.You.dollars, w.game.view!.totalDollars];
    const beforeDrop = balance();
    const reactions = cardReactions(w);
    n.rest(60, reactions.read);
    const fell = { where: card.where, heldBy: card.heldBy, seat: card.data.seat, spot: String(card.data.spot), stage: String(w.game.view?.stage) };
    console.log(`MEASURED control: ${n.name(card)} fell at tick ${w.tick}: ${JSON.stringify(fell)} at ${card.p.map((v) => v.toFixed(3)).join(", ")}`);
    expect(fell).toMatchObject({ where: "table", heldBy: null, seat: "You", spot: "row" });
    const row = tablePort.shape(w, FAN_ID);
    expect(row, "the port gives the hand his row's shape").not.toBeNull();
    let inHand = 0;
    const again = n.takeShape(row!, () => {
      reactions.read();
      if (card.where === "hand" && card.heldBy === "left") inHand++;
    });
    console.log(`MEASURED control: the take at his row had ${String(again.took)} / ${String(again.held)}; ${n.name(card)} in his left hand on ${inHand} ticks`);
    expect(again, "his row taken up again").toEqual({ took: FAN_ID, held: FAN_ID });
    expect(inHand, "ticks the fallen card was in his hand again").toBeGreaterThan(0);
    expect(balance(), "recovering his own card is free").toEqual(beforeDrop);
    reactions.quiet();
  }, 120_000);
});

describe("a man's dealt card under the player's hand, away from the deck", () => {
  it("a close on Donnie's own card leaves it with him and draws one warning", async ({ onTestFinished }) => {
    const n = await night();
    onTestFinished(n.end);
    const { w } = n;
    expect(n.playTo(n.lyingOfAMan(false), 20_000), "a man's dealt card lies").toBe(true);
    const lies = (c: Thing) => c.where === "table" && c.heldBy === null && !c.data.path;
    const card = n.cards().find(c => c.data.seat === "Donnie" && lies(c) && !c.data.faceUp);
    if (!card) throw new Error("Donnie has no face-down card to reach for");
    const balance = () => [w.game.view!.seats.You.dollars, w.game.view!.totalDollars];
    const before = balance();
    const reactions = cardReactions(w);
    let held: string | null = null;
    const reach: { cardMm: number; deckMm: number }[] = [];
    const take = n.takeAt(card, () => {
      held ??= w.hands.left.holds ?? w.hands.right.holds;
      reactions.read();
      if (reactions.grabs.at(-1)?.tick === w.tick) {
        const at = gripPointOf(w.hands.left.wrist);
        const deck = n.cards().filter(c => c.data.spot === "deck" && lies(c));
        expect(deck.length, "the deck is still on the table").toBeGreaterThan(0);
        reach.push({ cardMm: 1000 * reachOf(card, at), deckMm: 1000 * Math.min(...deck.map(c => reachOf(c, at))) });
      }
    });
    expect(take).toEqual({ took: null, held: null });
    expect(held, "neither hand took anything, even in transit").toBeNull();
    expect(card).toMatchObject({ owner: "Donnie", heldBy: null, data: { seat: "Donnie" } });
    expect(card.data.faceUp).not.toBe(true);
    expect(balance()).toEqual(before);
    expect(reactions.grabs).toEqual([{ id: card.id, on: "Donnie", tick: expect.any(Number) }]);
    expect(reach).toHaveLength(1);
    expect(reach[0]!.cardMm).toBeLessThan(reach[0]!.deckMm);
    const close = reactions.grabs[0]!.tick;
    expect(reactions.actions).toEqual([{ name: "hands.grab.cards.donnie", man: "Donnie", tick: expect.any(Number) }]);
    expect(reactions.actions[0]!.tick).toBeGreaterThan(close);
    expect(reactions.actions[0]!.tick).toBeLessThanOrEqual(close + 2);
    const replies = reactions.warnings;
    expect(replies).toEqual([{
      speaker: "Donnie", id: "B8.06", words: "No peeking! That's my move.", tick: expect.any(Number),
    }]);
    expect(replies[0]!.tick).toBeGreaterThanOrEqual(reactions.actions[0]!.tick);
    console.log("MEASURED dealt card:", card.id, { close, ...reach[0], replies, held, balance: balance() });
  }, 120_000);
});
