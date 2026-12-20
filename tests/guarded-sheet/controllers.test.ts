// B14589: the controller closes through the live table, not a direct
// sayGrabbed call. The card under the palm is not the nearest centre.
import assert from "node:assert/strict";
import { beforeAll, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, norm, qSlerp, scale, sub, toLocal } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { controllerHands } from "../../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import { fanAimIn } from "../../src/scenes/table/fanhold";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { HAND, gripPointOf, reachOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

function play(close: number, point: Vec3, stackFirst: boolean) {
  const n = startNight({ mode: "live", seed: 1987, preset: "night.later", byHands: true, autoplay: false });
  const w = n.engine.world, first = stillInputs(0, config);
  const motion = scriptedHands(config, tablePort, n.engine.ctx.random, [], { fingersOnly: true });
  const end = sub(point, HAND.gripOffset);
  const lean = scale(norm(sub(end, shoulderOf("right"))), 0.30);
  n.setSource(controllerHands((t, world) => {
    const a = motion.at(t, world), hand = a.hands.right;
    const u = Math.max(0, Math.min(1, (t - close + 62) / 54, (close + 72 - t) / 54));
    const p = lerp3(hand.wrist.p, end, u);
    p[1] += 0.12 * Math.sin(Math.PI * u);
    const wrist = { p, q: qSlerp(hand.wrist.q, [0, 0, 0, 1], u) };
    return { head: { ...a.head, p: add(a.head.p, scale(lean, u)) }, left: emulatedController(a.hands.left),
      right: emulatedController({ ...hand, wrist, pinch: t >= close && t < close + 12 ? 1 : hand.pinch }) };
  }, first));
  n.engine.step(370);
  motion.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: 1 }, false)!);
  n.engine.step(close - 62 - w.tick);
  const cards = () => handOf(w.things, "Donnie");
  const owners = () => cards().map(c => [c.id, c.owner, c.heldBy]);
  const balance = () => [...(["You", "Sal", "Vince", "Donnie"] as const)
    .map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
  const dealt = owners(), cash = balance();
  assert.equal(dealt.length, 5);
  const stack = w.things.list.find(t => t.id === "stack.Donnie.13")!;
  const stackAt: Vec3 = [...stack.p];
  const rows: unknown[] = [], causes: unknown[] = [], speech: [number, string, string][] = [];
  let expected = "", where: Vec3 | undefined;
  for (let t = w.tick; t < close + 520; t++) {
    n.engine.step(1);
    assert(!w.hands.autoplay && !n.engine.lastInputs!.presses.length);
    assert.deepEqual(w.game.pending, { actor: "You", what: "turn" });
    assert(!w.hands.left.holds && !w.hands.right.holds);
    assert(w.hands.moves.every(m => m.do === "thing"));
    assert.deepEqual(owners(), dealt);
    assert.deepEqual(balance(), cash);
    assert(stack.owner === "Donnie" && !stack.heldBy && dist(stack.p, stackAt) < 0.001);
    const by = sub(w.hands.head.p, first.head.p);
    assert(Math.hypot(...by) <= MOUSE_LEAN.mostM);
    for (const side of ["left", "right"] as const)
      assert(dist(w.hands[side].wrist.p, add(shoulderOf(side), by)) <= BOUND.armM);
    for (const r of w.things.happened) if (r.what === "grabbed") rows.push([t, r.id, r.on, r.at]);
    if (t === close) {
      assert.equal(w.hands.more.right.closedAt, t);
      const wrist = w.hands.right.wrist, grip = gripPointOf(wrist);
      const aim = fanAimIn(w, t), size = kindOf("card").size;
      // Project onto each drawn rectangle independently. Among overlapping
      // sheets, the first plane from the wrist hides the sheets behind it.
      const sheets = cards().map(c => {
        const pose = aim.pose!(c)!;
        const [x, y, z] = toLocal(pose, grip);
        const dx = Math.max(0, Math.abs(x) - size[0] / 2);
        const dz = Math.max(0, Math.abs(z) - size[2] / 2);
        return { id: c.id, p: pose.p, over: !dx && !dz, depth: Math.abs(toLocal(pose, wrist.p)[1]),
          gap: Math.hypot(dx, dz, Math.max(0, Math.abs(y) - size[1] / 2)) };
      });
      const under = sheets.filter(s => s.over && s.gap <= HAND.grabRadiusM).sort((a, b) => a.depth - b.depth);
      const near = Math.min(...sheets.map(s => s.gap)), stackGap = reachOf(stack, grip);
      console.log(JSON.stringify({ close, grip, rows, sheets, stackGap }));
      if (stackFirst) {
        assert(stackGap < near && near <= HAND.grabRadiusM);
        expected = stack.id;
        where = stack.p;
      } else {
        assert(under.length >= 2 && under[0]!.depth < under[1]!.depth);
        expected = under[0]!.id;
        where = under[0]!.p;
      }
    }
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused" || e.kind === "money_spent") assert.fail(JSON.stringify(e));
      if (e.kind === "thing_done" && /^(hands\.|temper\.)/.test(e.name)) causes.push([e.happenedTick, e.name, e.man]);
    }
    for (const l of w.talk.started) if (l.setOffTick === close) {
      assert.equal(l.startTick, t);
      assert(!l.notLoaded);
      assert.equal(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === t && s.id === l.lineId).length, 1);
      speech.push([t, l.speaker, l.lineId]);
    }
  }
  console.log(JSON.stringify({ close, expected, rows, causes, speech, temper: w.shop.temper }));
  assert.deepEqual(rows, [[close, expected, "Donnie", where]]);
  assert.deepEqual(causes, [[close, stackFirst ? "hands.grab.money.donnie" : "hands.grab.cards.donnie", "Donnie"]]);
  assert.deepEqual(w.shop.temper, { Sal: 0, Donnie: 1, Vince: 0 });
  assert(speech.some(([, speaker, id]) => speaker === "Donnie" && (stackFirst ? id === "B9.11" : /^B8\./.test(id))));
  assert.deepEqual(motion.skipped, []);
}

it("right pinch on overlapping sheets names the card facing the wrist", () => play(1560, [0.530, 0.870, 0.246], false), 60_000);
it("a nearer stack wins even with a sheet in range", () => play(1720, [0.451, 0.823, 0.148], true), 60_000);
