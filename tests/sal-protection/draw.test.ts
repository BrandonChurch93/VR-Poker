// SHOP §6, 001 §5. Sal has to put his cards down before dealing
// Donnie's draw. Reach for the moving sheet, not its stored centre.
import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, cross, dist, dot, lerp3, norm, qAxis, qMul, qSlerp, scale, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { controllerHands } from "../../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import { fanAimIn } from "../../src/scenes/table/fanhold";
import { grabbable, gripPointOf, HAND } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

it("Sal keeps his moving cards during the draw and play continues", async () => {
  await readTheList();
  const n = startNight({ mode: "live", seed: 1987, preset: "night.later", byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config);
  const motion = scriptedHands(config, tablePort, n.engine.ctx.random, [], { fingersOnly: true });
  const close = 4818;
  const shoulder = shoulderOf("left");
  // Approach the exposed left corner beside the pot. Roll the thumb up
  // so the fingertips clear the felt even at full pinch.
  const way = norm(sub([-0.1252, 0.78235, -0.15894], shoulder));
  const end = add(shoulder, scale(way, 1.0099));
  const forward = norm(HAND.gripOffset);
  const point = qAxis(norm(cross(forward, way)), Math.acos(dot(forward, way)));
  const turn = qMul(qAxis(way, -0.5), point);
  n.setSource(controllerHands((t, world) => {
    const a = motion.at(t, world), left = a.hands.left;
    // Lift over the pot. One trigger pull, no target ID or holds.
    const u = Math.max(0, Math.min(1, (t - close + 58) / 52, (close + 65 - t) / 52));
    const p = lerp3(left.wrist.p, end, u);
    p[1] += 0.10 * Math.sin(Math.PI * u);
    const q = qSlerp(left.wrist.q, turn, u);
    const head = { ...a.head, p: add(a.head.p, scale(way, 0.44995 * u)) };
    return { head, left: emulatedController({ ...left, wrist: { p, q },
      pinch: t >= close && t < close + 9 ? 1 : left.pinch }), right: emulatedController(a.hands.right) };
  }, first));
  const events: GameEvent[] = [], grabs: unknown[] = [], replies: number[] = [], lines: string[] = [];
  let lean = 0, arm = 0, window = false, travel = 0;
  const mine = () => w.game.pending?.actor === "You";
  const step = (count: number, stop = () => false) => {
    for (let i = 0; i < count && !stop(); i++) {
      const t = w.tick;
      n.engine.step(1);
      assert(!n.engine.lastInputs!.presses.length && !w.hands.autoplay);
      for (const e of w.game.happenings) {
        events.push(e);
        if (e.kind === "move_refused" || e.kind === "money_spent") assert.fail(JSON.stringify(e));
      }
      for (const r of w.things.happened) if (r.what === "grabbed") grabs.push([t, r.id, r.on]);
      if (w.men.Sal.action === "answer" && w.men.Sal.args[0] === "hands.grab.cards.sal") replies.push(t);
      for (const l of w.talk.started) if (l.setOffTick === close || /^(B8|H2)\./.test(l.lineId)) lines.push(l.lineId);
      if (t < close - 58 || t > close + 65) continue;
      const d = sub(w.hands.head.p, first.head.p);
      lean = Math.max(lean, Math.hypot(...d));
      for (const side of ["left", "right"] as const)
        arm = Math.max(arm, dist(w.hands[side].wrist.p, add(shoulderOf(side), d)));
      const card = handOf(w.things, "Sal").find(c => c.id === "card.44")!;
      const pose = fanAimIn(w, t).pose?.(card);
      if (pose && t < close) travel = Math.max(travel, dist(pose.p, [-0.074, 0.74015, -0.255]));
      if (t === close) {
        const grip = gripPointOf(w.hands.left.wrist);
        console.log(JSON.stringify({ t, action: w.men.Sal.action, pose, card: card.p, grip,
          nearest: grabbable(w.things, grip, 0.12).slice(0, 3), grabs, lean, arm, travel, closed: w.hands.more.left.closedAt }));
        window = !!pose && card.data.spot === "row" && w.men.Sal.action === "deal the draw" &&
          w.hands.more.left.closedAt === t && grabbable(w.things, grip)[0]?.id === card.id;
      }
      assert(w.hands.moves.every(m => m.do === "thing" || m.do === "show_cards_to"));
      assert(!w.hands.left.holds && w.hands.right.holds === "fan.You");
      const sal = handOf(w.things, "Sal");
      assert(sal.length === 5 && sal.every(c => c.owner === "Sal" && !c.heldBy));
    }
  };
  step(2345);
  for (const what of ["ante", "turn", "draw", "turn", "show"]) {
    assert.deepEqual(w.game.pending, { actor: "You", what });
    const due = w.game.view!.toCallStacks;
    const steps = scriptFor(config, tablePort, w, what === "ante" ? { do: "push_stacks", stacks: 1 }
      : what === "show" ? { do: "show" } : what === "turn" && due ? { do: "push_stacks", stacks: due }
      : { do: "knock" }, w.hands.right.holds === "fan.You");
    assert(steps);
    motion.add(steps);
    step(400); step(3300, mine); step(60);
  }
  console.log(JSON.stringify({ grabs, arm, lean, replies: [replies[0], replies.length], lines, window,
    events: events.filter(e => e.kind === "thing_done" || e.kind === "move" || e.kind === "cards_swapped" ||
      e.kind === "hand_ended").map(e => [e.tick, e.kind, "name" in e ? e.name : "seat" in e ? e.seat : ""]) }));
  assert(arm <= BOUND.armM && lean <= MOUSE_LEAN.mostM);
  assert(window && travel > 0.01);
  assert.deepEqual(grabs, [[close, "card.44", "Sal"]]);
  assert.equal(events.filter(e => e.kind === "thing_done" && e.name === "hands.grab.cards.sal" && e.happenedTick === close).length, 1);
  assert(replies.length > 0);
  assert(replies[0]! > close);
  assert.deepEqual(events.filter(e => e.kind === "move" && e.seat === "You")
    .map(e => e.kind === "move" && e.move), ["check", "call"]);
  assert(events.some(e => e.kind === "cards_swapped" && e.seat === "You" && e.count === 0));
  assert(events.some(e => e.kind === "cards_swapped" && e.seat === "Sal" && e.count === 3));
  assert(events.some(e => e.kind === "hand_shown" && e.seat === "You"));
  assert.deepEqual(lines, []); // hands.grab.cards.sal has no moment at step one.
  assert.deepEqual(motion.skipped, []);
  assert(events.some(e => e.kind === "hand_ended"));
  assert.deepEqual(w.game.pending, { actor: "You", what: "ante" });
}, 90_000);
