// The live session boundary, not a null XR frame: the next session already has
// closed hands. Only controller readings and 25-joint samples enter the night.
import { expect, it } from "vitest";
import { sessionInputs } from "../src/capture/headset";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetFrame } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Inputs } from "../src/core/world";
import { scriptFor } from "../src/hands/player-script";
import { jointsOf } from "../src/hands/skeleton";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

it("end on a split controller grip, return pinched, then deliberately swap one card by joints", async () => {
  await readTheList();
  const seed = 3199234265;
  const night = startNight({ preset: "night.later", seed, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, rest = stillInputs(0, config);
  let frame: HeadsetFrame | null = null, joints = false;
  const source = () => headsetSource(() => frame, engine.lastInputs ?? rest);
  let xr = source();
  const live = sessionInputs({ get name() { return xr.name; }, at: (t, world) => xr.at(t, world) }, () => frame);
  night.setSource(live);
  const cards = () => tablePort.playerCards(w).map(c => c.id).sort();
  const prompt = () => w.game.pending?.actor === "You" ? w.game.pending.what : null;
  const holds = () => [w.hands.left.holds, w.hands.right.holds];
  const moves: string[] = [], swaps: number[] = [], pulls: string[] = [];
  const tick = (pose: Inputs) => {
    const sample = (side: HandSide) => {
      const h = pose.hands[side];
      return joints ? { ...noHeadsetHand(), joints: jointsOf(side, h.wrist, h.pinch, h.curl) }
        : { ...emulatedController(h), joints: null };
    };
    frame = { head: pose.head, left: sample("left"), right: sample("right") };
    const before = w.hands.left.holds;
    engine.step(1);
    const left = w.hands.left.holds;
    if (left !== before && left?.startsWith("card.") && w.hands.right.holds === "fan.You") pulls.push(left);
    const v = w.game.view, deck = w.things.list.filter(t => t.kind === "card");
    if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52 || new Set(deck.map(c => c.data.index)).size !== 52) throw Error("deck " + w.tick);
    if (v && (v.totalDollars !== 800 || Object.values(v.seats).reduce((sum, s) => sum + s.dollars, v.potDollars) !== 800)) throw Error("cash " + w.tick);
    if (w.hands.presses.length || w.hands.autoplay || engine.lastInputs?.presses.length) throw Error("stray command " + w.tick);
    for (const m of w.hands.moves) if (m.do !== "thing") moves.push(m.do);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
    }
  };
  const wait = (done: () => boolean, pose = rest) => {
    for (let i = 0; i < 2400 && !done(); i++) tick(pose);
    expect(done(), JSON.stringify([w.tick, prompt(), moves, swaps])).toBe(true);
  };
  // Generate fingers, never send a script's commands, holds or landing targets.
  const act = (steps: ScriptStep[]) => {
    const motion = scriptedHands(config, tablePort, createRandom(seed), [], { fingersOnly: true });
    motion.at(w.tick - 1, w);
    motion.add(steps);
    let pose = rest;
    for (let i = 0; i < 700 && !motion.idle(); i++) {
      pose = motion.at(w.tick, w);
      tick(pose);
    }
    expect(motion.skipped).toEqual([]);
    expect(motion.idle()).toBe(true);
    return pose;
  };
  const laid: string[] = [];
  for (const [i, stacks] of [1, 0, 1].entries()) {
    wait(() => prompt() === (i ? "turn" : "ante"));
    const move = stacks ? { do: "push_stacks" as const, stacks } : { do: "knock" as const };
    act(scriptFor(config, tablePort, w, move, false, laid)!.filter(s => !("hand" in s) || s.hand === "left"));
    wait(() => moves.length === i + 1);
  }
  wait(() => prompt() === "draw");
  const pull: ScriptStep[] = [{ do: "take", hand: "right", thing: "fan.You" }, { do: "look", hand: "right" }, { do: "pull", hand: "left", card: 0 }];
  const closed = act(pull), single = w.hands.left.holds!, row = cards(), frozen = w.tick;
  expect(row).toHaveLength(5);
  expect(row).toContain(single);
  expect(holds()).toEqual([single, "fan.You"]);
  expect(tablePort.playerCards(w).filter(c => c.heldBy === "right")).toHaveLength(4);
  expect(xr.kinds()).toEqual({ left: "controller", right: "controller" });
  live.endSession(engine.lastInputs);
  xr = source();
  joints = true;
  expect(w.tick).toBe(frozen);
  for (let i = 0; i < 200; i++) {
    tick(i < 16 ? closed : rest);
    if (holds().some(Boolean) || prompt() !== "draw" || moves.length !== 3 || swaps.length) throw Error("unrequested play " + w.tick);
    if (i < 2 || i === 16) for (const side of ["left", "right"] as const) {
      const m = moreOf(w)[side];
      expect([w.hands[side].tracked, !!m.awaitingOpen]).toEqual([i !== 0, i === 1]);
      if (i < 2) expect([m.v, m.w]).toEqual([[0,0,0], [0,0,0]]);
    }
  }
  expect(xr.kinds()).toEqual({ left: "tracked", right: "tracked" });
  expect(cards()).toEqual(row);
  expect(tablePort.playerCards(w).every(c => !c.heldBy && c.onFelt && c.atRest && !c.pastLine && !c.faceUp)).toBe(true);
  expect([w.game.view!.seats.You.dollars, w.game.view!.potDollars]).toEqual([180, 80]);
  const next = act([...pull, { do: "put", hand: "left", at: [-0.07, 0.085] }, { do: "rest", hand: "left" }]);
  wait(() => prompt() === "turn", next);
  expect([w.game.view!.round, w.game.view!.turn, w.game.view!.handNumber]).toEqual(["after_draw", "You", 1]);
  expect(pulls).toEqual([single, single]);
  expect(swaps).toEqual([1]);
  expect(moves).toEqual(["push_stacks", "knock", "push_stacks", "cards_past_line"]);
  expect(cards()).toHaveLength(5);
  expect(row.filter(id => !cards().includes(id))).toEqual([single]);
}, 60000);
