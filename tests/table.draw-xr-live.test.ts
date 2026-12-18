// B11383: a raw XR pinch, not a named move. A quiet card under a standing thing
// must not trade. The same card must still be available for one deliberate trade.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Vec3, type Thing } from "../src/core/world";
import { trackedHands } from "../src/hands/sources/tracked";
import { controllerHands } from "../src/hands/sources/controllers";
import { emulatedController } from "../tools/emulator/controllers-map";
import {
  lookPose,
  pullPose,
  knockPose,
  graspPose,
  carryPose,
  closedFor,
  CURLS,
  wristFor,
  type HandPose,
} from "../src/hands/poses";
import { gripFor } from "../src/hands/grips";
import { jointsOf } from "../src/hands/skeleton";
import { lerp3, qSlerp, add } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table";
import { halfOf } from "../src/scenes/table/things";
import { depthBetween, footprintOf } from "../src/scenes/table/landing";

const past = (p: Vec3) => isPastLineOf("You", [p[0], p[2]]);
const cases = ["roll", "glass", "direct"] as const;
function play(mode: "tracked" | "controller", scenario: (typeof cases)[number]) {
  const engine = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
  const w = engine.world,
    hz = config.clock.tickHz,
    felt = config.seat.tableHeightM;
  const first = stillInputs(0, config),
    right = first.hands.right;
  const rest: HandPose = { ...first.hands.left.wrist, pinch: 0, curl: CURLS.open };
  let h = rest,
    r: HandPose = { ...right.wrist, pinch: 0, curl: CURLS.open };
  engine.setSource(
    mode === "tracked"
      ? trackedHands(
          () => ({
            head: first.head,
            left: jointsOf("left", h, h.pinch, h.curl),
            right: jointsOf("right", r, r.pinch, r.curl),
          }),
          first,
        )
      : controllerHands(
          () => ({
            head: first.head,
            left: emulatedController({ wrist: h, pinch: h.pinch, curl: h.curl }),
            right: emulatedController({ wrist: r, pinch: r.pinch, curl: r.curl }),
          }),
          first,
        ),
  );
  const list = () => w.things.list;
  const reads: { tick: number; move: (typeof w.hands.moves)[number] }[] = [];
  const events: { tick: number; event: (typeof w.game.happenings)[number] }[] = [];
  let observe: ((tick: number) => void) | undefined;
  function step(n: number) {
    for (let i = 0; i < n; i++) {
      const tick = w.tick;
      engine.step(1);

      observe?.(tick);
      for (const move of w.hands.moves) reads.push({ tick, move: structuredClone(move) });
      for (const event of w.game.happenings)
        if (
          ((event.kind === "move" || event.kind === "cards_swapped") && event.seat === "You") ||
          event.kind === "move_refused" ||
          event.kind === "stacks_returned"
        )
          events.push({ tick, event: structuredClone(event) });
    }
  }
  function wait(what: "ante" | "turn" | "draw") {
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
  function take(o: Thing) {
    const sh = tablePort.shape(w, o.id)!,
      p = graspPose("left", config, sh);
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
  function goR(to: HandPose, n: number) {
    const from = r;
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      r = { ...to, p: lerp3(from.p, to.p, u), q: qSlerp(from.q, to.q, u) };
      step(1);
    }
  }
  wait("ante");
  const stack = list()
    .filter((t) => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1])[0];
  const pay = carryPose("left", config, take(stack), [0, felt + 0.045, 0.09]);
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
  // Open approach to bare felt, then a fist, a strike and a lift.
  const knock = knockPose("left", config, [0.201, felt, 0.244], -0.014);
  go(up(rest, 0.2), 16);
  go({ ...up(knock, 0.15), curl: CURLS.open }, 36);
  go(up(knock, 0.15), 8);
  step(5);
  go(knock, 10);
  step(2);
  go(up(knock, 0.15), 10);
  go(up(rest, 0.18), 34);
  step(10);
  expect(events.map((e) => e.event)).toMatchObject([{ kind: "move", move: "check" }]);
  wait("draw");
  const pending = structuredClone(w.game.pending);
  const blocker =
    scenario === "glass"
      ? list().find((t) => t.kind === "glass" && t.owner === "You")!
      : list().find((t) => t.kind === "roll" && t.owner === "Vince" && t.where === "table")!;
  if (scenario === "glass") {
    take(blocker);
    const put = carryPose("left", config, tablePort.shape(w, blocker.id)!, [-0.125, felt + halfOf(blocker) + 0.004, 0.14]);
    go(up(put, 0.16), 55);
    go(put, 18);
    step(20);
    expect(w.hands.left.holds).toBe(blocker.id);
    open();
    step(12);
    go(up(h, 0.2), 14);
    go(up(rest, 0.17), 32);
  }
  expect(blocker.asleep).toBe(true);
  expect(past(blocker.p)).toBe(false);
  const fan = tablePort.shape(w, "fan.You")!,
    p = graspPose("right", config, fan);
  goR(up(p, 0.12), 36);
  goR(p, 16);
  step(6);
  r = { ...p, ...closedFor(gripFor("right", fan)) };
  step(30);
  expect(w.hands.right.holds).toBe(fan.id);
  goR(up(r, 0.2), 16);
  goR(lookPose("right", config, gripFor("right", fan), first.head.p, undefined, true), 30);
  step(20);
  const ids = () =>
    tablePort
      .playerCards(w)
      .sort((a, b) => a.place - b.place)
      .map((c) => c.id);
  const before = ids();
  expect(before).toHaveLength(5);
  const card = list().find((t) => t.id === before[0])!;
  const pull = pullPose("left", tablePort.shape(w, card.id)!);
  go(up(pull.pose, 0.1), 32);
  go(pull.pose, 15);
  step(5);
  h = { ...h, ...pull.closed };
  step(22);
  expect(w.hands.left.holds).toBe(card.id);
  go(up(h, 0.14), 16);
  const commit = Math.round(config.game.commitSeconds * hz);
  const trace: unknown[] = [];
  let since = -1;
  function place(cross: boolean) {
    const shape = tablePort.shape(w, card.id)!;
    const aim: Vec3 = cross
      ? [0, felt + shape.halfHeight + 0.006, 0.09]
      : [blocker.p[0], blocker.p[1] + halfOf(blocker) + shape.halfHeight + 0.006, blocker.p[2]];
    const to = carryPose("left", config, shape, aim);
    go(up(to, 0.11), 42);
    go(to, 14);
    step(30);
    expect(w.hands.right.holds).toBe(fan.id);
    expect(w.hands.left.holds).toBe(card.id);
    expect(card.heldBy).toBe("left");
    expect(w.game.pending).toEqual(pending);
    expect(w.hands.more.left.v).toEqual([0, 0, 0]);
    expect(past(card.p)).toBe(cross);
    if (!cross) expect(Math.hypot(...card.p.map((v, i) => v - aim[i]))).toBeLessThan(1e-6);
    const upTick = w.tick;
    trace.push({ upTick, held: card.p.slice(), cross, blocker: blocker.p.slice() });
    let slept = -1;
    observe = (t) => {
      if (t === upTick) {
        expect(card.heldBy).toBeNull();
        expect(w.hands.left.tracked).toBe(true);
        expect(w.hands.more.left.sentTo ?? null).toBeNull();
      }
      if (slept < 0 && card.where === "table" && card.asleep) {
        slept = t;
        trace.push({ slept, p: card.p.slice(), blocker: blocker.p.slice() });
        expect(past(card.p)).toBe(cross);
      }
      for (const entry of w.hands.reading)
        if (entry.input.do === "cards_past_line") {
          expect(cross).toBe(true);
          since = entry.sinceTick;
          expect(entry.commitTick - since).toBe(commit);
        }
    };
    open();
    step(12);
    go(up(h, 0.13), 12);
    go(scenario === "direct" || !cross ? rest : up(rest, 0.18), 36);
    step(upTick + commit + 10 * hz - w.tick);
    observe = undefined;
    expect(slept).toBeGreaterThanOrEqual(upTick);
  }
  if (scenario !== "direct") {
    place(false);
    expect(reads.map((r) => r.move)).toEqual([{ do: "push_stacks", stacks: 1 }, { do: "knock" }]);
    expect(events).toHaveLength(1);
    expect(ids()).toEqual(before);
    expect(w.game.pending).toEqual(pending);
    expect(card.data.spot).toBe("loose");
    expect(past(card.p)).toBe(false);
    // A single sheet is under the vessel or roll and supports it. No shared height.
    expect(depthBetween(footprintOf(card), footprintOf(blocker))).toBeGreaterThan(0);
    expect(card.p[1] + halfOf(card)).toBeCloseTo(blocker.p[1] - halfOf(blocker), 10);
    take(card);
  }
  place(true);
  expect(since).toBeGreaterThan(0);
  expect(reads.map((r) => r.move)).toEqual([
    { do: "push_stacks", stacks: 1 },
    { do: "knock" },
    { do: "cards_past_line", cards: [0] },
  ]);
  expect(reads[2].tick).toBe(since + commit);
  expect(events).toMatchObject([
    { event: { kind: "move", move: "check" } },
    { tick: since + commit, event: { kind: "cards_swapped", count: 1 } },
  ]);
  const after = ids();
  expect(after).toHaveLength(5);
  expect(after.slice(1)).toEqual(before.slice(1));
  expect(before).not.toContain(after[0]);
  expect(card.data.spot).toBe("discards");
  if (process.env.XR_RELEASE_TRACE === "1")
    console.log(JSON.stringify({ mode, scenario, trace, before, after, since, reads, events }));
}
for (const mode of ["tracked", "controller"] as const)
  describe(mode + " live draw", () => {
    for (const scenario of cases) it(scenario, { timeout: 300000 }, () => play(mode, scenario));
  });
