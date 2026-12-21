import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { qLying } from "../../src/scenes/table/kinds";
import { cardsOf, cardOfThing, FAN_ID, carry, heldPoseOf, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

import { bodied } from "../../src/hands/reach";
import { CURLS } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";

// B16309's table fixture with explicit named desktop holds and peer history.
// Only mouse.test.ts actually runs the mouse source.
const path = (variant: string, changeAt = 300, side: "left" | "right" = "right", slots = [2], fan = [1, 3, 4]) => {
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const ten = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const peer = side === "left" ? "right" : "left";
  const step = (tick: number) => {
    w.tick = tick;
    const input = stillInputs(tick, config);
    if (tick >= 300) {
      input.desktopFovYDegrees = config.formats.seatFovDegrees;
      input.desktopFovXDegrees = 101;
      const fanHand = input.hands[side], free = input.hands[peer], other = hands.more[peer];
      fanHand.holds = FAN_ID;
      fanHand.pinch = 1;
      fanHand.curl = [...CURLS.pinchRest];
      free.holds = null;
      free.curl = [...CURLS.rest];
      const mutate = tick === changeAt ? variant : "";
      switch (mutate) {
        case "missing Y": delete input.desktopFovYDegrees; break;
        case "wrong Y": input.desktopFovYDegrees++; break;
        case "invalid X": input.desktopFovXDegrees = NaN; break;
        case "edge X": input.desktopFovXDegrees = 180; break;
        case "changed X": input.desktopFovXDegrees = 105; break;
        case "lost X": delete input.desktopFovXDegrees; break;
        case "XR": input.headsetField = { fovXDegrees: 101, fovYDegrees: 70, minDepthM: .01 }; break;
        case "stereo break": input.stereoView = null; break;
        case "bodied": bodied(fanHand); break;
        case "bodied peer": bodied(free); break;
        case "transition": hands.more.bodyWithHead = true; break;
        case "release": Object.assign(fanHand, { releasing: true }); break;
        case "peer release": Object.assign(free, { releasing: true }); break;
        case "fan unnamed": delete fanHand.holds; break;
        case "peer unnamed": delete free.holds; break;
        case "mode switch": delete fanHand.holds; delete free.holds; delete input.desktopFovYDegrees; break;
        case "wrong name": fanHand.holds = ten.id; break;
        case "peer named": free.holds = ten.id; break;
        case "empty": fanHand.holds = null; break;
        case "open": fanHand.pinch = 0; break;
        case "wrong curl": fanHand.curl[0] = .31; break;
        case "fist": free.curl = [...CURLS.fist]; break;
        case "missing id": other.lastHeld = null; break;
        case "wrong id": other.lastHeld = five[0].id; break;
        case "wrong order": other.grabbedAt = hands.more[side].grabbedAt; break;
        case "old fan": hands.more[side].grabbedAt = r.stacksSince; break;
        case "late": other.letGoAt = r.cardsSince + 1; break;
        case "stale release": other.letGoAt = other.grabbedAt; break;
        case "changed release": other.letGoAt++; break;
        case "changed acquisition": other.grabbedAt++; break;
        case "changed fan": hands.more[side].grabbedAt++; break;
        case "lost": free.tracked = false; break;
        case "fan lost": fanHand.tracked = false; break;
        case "pickup": free.pendingPickup = ten.id; break;
        case "recovery": other.recoveryStep = true; break;
        case "gap": input.xrViewerGap = true; break;
        case "blocked": input.xrWatchBlocked = true; break;
        case "handover": input.xrHandoverAt = tick; break;
        case "injected": input.presses.push('move:{"do":"cards_past_line","cards":[2]}'); break;
      }
      fanHand.joints = jointsOf(side, fanHand.wrist, fanHand.pinch, fanHand.curl);
      free.joints = jointsOf(peer, free.wrist, free.pinch, free.curl);
      switch (mutate) {
        case "missing joints": fanHand.joints = null; break;
        case "short joints": free.joints.pop(); break;
        case "sparse": delete fanHand.joints[9]; break;
        case "nonfinite": free.joints[10] = NaN; break;
        case "joint drift": fanHand.joints[12] += .001; break;
        case "wrist drift": free.wrist.p[1] += .01; break;
        case "sparse curl": delete (free.curl as number[])[3]; break;
        case "bad curl": free.curl[0] = NaN; break;
      }
    }
    table.step(w, input, tick, ctx);
  };
  const start = game.view!;
  game.view = { ...start, turn: "You", handNumber: 1, stage: "after_draw", round: "after_draw",
    seats: { ...start.seats, You: { ...start.seats.You, inHand: true, folded: false } },
    player: { ...start.player, stacksPastTheLine: 1 } };
  game.stepNumber = 22;
  r.toldStacks = 1;
  r.seenStacks = ten.id;
  r.stacksSince = 5;
  hands.moves = [{ do: "push_stacks", stacks: 1 }];
  game.happenings = [
    { tick: 200, hand: 1, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "too few" },
  ];
  step(201);
  expect(ten.data.path).not.toBe(true);
  const five = cardsOf(things).filter(t => t.data.spot === "deck").slice(0, 5);
  const dealt = five.map(cardOfThing);
  five.forEach((t, i) => {
    t.owner = "You";
    const offered = slots.includes(i);
    Object.assign(t.data, { seat: "You", spot: fan.includes(i) ? "fan" : "loose", faceUp: false, path: false, slot: i });
    t.p = [(i - 2) * .08, config.seat.tableHeightM + .00015, offered ? -.08 : .38];
    t.where = "table";
    t.asleep = true;
    t.q = qLying(0, false);
  });
  const palm = { p: [side === "right" ? .18 : -.18, 1.05, .56] as [number, number, number], q: qLying(0, true) };
  hands[side].holds = FAN_ID;
  hands[side].grip = "pinch";
  hands.more[side].thing = palm;
  hands.more[side].thingInHand = { p: [0, 0, 0], q: qLying(0, true) };
  hands[side].wrist = palm;
  things.handWas[side].holds = FAN_ID;
  things.handWas[side].byGrip = true;
  carry(things, FAN_ID, side, heldPoseOf(things, FAN_ID, palm));
  const ids = slots.map(i => five[i].id);
  hands.more[side].grabbedAt = 208;
  Object.assign(hands.more[peer], { grabbedAt: 212, letGoAt: 217, lastHeld: ids[0] });
  game.view = { ...game.view, seats: { ...game.view.seats, You: { ...game.view.seats.You, cards: dealt } } };
  game.pending = { actor: "You", what: "turn" };
  game.happenings = [];
  hands.moves = [];
  r.cardsSince = 300 - Math.round(config.game.commitSeconds * ctx.clock.tickHz);
  r.seenCards = ids.slice().sort().join(",");
  hands.reading = [{ sinceTick: r.cardsSince, commitTick: 300, input: { do: "cards_past_line", cards: slots.slice() } }];
  step(300);
  expect(ten.data.path).not.toBe(true);
  const before = game.view;
  game.view = { ...before, turn: "Sal", turnStartedTick: 300, seats: { ...before.seats,
    Sal: { ...before.seats.Sal, inHand: true, folded: false },
    You: { ...before.seats.You, folded: true, inHand: false } },
    player: { ...before.player, stacksPastTheLine: 0 } };
  game.stepNumber = 23;
  game.pending = { actor: "Sal", what: "turn" };
  game.happenings = [{ tick: 300, hand: 1, kind: "move", seat: "You", round: "after_draw",
    move: "fold", stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null,
    foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null },
    { tick: 300, hand: 1, kind: "turn_started", seat: "Sal", round: "after_draw", toCallStacks: 0,
      toCallDollars: 0, mayCheck: true, mayBet: true, mayRaise: false, raisesLeft: 1, playersFirstTurnFacingABet: false }];
  hands.reading = [];
  hands.moves = [{ do: "cards_past_line", cards: slots }];
  r.toldCards = ids;
  step(301);
  if (variant === "matched") {
    expect(ten.data.pathT0).toBe(301);
    expect(five.filter((_, i) => !fan.includes(i)).every(t => t.data.spot === "discards")).toBe(true);
    expect(hands[side].holds).toBe(FAN_ID);
    expect(fan.every(i => five[i].data.spot === "fan" && five[i].heldBy === side)).toBe(true);
  }
  return ten.data.path;
};


for (const side of ["left", "right"] as const) {
  it("matched " + side, () => expect(path("matched", 300, side)).toBe(true));
  it("no rear " + side, () => expect(path("shape", 300, side, [0,2])).not.toBe(true));
  it("two parked " + side, () => expect(path("shape", 300, side, [2], [1,3])).not.toBe(true));
  for (const tick of [300, 301]) {
    it.each([
      "missing Y", "wrong Y", "invalid X", "edge X", "changed X", "lost X", "XR", "stereo break", "bodied", "bodied peer", "transition",
      "release", "peer release", "fan unnamed", "peer unnamed", "mode switch", "wrong name", "peer named", "empty",
      "open", "wrong curl", "fist", "missing id", "wrong id", "wrong order", "old fan", "late", "stale release",
      "lost", "fan lost", "pickup", "recovery", "gap", "blocked", "handover", "injected", "missing joints",
      "short joints", "sparse", "nonfinite", "joint drift", "wrist drift", "sparse curl", "bad curl",
    ])(side + " rejects at " + tick + ": %s", variant => expect(path(variant, tick, side)).not.toBe(true));
  }
  it.each(["changed release","changed acquisition","changed fan"])(side + " binds history: %s",
    variant => expect(path(variant, 301, side)).not.toBe(true));
}
