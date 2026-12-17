// The stock preset gets to Sal's offer by the actual game. No offer, grip,
// table or move is injected. Autoplay is off throughout the exercised interval.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { stillInputs } from "../src/core/world";
import { lerp3, qSlerp } from "../src/hands/math";
import { carryPose, CURLS, graspPose, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

it("live keys offer: loss in either source, switch closed, regrip and stake only on deliberate release", async () => {
  await readTheList();
  const n = startNight({ preset: "keys.offer", seed: 5, mode: "live", autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config);
  const ring = w.things.list.find(t => t.kind === "keys")!;
  const start = w.tick, cash = w.game.view!.totalDollars;
  const offer = () => [w.game.view!.stage, w.game.pending?.actor, w.game.pending?.what];
  expect([n.seed, n.notes, cash]).toEqual([5, [], 800]);
  expect(offer()).toEqual(["keys_offer", "You", "stake_keys"]);
  expect(w.game.happenings.some(e => e.kind === "keys_offered")).toBe(true);
  let left = noHeadsetHand();
  const src = headsetSource(() => ({ head: first.head, left, right: noHeadsetHand() }), first);
  n.setSource(src);
  const moves: string[] = [], events: string[] = [], trace: unknown[] = [];
  const hand = (h: HandPose, tracked: boolean): HeadsetHand => tracked
    ? { ...noHeadsetHand(), joints: jointsOf("left", h, h.pinch, h.curl) }
    : { ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null };
  const step = (h: HandPose | null, tracked: boolean, ticks: number, empty = false) => {
    left = h ? hand(h, tracked) : noHeadsetHand();
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      if (w.hands.autoplay || w.hands.presses.length || w.game.view!.totalDollars !== cash) throw Error("unexpected input/cash at " + w.tick);
      if (empty && (w.hands.left.holds || ring.heldBy)) throw Error("stale grab at " + w.tick);
      if (w.things.list.filter(t => t.kind === "keys").length !== 1) throw Error("duplicate keys");
      for (const m of w.hands.moves) if (m.do !== "thing") moves.push(m.do);
      for (const e of w.game.happenings) if (["keys_staked", "keys_kept", "move_refused", "night_ended"].includes(e.kind)) events.push(e.kind);
    }
    expect(src.kinds().left).toBe(h ? tracked ? "tracked" : "controller" : "lost");
  };
  step(null, false, 30);
  for (const [tracked, loss] of [[false, true], [true, true], [false, false]]) {
    const shape = tablePort.shape(w, "keys")!;
    const from = graspPose("left", config, shape), to = carryPose("left", config, shape, [0, .854, .04]);
    const open = { ...to, pinch: 0, curl: CURLS.open };
    step(from, tracked, 16);
    step({ ...from, pinch: to.pinch, curl: to.curl }, tracked, 18);
    expect(w.hands.left.holds).toBe("keys");
    for (let i = 1; i <= 36; i++) step({ ...to, p: lerp3(from.p, to.p, i/36), q: qSlerp(from.q, to.q, i/36) }, tracked, 1);
    step(to, tracked, 12);
    expect(ring.heldBy).toBe("left");
    expect(isPastLineOf("You", [ring.p[0], ring.p[2]])).toBe(true);
    trace.push([w.tick, tracked, loss, ...ring.p]);
    if (loss) {
      step(null, tracked, 8, true);
      step(to, !tracked, 16, true);
      step(open, !tracked, 120, true);
      expect([ring.where, ring.asleep, isPastLineOf("You", [ring.p[0], ring.p[2]])]).toEqual(["table", true, false]);
      expect(offer()).toEqual(["keys_offer", "You", "stake_keys"]);
      expect([moves, events]).toEqual([[], []]);
    } else {
      step(open, tracked, 1);
      expect(w.hands.left.holds).toBeNull();
      step(open, !tracked, 200);
    }
  }
  console.log("offer", start, "stake", w.tick, trace, moves, events, offer());
  expect(moves).toEqual(["stake_keys"]);
  expect(events).toEqual(["keys_staked"]);
  expect(w.game.view!.keysHand).toBe(true);
  expect(offer()).toEqual(["ante", "Vince", "match_keys"]);
}, 240_000);
