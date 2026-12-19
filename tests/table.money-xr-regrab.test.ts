// XR stake lost while still held. No bet until tracking resumes, the same
// stack is taken up again and deliberately carried across the line.
// The clock runs from stable money, not just this one stack (hands/moves.ts).
import { HAND, homeOf, OWN_PLACE_M } from "../src/scenes/table/queries";
import { wholeFreeNear } from "../src/scenes/table/putplace";
import { yawOf } from "../src/scenes/table/kinds";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Vec3, type Thing } from "../src/core/world";
import { trackedHands } from "../src/hands/sources/tracked";
import { controllerHands } from "../src/hands/sources/controllers";
import { emulatedController } from "../tools/emulator/controllers-map";
import { graspPose, carryPose, closedFor, CURLS, type HandPose } from "../src/hands/poses";
import { gripFor } from "../src/hands/grips";
import { jointsOf } from "../src/hands/skeleton";
import { lerp3, qSlerp, add } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table";
import { halfOf, radiusOf } from "../src/scenes/table/things";
import { depthBetween, footprintOf } from "../src/scenes/table/landing";

const past = (p: Vec3) => isPastLineOf("You", [p[0], p[2]]);
// Independently vary the way in (which can obstruct the stack's home)
// and the way out (which can brush a different, uncommitted roll).
const cases = ["displaced", "clear", "clear then brush roll", "displaced then brush roll"] as const;
function play(mode: "tracked" | "controller", scenario: (typeof cases)[number]) {
  const displaced = scenario.startsWith("displaced");
  const brush = scenario.endsWith("brush roll");
  const engine = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
  const w = engine.world,
    hz = config.clock.tickHz,
    felt = config.seat.tableHeightM;
  const first = stillInputs(0, config),
    right = first.hands.right;
  const rest: HandPose = { ...first.hands.left.wrist, pinch: 0, curl: CURLS.open };
  let h = rest,
    lost = false;
  engine.setSource(
    mode === "tracked"
      ? trackedHands(
          () => ({
            head: first.head,
            left: lost ? null : jointsOf("left", h, h.pinch, h.curl),
            right: jointsOf("right", right.wrist, right.pinch, right.curl),
          }),
          first,
        )
      : controllerHands(
          () => ({
            head: first.head,
            left: lost ? { grip: null, trigger: 0, squeeze: 0 } : emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }),
            right: emulatedController(right),
          }),
          first,
        ),
  );
  const list = () => w.things.list;
  const count = () => list().filter((t) => t.owner === "You" && t.kind === "stack").length;
  const mine = () =>
    list()
      .filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
      .sort((a, b) => b.p[1] - a.p[1])[0];
  const reads: { tick: number; move: (typeof w.hands.moves)[number] }[] = [];
  const events: { tick: number; event: (typeof w.game.happenings)[number] }[] = [];
  let watch = false,
    observe: ((tick: number) => void) | undefined;
  function step(n: number) {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);
      if (!watch) continue;
      observe?.(tick);
      for (const move of w.hands.moves) reads.push({ tick, move: structuredClone(move) });
      for (const event of w.game.happenings)
        if ((event.kind === "move" && event.seat === "You") || event.kind === "move_refused" || event.kind === "stacks_returned")
          events.push({ tick, event: structuredClone(event) });
    }
  }
  function wait(what: "ante" | "turn") {
    const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === what;
    for (let i = 0; i < 2 * 60 * hz && !ready(); i++) step(1);
    step(30);
    expect(ready()).toBe(true);
  }
  function go(to: HandPose, n: number) {
    const from = h;
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      h = { ...to, p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u) };
      step(1);
    }
  }
  const up = (p: HandPose, y: number) => ({ ...p, p: add(p.p, [0, y, 0]) });
  function take(o: Thing, again = false) {
    const sh = tablePort.shape(w, o.id)!,
      p = graspPose("left", config, sh);
    // The straight reach nudges the adjacent pile. The higher approach leaves home clear.
    if (!again && !displaced) go(up(rest, 0.18), 12);
    go(up(p, 0.12), 32);
    go(p, 16);
    step(6);
    h = { ...p, ...closedFor(gripFor("left", sh)) };
    step(30);
    expect(w.hands.left.holds).toBe(o.id);
    go(up(h, 0.14), 16);
    return sh;
  }
  function open() {
    h = { ...h, curl: CURLS.open, pinch: 0 };
  }
  wait("ante");
  const pay = carryPose("left", config, take(mine()), [0, felt + 0.045, 0.09]);
  go(up(pay, 0.1), 40);
  go(pay, 14);
  step(20);
  open();
  step(10);
  go(up(h, 0.15), 12);
  go(rest, 32);
  wait("turn");
  expect(w.game.view!.stage).toBe("before_draw");
  expect(w.game.view!.toCallStacks).toBe(0);
  const pending = structuredClone(w.game.pending),
    before = count();
  watch = true;
  const roll = list().find((t) => t.kind === "roll" && t.owner === "Vince" && t.where === "table")!;
  const stake = mine(),
    shape = take(stake);
  const put = carryPose("left", config, shape, [roll.p[0], roll.p[1] + halfOf(roll) + shape.halfHeight + 0.006, roll.p[2]]);
  go(up(put, 0.11), 42);
  go(put, 14);
  step(30);
  expect(w.hands.left.holds).toBe(stake.id);
  expect(w.hands.more.left.v).toEqual([0, 0, 0]);
  expect(past(stake.p)).toBe(false);
  const home = homeOf(w.things, stake)!;
  const free = wholeFreeNear(list(), stake, home.at[0], home.at[1], yawOf(home.q))!;
  if (displaced) expect(free.moved).toBeGreaterThan(0);
  else expect(free.moved).toBe(0);
  const commit = Math.round(config.game.commitSeconds * hz);
  const loss = w.tick;
  let firstRest = -1;
  lost = true;
  open();
  observe = (t) => {
    if (t === loss) {
      expect(w.hands.left.tracked).toBe(false);
      expect(stake.heldBy).toBeNull();
    }
    if (firstRest < 0 && stake.where === "table" && stake.asleep) firstRest = t;
  };
  step(commit + 10 * hz);
  observe = undefined;
  expect(firstRest).toBeGreaterThanOrEqual(loss);
  expect(reads).toEqual([]);
  expect(events).toEqual([]);
  expect(count()).toBe(before);
  expect(w.game.pending).toEqual(pending);
  expect(past(stake.p)).toBe(false);
  expect(stake.owner).toBe("You");
  expect(stake.data.spot).toBe("pile");
  expect(stake.asleep).toBe(true);
  const returned = stake.p.slice(),
    bottom = stake.p[1] - halfOf(stake);
  const shared = list().filter(
    (g) => g !== stake && g.where === "table" && g.heldBy === null && depthBetween(footprintOf(g), footprintOf(stake)) > 0,
  );
  const support = shared
    .filter((g) => g.kind === "stack" && g.owner === "You" && Math.abs(g.p[1] + halfOf(g) - bottom) < 1e-9)
    .map((g) => g.id);
  const overlap = shared
    .filter((g) => Math.min(stake.p[1] + halfOf(stake), g.p[1] + halfOf(g)) - Math.max(bottom, g.p[1] - halfOf(g)) > OWN_PLACE_M)
    .map((g) => g.id);
  // Reacquire, then intentionally cross. Observe the complete move before judging the return geometry.
  lost = false;
  step(24);
  go(up(rest, 0.18), 36);
  step(10);
  const retaken = take(stake, true);
  const target = carryPose("left", config, retaken, [0, felt + retaken.halfHeight + 0.006, 0.09]);
  go(up(target, 0.11), 42);
  go(target, 14);
  step(30);
  expect(w.hands.left.holds).toBe(stake.id);
  expect(past(stake.p)).toBe(true);
  expect(w.hands.more.left.v).toEqual([0, 0, 0]);
  let slept = -1,
    busyAt = -1;
  const ourRoll = list().find((t) => t.kind === "roll" && t.owner === "You" && t.where === "table")!;
  expect(ourRoll.asleep).toBe(true);
  const wasAt = ourRoll.p.slice(), half = halfOf(ourRoll);
  let touch = -1, lastMotion = -1, crossed = false;
  const moving = new Set<string>();
  const upTick = w.tick;
  observe = (t) => {
    if (reads.length) return;
    if (slept < 0 && stake.where === "table" && stake.asleep) slept = t;
    if (tablePort.playerThingsBusy(w, "money")) busyAt = t;
    crossed ||= past(ourRoll.p);
    if (slept < 0) return;
    for (const g of list()) {
      if (g.owner === "You" && (g.kind === "roll" || g.kind === "stack") && !g.asleep) moving.add(g.id);
    }
    if (touch < 0 && !ourRoll.asleep) {
      // pushWith records the actual palm centre. An unrelated wake or a
      // second stack shifting must not explain a later commitment.
      const { p, holds } = w.things.handWas.left;
      expect(holds).toBeNull();
      expect([ourRoll.data.byX, ourRoll.data.byZ]).toEqual([p[0], p[2]]);
      expect(Math.hypot(p[0] - wasAt[0], p[2] - wasAt[2])).toBeLessThanOrEqual(HAND.pushRadiusM + radiusOf(ourRoll));
      expect(Math.abs(p[1] - wasAt[1])).toBeLessThanOrEqual(HAND.palmBelowM + half);
      touch = t;
    }
    if (Math.hypot(...ourRoll.v) > 1e-4) lastMotion = t;
  };
  open();
  step(12);
  go(up(h, 0.13), 12);
  const withdraw = w.tick;
  go(brush ? rest : up(rest, 0.18), 36);
  step(10 * hz);
  const when = (brush ? lastMotion : slept) + commit;
  if (process.env.XR_RELEASE_TRACE === "1")
    console.log(
      JSON.stringify({
        mode,
        scenario,
        loss,
        firstRest,
        free,
        returned,
        bottom,
        support,
        overlap,
        upTick,
        slept,
        busyAt,
        wasAt,
        touch,
        lastMotion,
        crossed,
        moving: [...moving],
        reads,
        events,
      }),
    );
  expect(slept).toBeGreaterThanOrEqual(upTick);
  expect(crossed).toBe(false);
  expect([...moving]).toEqual(brush ? [ourRoll.id] : []);
  if (brush) {
    expect(touch).toBeGreaterThanOrEqual(withdraw);
    expect(touch).toBeLessThan(withdraw + 36);
    expect(touch).toBeGreaterThan(slept);
    expect(lastMotion).toBeGreaterThan(touch);
    expect(busyAt).toBe(lastMotion);
  } else {
    expect(touch).toBe(-1);
    expect(lastMotion).toBe(-1);
    expect(busyAt).toBeLessThanOrEqual(slept);
  }
  expect(reads).toEqual([{ tick: when, move: { do: "push_stacks", stacks: 1 } }]);
  expect(events).toMatchObject([{ tick: when, event: { kind: "move", move: "bet", seat: "You", dollars: 10, stacks: 1 } }]);
  expect(count()).toBe(before - 1);
  expect(support).toHaveLength(1);
  expect(overlap).toEqual([]);
  expect(bottom).toBe(free.under);
  expect(bottom).toBeGreaterThan(felt);
  expect([returned[0], returned[2]]).toEqual(free.at);
}
for (const mode of ["tracked", "controller"] as const)
  describe(mode + " loss and re-grab", () => {
    for (const scenario of cases) it(scenario, { timeout: 300000 }, () => play(mode, scenario));
  });
