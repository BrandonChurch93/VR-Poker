// One real low stroke, not a cardThrows toss. Kit 13 §7 starts at centre exit.
import assert from "node:assert/strict";
import { it } from "vitest";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { handsBench } from "../../src/hands/bench";
import { gripFor } from "../../src/hands/grips";
import { dot, lerp3, norm, qSlerp, sub } from "../../src/hands/math";
import { playerHands } from "../../src/hands/player-script";
import { showPose, wristFor } from "../../src/hands/poses";
import { jointsOf } from "../../src/hands/skeleton";
import { handsTuning as T } from "../../src/hands/tuning";
import { handOf } from "../../src/scenes/table/cards";
import { footprintOf, gapBetween } from "../../src/scenes/table/landing";
import { TABLE, insideReach, type Flat } from "../../src/scenes/table/layout";

it("returns the same unclaimed face-down fifth that slides beyond reach at You:show", () => {
  const b = handsBench({ seed: 2, real: true, game: true });
  const w = b.world, port = b.table.port, plan = playerHands(config, port, b.engine.ctx.random);
  const pending = () => w.game.pending?.actor === "You" && w.game.pending.what === "show";
  const setup = (ok: boolean, reason: string) => assert(ok, "INCONCLUSIVE: " + reason);
  const log = (data: object) => console.log(JSON.stringify(data));
  b.engine.setSource(plan);
  for (let i = 0; i < 12000 && !pending(); i++) b.tick();
  const mine = handOf(w.things, "You"), c = mine[2]!, four = mine.filter(t => t !== c);
  setup(pending() && w.game.view?.stage === "showdown" && mine.length === 5 &&
    mine.every(t => t.heldBy === "right") && w.hands.left.holds === null, "ordinary five");
  const ids = () => handOf(w.things, "You").map(t => [t.id, t.data.slot, t.data.rank, t.data.suit]);
  const before = ids(), faces = JSON.stringify(w.game.view!.seats.You.cards), stepNo = w.game.stepNumber;
  const hz = config.clock.tickHz, limit = Math.round(hz * config.shop.returnSeconds);
  const commit = Math.round(hz * config.game.commitSeconds);
  setup(hz === 60 && limit === 180 && commit === 72, "stock clock");
  const state = () => port.playerCards(w).find(t => t.id === c.id)!;
  const outside = () => Math.hypot(c.p[0], c.p[2]) > TABLE.radius || !insideReach([c.p[0], c.p[2]]);
  const full = () => outside() && footprintOf(c).every(p => p[1] < -.032 && !insideReach(p));
  const snap = (tick: number) => ({ tick, p: [...c.p], v: [...c.v], height: c.p[1] - TABLE.feltY,
    where: c.where, spot: c.data.spot, path: !!c.data.path, ...state(), pending: w.game.pending });
  let exit = -1, beyond = -1, settled = -1, refused = -1, home = -1, release = -1;
  let toss = false, claim = false;
  const tick = () => {
    const t = w.tick;
    b.tick();
    setup(!b.engine.lastInputs!.presses.length, "button input");
    if (w.hands.moves.length || w.game.happenings.length)
      log({ t, moves: w.hands.moves, events: w.game.happenings });
    if (exit < 0 && outside()) { exit = t; log({ exit: snap(t) }); }
    if (beyond < 0 && full()) { beyond = t; log({ full: snap(t), corners: footprintOf(c) }); }
    if (release < 0) return;
    toss ||= !!w.things.cardThrows?.some(r => r.id === c.id);
    claim ||= c.heldBy !== null || w.hands.left.holds === c.id || w.hands.right.holds === c.id ||
      c.data.takeSince != null || !!b.engine.lastInputs!.hands.left.pendingPickup;
    const s = state();
    if (settled < 0 && full() && s.atRest && s.onFelt && s.pastLine && !s.faceUp &&
        c.where === "table" && c.data.spot === "loose") {
      settled = t;
      log({ settled: snap(t) });
    }
    if (refused < 0 && w.game.happenings.some(e => e.kind === "move_refused" &&
      e.tried === "cards_past_line" && e.reason === "not_now")) refused = t;
    if (home < 0 && exit >= 0 && !outside() && s.atRest && s.onFelt && !s.pastLine &&
        c.heldBy === null && c.data.spot === "row") { home = t; log({ home: snap(t) }); }
    for (const e of w.things.happened) if (e.id === c.id) log({ t, e });
    assert(pending() && w.game.stepNumber === stepNo && four.every(p => p.heldBy === "right"));
    assert(!w.hands.moves.some(m => m.do === "show"));
    assert.deepEqual(ids(), before);
    assert.equal(JSON.stringify(w.game.view!.seats.You.cards), faces);
  };
  // Keep the fan private; queue no named move or placement while the fifth travels.
  plan.add([{ do: "pull", hand: "left", card: 2 }, { do: "look", hand: "right" },
    { do: "wait", seconds: 18 }]);
  let start: Pose | undefined, ready: Pose | undefined, from: Pose | undefined, show: Pose | undefined;
  let i = -1, turn = -1;
  b.engine.setSource({ name: "scripted", at(t, world) {
    const a = plan.at(t, world), { left, right } = a.hands;
    delete left.holds;
    delete right.holds;
    setup(!left.sentTo && !right.sentTo, "named stroke");
    if (start && ready && i >= 0) {
      const k = Math.min(1, i / 45);
      const p = lerp3(start.p, ready.p, k);
      p[1] += .07 * Math.sin(Math.PI * k);
      p[2] -= Math.min(4, Math.max(0, i - 60)) * 1.9 / hz;
      if (i >= 64) {
        left.pinch = 0;
        left.curl = [0, 0, 0, 0, 0];
        p[1] += .10 * Math.min(1, (i - 64) / 14);
        p[2] += .22 * Math.min(1, Math.max(0, i - 78) / 24);
      }
      left.wrist = { p, q: qSlerp(start.q, ready.q, k) };
      left.joints = jointsOf("left", left.wrist, left.pinch, left.curl);
    }
    if (from && show && turn >= 0) {
      const k = Math.min(1, turn / 36);
      right.wrist = { p: lerp3(from.p, show.p, k), q: qSlerp(from.q, show.q, k) };
      right.joints = jointsOf("right", right.wrist, right.pinch, right.curl);
    }
    return a;
  } });
  for (let n = 0; n < 360 && !(plan.doing()?.do === "wait" && c.heldBy === "left"); n++) tick();
  setup(plan.doing()?.do === "wait" && c.heldBy === "left" && four.every(p => p.heldBy === "right"),
    "pinch and private four");
  // Select exactly once from the present geometry, never trial a release.
  const obstacles = w.things.list.filter(t => t.where === "table" && t.heldBy === null).map(footprintOf);
  const lanes = [-1, 1].flatMap(sign => Array.from({ length: 11 }, (_, j) => {
    const x = sign * (.21 + j / 100);
    const strip: Flat[] = [[x-.033,-.27],[x+.033,-.27],[x+.033,.355],[x-.033,.355]];
    return { x, gap: Math.min(...obstacles.map(o => gapBetween(strip, o))) };
  }));
  const lane = lanes.sort((a, b) => b.gap - a.gap)[0]!;
  log({ lane, before, pinch: snap(w.tick - 1) });
  setup(lane.gap > 0, "no clear lane");
  start = structuredClone(b.engine.lastInputs!.hands.left.wrist);
  const at: Vec3 = [lane.x, TABLE.feltY + .004, .307];
  const grip = gripFor("left", port.shape(w, c.id)!);
  ready = { q: [0, 0, 0, 1], p: wristFor([0, 0, 0, 1], grip.thingInHand.p, at) };
  for (i = 0; i < 64; i++) {
    tick();
    if (i >= 60) log({ i, held: snap(w.tick - 1) });
  }
  setup(c.heldBy === "left" && pending() && exit < 0 && state().faceNormal[1] < -.98, "level low stroke");
  const h = c.p[1] - TABLE.feltY;
  release = w.tick;
  tick();
  const samples = w.things.handWas.left.moved ?? [];
  const mean = [0,1,2].map(k => samples.reduce((s, v) => s + v[k]!, 0) / 4);
  log({ release: snap(release), samples, mean, toss, target: at });
  for (i++; i < 160 && exit < 0; i++) tick();
  setup(exit >= release, "did not exit");
  while (w.tick <= exit + limit) { i++; tick(); }
  log({ deadline: snap(w.tick - 1), release, exit, beyond, settled, refused, home, claim, toss });
  if (home < 0) {
    setup(beyond >= exit && settled >= beyond && refused >= settled && full(), "free unclaimed refusal");
    from = structuredClone(b.engine.lastInputs!.hands.right.wrist);
    show = showPose("right", config, gripFor("right", port.shape(w, "fan.You")!));
    let consecutive = 0;
    const eyes = Object.values(port.layout(w).menEyes);
    for (turn = 0; turn < 180 && consecutive <= commit; turn++) {
      i++;
      tick();
      const seen = eyes.some(eye => four.every(p => {
        const card = port.playerCards(w).find(t => t.id === p.id)!;
        return dot(card.faceNormal, norm(sub(eye, p.p))) >= T.facesMen;
      }));
      consecutive = seen ? consecutive + 1 : 0;
    }
    log({ end: snap(w.tick - 1), consecutive, showSince: w.hands.more.reader.showSince, home, claim, toss });
    setup(consecutive > commit && !claim && !toss, "uninterrupted four-card turn");
  }
  setup(!toss && !claim && samples.length === 4 && Math.abs(mean[1]!) < .10 &&
    Math.abs(mean[2]! + 1.9) < .10 && h >= .002 && h <= .005, "actual low non-toss stroke");
  assert(home >= exit && home - exit <= limit, "§7: no return of the same fifth to its free row within 3s");
}, 60_000);
