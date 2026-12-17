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
import { emulatedController } from "../tools/emulator/controllers-map";

for (const mode of ["controller", "tracked"] as const) it(mode + ": no lost stake, open then deliberately release keys and money", () => {
  const n = startNight({ preset: "night.later", seed: 2, autoplay: false, byHands: true });
  const w = n.engine.world, first = stillInputs(0, config);
  let left = noHeadsetHand();
  n.setSource(headsetSource(() => ({ head: first.head, left, right: noHeadsetHand() }), first));
  const actions: string[] = [], results: string[] = [];
  const input = (h: HandPose): HeadsetHand => mode === "tracked"
    ? { ...noHeadsetHand(), joints: jointsOf("left", h, h.pinch, h.curl) }
    : { ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null };
  const step = (h: HandPose | null, ticks: number, empty = false) => {
    left = h ? input(h) : noHeadsetHand();
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      if (empty && w.hands.left.holds !== null) throw Error("automatic grab at " + w.tick);
      if (w.game.view && w.game.view.totalDollars !== 800) throw Error("lost cash at " + w.tick);
      for (const m of w.hands.moves) if (m.do !== "thing") actions.push(m.do);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") results.push("refused:" + e.tried);
        if (e.kind === "ante_paid" && e.seat === "You") results.push("ante");
      }
    }
  };
  for (let i = 0; i < 600 && w.game.pending?.actor !== "You"; i++) step(null, 1);
  expect(w.game.pending?.what).toBe("ante");
  const cash = w.game.view!.seats.You.dollars;
  const carry = (id: string, lost: boolean) => {
    const t = w.things.list.find(t => t.id === id)!, shape = tablePort.shape(w, id)!;
    const from = graspPose("left", config, shape), to = carryPose("left", config, shape, [0, .854, .04]);
    const open = { ...to, pinch: 0, curl: CURLS.open };
    step(from, 16);
    step({ ...from, pinch: to.pinch, curl: to.curl }, 18);
    expect(w.hands.left.holds, "take " + id).toBe(id);
    for (let i = 1; i <= 36; i++) step({ ...to, p: lerp3(from.p, to.p, i/36), q: qSlerp(from.q, to.q, i/36) }, 1);
    step(to, 16);
    expect(t.heldBy).toBe("left");
    expect(isPastLineOf("You", [t.p[0], t.p[2]])).toBe(true);
    if (lost) {
      step(null, 8, true);
      expect(t.heldBy).toBeNull();
      step(to, 16, true);
    }
    step(open, 210);
    if (lost) {
      expect([t.where, t.asleep, isPastLineOf("You", [t.p[0], t.p[2]])]).toEqual(["table", true, false]);
      expect([actions, results, w.game.pending?.what, w.game.view!.seats.You.dollars]).toEqual([[], [], "ante", cash]);
    }
  };
  const pile = tablePort.playerMoney(w);
  const stack = pile.filter(m => m.units === 1).sort((a,b) => b.p[1]-a.p[1])[0].id;
  for (const id of ["keys", pile.find(m => m.units > 1)!.id, stack]) carry(id, true);
  carry("keys", false); // A real attempt outside a keys offer is still seen, then refused.
  expect(results).toEqual(["refused:stake_keys"]);
  carry(stack, false);
  expect(actions).toEqual(["stake_keys", "push_stacks"]);
  expect(results).toEqual(["refused:stake_keys", "ante"]);
  expect(w.game.view!.seats.You.dollars).toBe(cash - config.game.stackValue);
}, 30000);
