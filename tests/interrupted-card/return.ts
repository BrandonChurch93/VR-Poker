// The pose planner drives only gripSpace, trigger and squeeze. No card IDs,
// holds, destinations, named presses or poker commands reach the game.
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, noHeadsetHand } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type World } from "../../src/core/world";
import { add, dist, lerp3, qSlerp } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { graspPose } from "../../src/hands/poses";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, ROWS, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

export function interrupted(snapshot?: (label: string, w: World) => void) {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const planner = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  const mine = () => handOf(w.things, "You");
  const view = () => w.game.view!;
  const me = () => view().seats.You;
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const ticks: Record<string, number> = {};
  const mark = (label: string) => { ticks[label] = w.tick; snapshot?.(label, w); };
  const moves: [number, string][] = [], transfers: [number, string | null][] = [];
  const check = (ok: unknown, why: string) => {
    if (!ok) throw Error(JSON.stringify({ why, tick: w.tick, pending: w.game.pending, ticks, transfers, moves }));
  };
  let id = "", flick = -1, missing = false, closed = false, retreat = 1;
  const over = () => {
    const aim = graspPose("right", config, tablePort.shape(w, id)!);
    return { p: add(aim.p, [0, 0.014, 0]), q: aim.q };
  };
  const source = headsetSource((t, world) => {
    const a = planner.at(t, world);
    const h = a.hands.right;
    if (flick >= 0) {
      const i = flick++;
      const lift = Math.max(0, Math.min(1, i / 22, (78 - i) / 22));
      const out = Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24));
      h.wrist.p = add(h.wrist.p, [0, 0.115 * lift, -0.15 * out]);
    }
    if (!missing && retreat < 1) {
      const p = over();
      h.wrist = { p: lerp3(p.p, h.wrist.p, retreat), q: qSlerp(p.q, h.wrist.q, retreat) };
    }
    const right = emulatedController(h);
    if (retreat < 1) right.trigger = right.squeeze = closed ? 1 : 0;
    return { head: lean(a), left: { ...emulatedController(a.hands.left), joints: null },
      right: missing ? noHeadsetHand() : { ...right, joints: null } };
  }, stillInputs(0, config));
  n.setSource(source);
  let previous: string | null = null, swapped = 0, shown = 0, ended = 0, antes = 0;
  const losses: number[] = [], calls: number[] = [];
  const crossed: number[][] = [];
  let guard: (() => void) | undefined;
  const step = (count = 1) => {
    for (let j = 0; j < count; j++) {
      n.engine.step(1);
      const deck = cardsOf(w.things);
      check(deck.length === 52 && new Set(deck.map(c => c.id)).size === 52 &&
        new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size === 52, "deck");
      check(!w.hands.autoplay && !w.hands.presses.length && !n.engine.lastInputs!.presses.length, "unexpected input");
      check(w.hands.left.tracked && w.hands.right.tracked !== missing, "tracking");
      if (missing) {
        check(card.data.path && card.heldBy === null, "loss not during return");
        losses.push(w.tick);
      }
      if (previous !== w.hands.right.holds) transfers.push([w.tick, previous = w.hands.right.holds]);
      for (const m of w.hands.moves) if (m.do !== "thing") {
        moves.push([w.tick, m.do]);
        if (m.do === "cards_past_line") crossed.push([...m.cards]);
      }
      for (const e of w.game.happenings) {
        check(e.kind !== "move_refused" && e.kind !== "money_spent", e.kind);
        if (e.kind === "cards_swapped" && e.seat === "You") { check(e.count === 1, "swap size"); swapped++; }
        if (e.kind === "hand_shown" && e.seat === "You") shown++;
        if (e.kind === "move" && e.seat === "You" && e.round === "after_draw") {
          check(e.move === "call", "not a call");
          calls.push(e.dollars);
        }
        if (e.kind === "hand_ended") ended++;
        if (e.kind === "ante_paid" && e.seat === "You") antes++;
      }
      guard?.();
    }
  };
  const until = (why: string, done: () => boolean, limit = 5400) => {
    const end = w.tick + limit;
    while (!done() && w.tick < end) step();
    check(done(), why);
  };
  const play = (...steps: ScriptStep[]) => {
    planner.add(steps); step(); until(steps[0].do, () => planner.idle());
    check(!planner.skipped.length, "missed gesture");
  };
  const push = (stacks: number, fan = false) =>
    play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks }, fan)!);
  until("ante", () => prompt("ante"));
  push(config.game.anteStacks);
  until("turn", () => prompt("turn"));
  play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until("draw", () => prompt("draw"));
  mark("draw");
  const slot = 4, five = mine().map(c => c.id), card = mine()[slot];
  id = card.id;
  const facesMatch = () => mine().length === 5 && me().cards.length === 5 &&
    mine().every((c, i) => c.data.slot === i && c.data.rank === me().cards[i].rank && c.data.suit === me().cards[i].suit);
  const faces = JSON.stringify(me().cards), cash = me().dollars, pot = view().potDollars;
  const original = view().handNumber, start = moves.length;
  guard = () => {
    check(prompt("draw") && !swapped && moves.length === start && me().dollars === cash && view().potDollars === pot, "unrequested play");
    check(facesMatch() && JSON.stringify(me().cards) === faces && w.hands.left.holds === FAN_ID &&
      mine().every((c,i) => c.id === five[i] && c.owner === "You" && (i === slot || c.heldBy === "left")), "custody");
    if (ticks.flight && !ticks.opened) check(!card.heldBy && !w.hands.right.holds, "stale pickup");
    if (closed) check(moreOf(w).right.awaitingOpen && w.hands.right.holds === null &&
      n.engine.lastInputs!.hands.right.pinch === 1, "reconnected closed");
  };
  play({ do: "pull", hand: "right", card: slot });
  check(w.hands.right.holds === id && card.heldBy === "right", "pull fifth");
  flick = 0;
  planner.add([{ do: "toss", hand: "right", toward: [0.18, 0.02] }, { do: "rest", hand: "right" }]);
  until("physical flight", () => !!w.things.cardThrows?.some(x => x.id === id));
  mark("flight");
  check(card.where === "air" && !card.heldBy, "not thrown");
  until("return started", () => card.data.spot === "row" && !!card.data.path);
  mark("return");
  const away = dist(card.p, rowCardPose("You", slot, false).p);
  check(away > 0.1, "not a miss");
  missing = true;
  mark("beforeLoss");
  step(3);
  mark("lastLost");
  check(card.data.path, "return already over");
  missing = false; closed = true; retreat = 0;
  step();
  mark("closed");
  check(card.data.path && source.kinds().right === "controller", "reconnect outside return");
  until("home", () => card.asleep && !card.data.path, config.shop.returnSeconds * config.clock.tickHz);
  mark("home");
  const errorMm = dist(card.p, rowCardPose("You", slot, false).p) * 1000;
  check(errorMm <= config.hands.checks.returnToleranceMm &&
    ticks.home - ticks.flight <= config.shop.returnSeconds * config.clock.tickHz, "return deadline or placement");
  until("settled", () => planner.idle() && !moreOf(w).right.recovering);
  flick = -1;
  step(30);
  const aimMm = dist(w.hands.right.wrist.p, over().p) * 1000;
  const inputMm = dist(n.engine.lastInputs!.hands.right.wrist.p, over().p) * 1000;
  check(aimMm < 20 && inputMm < 0.01 && !w.hands.right.holds, "closed return missed pad " + aimMm);
  mark("hover");
  closed = false;
  step(12);
  check(!moreOf(w).right.awaitingOpen && !w.hands.right.holds, "release");
  for (let i = 1; i <= 24; i++) { retreat = i / 24; step(); }
  mark("opened");
  play({ do: "take", hand: "right", thing: id });
  check(w.hands.right.holds === id && card.heldBy === "right", "retake fifth");
  mark("retake");
  guard = undefined;
  play({ do: "put", hand: "right", at: [-0.07, 0.085] }, { do: "rest", hand: "right" });
  until("swap", () => swapped === 1 && view().stage === "after_draw" && mine().length === 5 && mine().every(c => !c.data.path));
  mark("traded");
  const after = mine().map(c => c.id);
  check(JSON.stringify(crossed) === "[[4]]" && card.data.spot === "discards" &&
    after.every((x,i) => i === slot ? !five.includes(x) : x === five[i]) && facesMatch() && me().dollars === cash, "wrong trade");
  until("bet", () => prompt("turn"));
  play({ do: "put", hand: "left", at: [...ROWS.You.at] }, { do: "rest", hand: "left" });
  until("lay", () => mine().every(c => !c.data.path && c.asleep));
  play({ do: "take", hand: "right", thing: FAN_ID }, { do: "look", hand: "right" });
  const due = view().toCallStacks;
  const price = view().toCallDollars;
  push(due, true);
  // The gesture ends before the table's count does. Do not pay twice.
  until("call accepted", () => calls.length === 1 && !prompt("turn"));
  check(calls[0] === price && me().dollars === cash - price, "call amount");
  mark("called");
  until("show", () => prompt("show"));
  play(...scriptFor(config, tablePort, w, { do: "show" }, true)!);
  until("next ante", () => prompt("ante") && ended === 1);
  mark("nextAnte");
  push(config.game.anteStacks);
  until("new deal", () => prompt("turn") && mine().length === 5 && mine().every(c => !c.data.path));
  mark("redealt");
  check(view().handNumber === original + 1 && facesMatch() && shown === 1 && antes === 2 && swapped === 1, "next hand");
  return { ticks, five, faces, cash, pot, away, errorMm, aimMm, inputMm, after, due, moves, transfers, crossed,
    losses, calls, shown, ended, antes, swapped, next: mine().map(c => c.id) };
}
