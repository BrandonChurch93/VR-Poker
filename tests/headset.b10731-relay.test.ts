import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand, type HeadsetHand } from "../src/core/headset";
import { stillInputs } from "../src/core/world";
import { lerp3, qSlerp } from "../src/hands/math";
import { carryPose, CURLS, graspPose, type HandPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { LINE } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { emulatedController } from "../tools/emulator/controllers-map";

for (const tracked of [false, true]) for (const named of [false, true])
it((tracked ? "joints" : "controller") + (named ? " + scripted destination: loss vs release" : ": near-line release before swap") + " after a pot grip", () => {
  const n = startNight({ preset: "night.later", seed: 2, autoplay: false, byHands: true });
  const w = n.engine.world, first = stillInputs(0, config);
  let left = noHeadsetHand();
  const src = headsetSource(() => ({ head: first.head, left, right: noHeadsetHand() }), first);
  // Headset sources do not name landings. Separately relay those same frames
  // through a scripted adapter supplying only the optional release target.
  let target: [number, number] | undefined;
  n.setSource(!named ? src : { name: "scripted", at(tick, world) {
    const x = src.at(tick, world);
    return !target ? x : { ...x, hands: { ...x.hands, left: { ...x.hands.left, sentTo: target } } };
  } });
  const actions: string[] = [], results: string[] = [];
  const step = (h: HandPose | null, ticks: number, mode = tracked) => {
    left = !h ? noHeadsetHand() : mode
      ? { ...noHeadsetHand(), joints: jointsOf("left", h, h.pinch, h.curl) }
      : { ...emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }), joints: null };
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      if (w.game.view && w.game.view.totalDollars !== 800) throw Error("cash " + w.tick);
      if (w.hands.presses.length || w.hands.autoplay) throw Error("unexpected command");
      for (const m of w.hands.moves) if (m.do !== "thing") actions.push(m.do);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") results.push("refused:" + e.tried);
        if (e.kind === "ante_paid" && e.seat === "You") results.push("ante");
      }
    }
    expect(src.kinds().left).toBe(!h ? "lost" : mode ? "tracked" : "controller");
  };
  for (let i = 0; i < 600 && w.game.pending?.actor !== "You"; i++) step(null, 1);
  expect(w.game.pending?.what).toBe("ante");
  const cash = w.game.view!.seats.You.dollars;
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const take = (id: string, x: number, z: number) => {
    const shape = tablePort.shape(w, id)!;
    const from = graspPose("left", config, shape), to = carryPose("left", config, shape, [x, .854, z]);
    step(from, 16);
    step({ ...from, pinch: to.pinch, curl: to.curl }, 18);
    expect(w.hands.left.holds, id).toBe(id);
    for (let i = 1; i <= 36; i++) step({ ...to, p: lerp3(from.p, to.p, i/36), q: qSlerp(from.q, to.q, i/36) }, 1);
    for (let i = 0; i < 16; i++) {
      step(to, 1);
      const [cx,,cz] = thing(id).p;
      to.p = [to.p[0] + (x - cx)/2, to.p[1], to.p[2] + (z - cz)/2];
    }
    step(to, 12);
    expect(thing(id).heldBy).toBe("left");
    expect(thing(id).p[2]).toBeCloseTo(z, 3);
    return to;
  };
  const glass = tablePort.shape(w, "glass.Vince")!;
  expect(glass.owner).toBe("Vince");
  const reach = graspPose("left", config, glass), grip = carryPose("left", config, glass, glass.p);
  step(reach, 16);
  step({ ...reach, pinch: grip.pinch, curl: grip.curl }, 18);
  expect(w.hands.left.holds).toBeNull(); // mansOwn
  step(reach, 16);
  const pot = w.things.list.filter(t => t.kind === "stack" && t.data.spot === "pot").sort((a,b) => b.p[1]-a.p[1]);
  const prop = pot[0].id;
  expect(thing(prop).owner).toBeNull();
  const held = take(prop, -.22, .055);
  step(null, 1);
  expect(thing(prop).heldBy).toBeNull();
  expect(moreOf(w).left.v).toEqual([0, 0, 0]);
  step(held, 12, !tracked);
  expect(w.hands.left.holds).toBeNull();
  step({ ...held, pinch: 0, curl: CURLS.open }, 130, !tracked);
  const stack = tablePort.playerMoney(w).filter(m => m.units === 1).sort((a,b) => b.p[1]-a.p[1])[0].id;
  for (const firstAttempt of [true, false]) {
    const lost = named && firstAttempt;
    const offset = firstAttempt || named ? .006 : -.006;
    const at = take(stack, 0, LINE.radius + offset);
    const past = () => isPastLineOf("You", [thing(stack).p[0], thing(stack).p[2]]);
    expect(thing(stack).p[0]).toBeCloseTo(0, 3);
    expect(past()).toBe(offset < 0);
    const open = { ...at, pinch: 0, curl: CURLS.open };
    if (named) target = [0, .04];
    step(lost ? null : open, 1);
    expect(w.hands.left.holds).toBeNull();
    if (named) {
      expect(moreOf(w).left.sentTo?.id).toBe(stack);
      expect(moreOf(w).left.sentTo?.at).toEqual(target);
      target = undefined;
    } else expect(moreOf(w).left.sentTo).toBeUndefined();
    if (lost) {
      step(at, 12, !tracked);
      expect(w.hands.left.holds).toBeNull();
    }
    step(open, 200, !tracked);
    expect(moreOf(w).left.sentTo).toBeUndefined();
    if (firstAttempt) {
      expect([actions, results, past(), w.game.pending?.what]).toEqual([[], [], false, "ante"]);
      expect(w.game.view!.seats.You.dollars).toBe(cash);
    }
  }
  expect([actions, results]).toEqual([["push_stacks"], ["ante"]]);
  expect(w.game.view!.seats.You.dollars).toBe(cash - config.game.stackValue);
}, 30000);
