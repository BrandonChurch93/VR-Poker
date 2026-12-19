// The staked keys and the player's own hand (the lead's B12189, Dec 18, 2026). The whole engine, the player by his
// hands: an emulated controller (tools/emulator/controllers-map; an emulator is not a headset) on a headset source,
// Sal's hand steps from the built man as tests/scene.sal.keys-take.test.ts registers them. The decks are the keys
// rows' own (tests/helpers/keys-decks.ts). Everything is asserted by ticks and by the game's events, nothing by the clock.
//
//   what he may do      the keys, offered, carried past the line and let go: `keys_staked`;
//                       the keys, won and landed at home: taken up and laid down again, no stake, the next ante paid;
//                       the keys, won and his again, pinched out of the air on their way home (the lead's ruling,
//                       Dec 18, 2026, 9:25 PM MT: "a fresh pinch on your own keys once you have won them is legal.
//                       No re-stake, stuck hold or forced end").
//   what he may not     the staked keys taken out of the pot (during the hand, at a tie, after the loss);
//                       the keys taken off their way to Sal after a loss;
//                       the lost keys taken back from Sal's side.
//   what is true after  a tie: no win, no loss, the ring where it was staked; a win: `keys_won`, hand 3, his ante;
//                       a loss: `keys_lost`, the ring Sal's on Sal's side, `night_ended` by `lost_keys_hand`.
import { describe, expect, it } from "vitest";
import { createEngine } from "../src/core/engine";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type InputSource, type Thing, type World } from "../src/core/world";
import type { Card } from "../src/game/events";
import { playerHands } from "../src/hands";
import { lerp3, qSlerp } from "../src/hands/math";
import { autoplayHands } from "../src/hands/player-script";
import { carryPose, CURLS, graspPose, type HandPose } from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { tablePort } from "../src/hands/table-port";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { isPastLineOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";
import { LOSE_H1, TIE_KEYS, WIN_KEYS, shortBrokeConfig } from "./helpers/keys-decks";

type Happening = { kind: string; seat?: string; reason?: string; hand?: number; tried?: string };

const night = async (second: (deal: number) => Card[]) => {
  await readTheList();
  const cfg = shortBrokeConfig();
  const man = await joinFromDisk("rough");
  seatSal(man, cfg);
  const off = registerSalHandSteps(man, cfg);
  const set = makeSystems({ config: cfg, playerByHands: true, stackedDeck: (hand, deal) => (hand === 1 ? LOSE_H1 : hand === 2 ? second(deal) : null) });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  const ring = w.things.list.find((t) => t.kind === "keys")! as Thing;
  const home: readonly [number, number, number] = [ring.p[0]!, ring.p[1]!, ring.p[2]!];
  // As src/capture/worldtake.ts wires a night played by hands: the made-up player's hands while autoplay is on,
  // the given source (here the emulated controller) while it is off.
  let other: InputSource = scriptedSource([], cfg);
  engine.setSource(autoplayHands(playerHands(cfg, tablePort, engine.ctx.random, {}), { name: "scripted", at: (tick, world) => other.at(tick, world) }));
  let left: HeadsetHand = noHeadsetHand();
  const first = stillInputs(0, cfg);
  const seen: { tick: number; e: Happening }[] = [];
  const tick1 = () => {
    engine.step(1);
    for (const e of w.game.happenings as unknown as Happening[]) seen.push({ tick: w.tick, e });
  };
  const kinds = (...names: string[]) => seen.filter((s) => names.includes(s.e.kind));
  const step = (h: HandPose | null, ticks: number, each?: () => void) => {
    left = h ? { ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null } : noHeadsetHand();
    for (let i = 0; i < ticks && !w.game.over; i++) { tick1(); each?.(); }
  };
  /** The game's own play of his hands, to the first tick that has the happening (or the cap). */
  const playTo = (kind: string, cap: number): boolean => {
    w.hands.autoplay = true;
    left = noHeadsetHand();
    let found = false;
    for (let i = 0; i < cap && !w.game.over && !found; i++) { tick1(); found = w.game.happenings.some((e) => e.kind === kind); }
    w.hands.autoplay = false;
    return found;
  };
  /** The table has the ring on a path (src/scenes/table/cards.ts, startPath): to its home after a win, to Sal after a loss. */
  const onItsWay = (): boolean => Boolean(ring.data.path);
  let shape0: ThingShape | null = null;
  /** The ring's shape for a hand: the port's, or (where the port gives none) the last it gave, set where the ring is. */
  const shapeHere = (): ThingShape => tablePort.shape(w, ring.id) ?? { ...shape0!, p: [ring.p[0]!, ring.p[1]!, ring.p[2]!], q: [...ring.q] as ThingShape["q"] };
  /** A whole take by the hand where the ring lies: open at it, shut, lifted 0.12 m (or carried to `to`), held, opened. */
  const take = (hold: number, each?: () => void, to?: [number, number, number]) => {
    const shape = shapeHere();
    const from = graspPose("left", cfg, shape), over = carryPose("left", cfg, shape, to ?? [ring.p[0]!, ring.p[1]! + 0.12, ring.p[2]!]);
    step(from, 16, each);
    step({ ...from, pinch: over.pinch, curl: over.curl }, 18, each);
    const took = w.hands.left.holds;
    for (let i = 1; i <= 36; i++) step({ ...over, p: lerp3(from.p, over.p, i / 36), q: qSlerp(from.q, over.q, i / 36) }, 1, each);
    step(over, hold, each);
    const held = w.hands.left.holds;
    step({ ...over, pinch: 0, curl: CURLS.open }, 40, each);
    return { took, held };
  };
  /** The hand goes with the ring where it is, open while it lies and shut from the 4th tick of its way, to 10 ticks after. */
  const follow = (capWait: number, each: () => void) => {
    const shut = carryPose("left", cfg, shapeHere(), [ring.p[0]!, ring.p[1]!, ring.p[2]!]);
    let waited = 0, onWay = 0, after = 0;
    for (; waited < capWait && !onItsWay() && !w.game.over; waited++) step(graspPose("left", cfg, shapeHere()), 1, each);
    const began = onItsWay() ? w.tick : -1;
    while ((onItsWay() || after < 10) && onWay < 240 && !w.game.over) {
      if (!onItsWay()) after++;
      const g = graspPose("left", cfg, shapeHere());
      step(onWay < 3 ? g : { ...g, pinch: shut.pinch, curl: shut.curl }, 1, each);
      onWay++;
    }
    step({ ...graspPose("left", cfg, shapeHere()), pinch: 0, curl: CURLS.open }, 30, each);
    return { waited, began, onWay };
  };
  const notInHand = (when: string) => () => {
    if (ring.heldBy !== null || w.hands.left.holds === ring.id || w.hands.right.holds === ring.id) throw Error(`${when}: the ring is in a hand at tick ${w.tick} (heldBy ${ring.heldBy}, left holds ${w.hands.left.holds})`);
  };
  /** Staked and lying: in no hand, and within 1 mm of where it lay (a hand that had it would lift it 120 mm). */
  const lyingStaked = (when: string, at: readonly number[]) => () => {
    notInHand(when)();
    if (ring.data.spot !== "pot" || Math.hypot(ring.p[0]! - at[0]!, ring.p[1]! - at[1]!, ring.p[2]! - at[2]!) > 0.001) throw Error(`${when}: the staked ring left its place at tick ${w.tick}: spot ${String(ring.data.spot)}, at ${ring.p.join(", ")} from ${at.join(", ")}`);
  };

  // To Sal's offer by the game's own play, then the stake by the hand: taken where it lies, carried past the line, let go.
  expect(playTo("keys_offered", 40_000), "the keys were offered").toBe(true);
  // The page's own line at a session's start (src/capture/api.ts): a headset source on the engine's last inputs.
  other = headsetSource(() => ({ head: first.head, left, right: noHeadsetHand() }), engine.lastInputs ?? stillInputs(w.tick, cfg));
  step(null, 30);
  shape0 = tablePort.shape(w, ring.id);
  expect(shape0, "at the offer the port gives the hand the ring's shape").not.toBeNull();
  const staking = take(32, undefined, [0, 0.854, 0.04]);
  expect(staking.took, "the hand took the offered keys").toBe(ring.id);
  for (let i = 0; i < 400 && kinds("keys_staked").length === 0; i++) step(null, 1);
  expect(kinds("keys_staked").length, "keys_staked, once").toBe(1);
  step(null, 20);
  const total = w.game.view!.totalDollars;
  return { cfg, w, ring, home, seen, kinds, onItsWay, shapeHere, step, playTo, take, follow, notInHand, lyingStaked, total, end: () => { off(); man.dispose(); } };
};

describe("the staked keys and the player's own hand: what he may do, what he may not, and what is true after", () => {
  it("a tie, then a win: the staked ring stays out of his hand in the pot and at the tie; won, it is his: at rest on his side it is taken up and laid down with no second stake; hand 3 and his ante follow", async ({ onTestFinished }) => {
    const n = await night((deal) => (deal === 1 ? TIE_KEYS : WIN_KEYS));
    onTestFinished(n.end);
    const { w, ring, home, kinds, onItsWay } = n;
    const staked = [...ring.p];
    expect({ spot: ring.data.spot, owner: ring.owner, hasKeys: w.game.view!.player!.hasKeys, keysHand: w.game.view!.keysHand, past: isPastLineOf("You", [ring.p[0]!, ring.p[2]!]) })
      .toEqual({ spot: "pot", owner: null, hasKeys: false, keysHand: true, past: true });
    // Staked: no shape for a hand, and a whole take at it takes nothing and moves nothing.
    expect(tablePort.shape(w, ring.id), "the port gives no shape of the staked ring").toBeNull();
    const inPot = n.take(30, n.lyingStaked("a take at the staked ring during the hand", staked));
    expect(inPot).toEqual({ took: null, held: null });

    // The tie: neither won nor lost, the ring where it was staked; a take at it takes nothing.
    expect(n.playTo("keys_hand_tied", 30_000), "keys_hand_tied").toBe(true);
    expect(kinds("keys_won", "keys_lost", "night_ended").map((s) => s.e.kind)).toEqual([]);
    n.lyingStaked("at the tie", staked)();
    expect(ring.owner).toBeNull();
    expect(tablePort.shape(w, ring.id), "the port gives no shape of the staked ring at the tie").toBeNull();
    const atTie = n.take(30, n.lyingStaked("a take at the staked ring at the tie", staked));
    expect(atTie).toEqual({ took: null, held: null });

    // The win of the hand dealt again: the ring is his and goes home by itself. His hand goes with it, shut from the
    // 4th tick of the way; whether it has the ring on the way is his right by the ruling and is printed, not pinned.
    expect(n.playTo("keys_won", 30_000), "keys_won").toBe(true);
    expect(kinds("keys_hand_tied").length, "one tie").toBe(1);
    expect(kinds("keys_lost", "night_ended").map((s) => s.e.kind)).toEqual([]);
    expect({ owner: ring.owner, spot: ring.data.spot ?? null, onItsWay: onItsWay(), hasKeys: w.game.view!.player!.hasKeys }).toEqual({ owner: "You", spot: null, onItsWay: true, hasKeys: true });
    let hadOnWay = 0;
    const way = n.follow(5, () => { if (ring.heldBy !== null) hadOnWay++; });
    expect(way.began, "the ring was on its way when the hand came").toBeGreaterThan(0);
    expect(onItsWay(), "landed: on no way").toBe(false);
    expect({ where: ring.where, owner: ring.owner, heldBy: ring.heldBy, holds: w.hands.left.holds, past: isPastLineOf("You", [ring.p[0]!, ring.p[2]!]) }).toEqual({ where: "table", owner: "You", heldBy: null, holds: null, past: false });
    // Where it came to rest with the hand beside it is printed, not pinned (MEASURED 21.8 mm from its home in this row's first run).
    const offHomeMm = Math.hypot(ring.p[0]! - home[0], ring.p[2]! - home[2]) * 1000;

    // Landed, it is his: taken up and laid down on his side, which stakes nothing.
    n.step(null, 150);
    const again = n.take(30);
    expect(again, "the won keys taken up again").toEqual({ took: ring.id, held: ring.id });
    n.step(null, 60);
    expect({ where: ring.where, owner: ring.owner, heldBy: ring.heldBy, spot: ring.data.spot ?? null, past: isPastLineOf("You", [ring.p[0]!, ring.p[2]!]) }).toEqual({ where: "table", owner: "You", heldBy: null, spot: null, past: false });
    expect(kinds("keys_staked").length, "staked once in the night").toBe(1);

    // The night goes on: hand 3, and his ante paid from what he won.
    const wonAt = kinds("keys_won")[0]!.tick;
    const hisAnte = () => kinds("ante_paid").find((s) => s.e.seat === "You" && s.tick > wonAt);
    for (let i = 0; i < 8 && !hisAnte() && !w.game.over; i++) n.playTo("ante_paid", 6_000);
    const ante = hisAnte();
    expect(ante, "his own ante of the hand after the win").toBeDefined();
    expect(kinds("hand_started").some((s) => s.e.hand === 3 && s.tick < ante!.tick), "hand 3 began before it").toBe(true);
    expect({ over: w.game.over, ended: kinds("night_ended").length, keysHand: w.game.view!.keysHand, hasKeys: w.game.view!.player!.hasKeys, total: w.game.view!.totalDollars }).toEqual({ over: false, ended: 0, keysHand: false, hasKeys: true, total: n.total });
    console.log(`MEASURED tie then win: staked t${kinds("keys_staked")[0]!.tick}, tied t${kinds("keys_hand_tied")[0]!.tick}, won t${kinds("keys_won")[0]!.tick}, on its way from t${way.began} for ${way.onWay} ticks with the hand (in it on ${hadOnWay}), at rest ${offHomeMm.toFixed(1)} mm from its home, his ante t${ante!.tick}; $${w.game.view!.seats.You.dollars} of ${n.total}`);
  }, 180_000);

  it("a loss: the lost ring stays out of his hand in the pot, on its way to Sal and on Sal's side; the night ends by lost_keys_hand", async ({ onTestFinished }) => {
    const n = await night(() => LOSE_H1);
    onTestFinished(n.end);
    const { w, ring, kinds, onItsWay } = n;
    const staked = [...ring.p];
    expect(n.playTo("keys_lost", 30_000), "keys_lost").toBe(true);
    expect(kinds("keys_won", "keys_hand_tied", "night_ended").map((s) => s.e.kind)).toEqual([]);
    expect({ owner: ring.owner, spot: ring.data.spot, hasKeys: w.game.view!.player!.hasKeys }).toEqual({ owner: "Sal", spot: "pot", hasKeys: false });
    expect(tablePort.shape(w, ring.id), "the port gives no shape of the lost ring").toBeNull();
    // His hand at the ring from the loss on: open while it lies, shut once Sal has it on its way. Never in his hand.
    const way = n.follow(300, n.notInHand("after the loss"));
    expect(way.began, "Sal's take put the ring on its way").toBeGreaterThan(0);
    expect(onItsWay(), "landed: on no way").toBe(false);
    expect({ where: ring.where, owner: ring.owner, heldBy: ring.heldBy, spot: ring.data.spot ?? null }).toEqual({ where: "table", owner: "Sal", heldBy: null, spot: null });
    expect(ring.p[2]!, "on Sal's side of the pot").toBeLessThan(staked[2]! - 0.3);
    // And a whole take at it where Sal has it.
    const lies = [...ring.p];
    const back = n.take(30, () => { n.notInHand("a take at the lost ring on Sal's side")(); if (ring.p.some((v, j) => v !== lies[j])) throw Error("the lost ring moved at tick " + w.tick); });
    expect([back.took, back.held], "the hand has not the ring (what else lay there is not this row's)").not.toContain(ring.id);
    // The night's end.
    for (let i = 0; i < 2_000 && !w.game.over; i++) n.step(null, 1);
    const ended = kinds("night_ended");
    expect(ended.map((s) => s.e.reason)).toEqual(["lost_keys_hand"]);
    expect({ over: w.game.over, owner: ring.owner, won: kinds("keys_won").length, lost: kinds("keys_lost").length, dollars: w.game.view!.seats.You.dollars, total: w.game.view!.totalDollars }).toEqual({ over: true, owner: "Sal", won: 0, lost: 1, dollars: 0, total: n.total });
    console.log(`MEASURED loss: staked t${kinds("keys_staked")[0]!.tick}, lost t${kinds("keys_lost")[0]!.tick}, on its way from t${way.began}, night ended t${ended[0]!.tick}; the take on Sal's side had ${String(back.took)} / ${String(back.held)}`);
  }, 180_000);

  it("a win, and a fresh pinch on his own won keys on their way home, which is legal: they come into his hand and leave it when it opens (no stuck hold), nothing is staked again (no re-stake), the night goes on (no forced end): hand 3 and his ante", async ({ onTestFinished }) => {
    const n = await night(() => WIN_KEYS);
    onTestFinished(n.end);
    const { w, ring, home, kinds, onItsWay } = n;
    expect(n.playTo("keys_won", 30_000), "keys_won").toBe(true);
    expect({ owner: ring.owner, onItsWay: onItsWay(), hasKeys: w.game.view!.player!.hasKeys }).toEqual({ owner: "You", onItsWay: true, hasKeys: true });
    // The hand waits open and still at the middle of the way, shuts on its 12th tick there, holds, opens.
    const mid: [number, number, number] = [(ring.p[0]! + home[0]) / 2, ring.p[1]!, (ring.p[2]! + home[2]) / 2];
    const shape: ThingShape = { ...n.shapeHere(), p: mid };
    const open = graspPose("left", n.cfg, shape), shut = carryPose("left", n.cfg, shape, mid);
    let firstHeld = -1, heldTicks = 0, onWayHeld = 0;
    const count = () => { if (ring.heldBy !== null) { heldTicks++; if (firstHeld < 0) firstHeld = w.tick; if (onItsWay()) onWayHeld++; } };
    n.step(open, 12, count);
    n.step({ ...open, pinch: shut.pinch, curl: shut.curl }, 58, count);
    const inHand = { heldBy: ring.heldBy, holds: w.hands.left.holds };
    // No stuck hold: the opened hand has let them go within 10 ticks, and has nothing after.
    let openedFor = 0;
    for (; openedFor < 10 && ring.heldBy !== null; openedFor++) n.step({ ...open, pinch: 0, curl: CURLS.open }, 1, count);
    expect({ heldBy: ring.heldBy, holds: w.hands.left.holds }, "let go within 10 ticks of the hand's opening").toEqual({ heldBy: null, holds: null });
    n.step({ ...open, pinch: 0, curl: CURLS.open }, 60 - openedFor, () => { count(); n.notInHand("after his hand opened")(); });
    // Legal by the ruling: the pinch has his own won keys out of the air.
    expect(firstHeld, "the tick his hand first had the won keys").toBeGreaterThan(0);
    expect(inHand).toEqual({ heldBy: "left", holds: ring.id });
    // Let go, they are his, on his side, on no way; no re-stake, no loss, no end.
    expect({ where: ring.where, owner: ring.owner, heldBy: ring.heldBy, spot: ring.data.spot ?? null, onItsWay: onItsWay(), past: isPastLineOf("You", [ring.p[0]!, ring.p[2]!]) }).toEqual({ where: "table", owner: "You", heldBy: null, spot: null, onItsWay: false, past: false });
    expect(kinds("keys_staked").length, "staked once in the night").toBe(1);
    expect(kinds("keys_lost", "keys_hand_tied", "night_ended").map((s) => s.e.kind)).toEqual([]);
    const wonAt = kinds("keys_won")[0]!.tick;
    const hisAnte = () => kinds("ante_paid").find((s) => s.e.seat === "You" && s.tick > wonAt);
    for (let i = 0; i < 8 && !hisAnte() && !w.game.over; i++) n.playTo("ante_paid", 6_000);
    const ante = hisAnte();
    expect(ante, "his own ante of the hand after the win").toBeDefined();
    expect(kinds("hand_started").some((s) => s.e.hand === 3 && s.tick < ante!.tick), "hand 3 began before it").toBe(true);
    expect({ over: w.game.over, keysHand: w.game.view!.keysHand, hasKeys: w.game.view!.player!.hasKeys, total: w.game.view!.totalDollars }).toEqual({ over: false, keysHand: false, hasKeys: true, total: n.total });
    console.log(`MEASURED win, pinch on the way: won t${wonAt}, in his hand from t${firstHeld} for ${heldTicks} ticks (${onWayHeld} of them still on a way), let go ${openedFor} ticks after the hand opened, at rest ${(Math.hypot(ring.p[0]! - home[0], ring.p[2]! - home[2]) * 1000).toFixed(1)} mm from its home, his ante t${ante!.tick}`);
  }, 180_000);
});
