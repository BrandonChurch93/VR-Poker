// B11378. Seed 2, natural open turn; no assigned holds, game moves or edits to the world.
// XR supplies no sentTo. The aim below is used ONLY to pose the wrist. Check the
// actual held centre independently: its sub-mm offset decides the direction of
// movePiece's radial edge slip. Keep following even a bad release through commitment.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Vec3, type Thing } from "../src/core/world";
import { trackedHands } from "../src/hands/sources/tracked";
import { controllerHands } from "../src/hands/sources/controllers";
import { emulatedController } from "../tools/emulator/controllers-map";
import { graspPose, carryPose, closedFor, CURLS, wristFor, type HandPose } from "../src/hands/poses";
import { gripFor } from "../src/hands/grips";
import { jointsOf } from "../src/hands/skeleton";
import { lerp3, qSlerp, add } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";
import { isPastLineOf } from "../src/scenes/table";
import { halfOf, radiusOf } from "../src/scenes/table/things";
import { HAND, OWN_PLACE_M } from "../src/scenes/table/queries";
import { LINE } from "../src/scenes/table/layout";
import { depthBetween, footprintOf } from "../src/scenes/table/landing";

const past = (p: Vec3) => isPastLineOf("You", [p[0], p[2]]);
const horizontal = (v: Vec3) => Math.hypot(v[0], v[2]);
const cases = [
  "Vince roll",
  "glass",
  "beer",
  "Vince pile",
  "Vince pile -3",
  "Vince roll -3",
  "Vince roll -30",
  "glass -3",
  "glass -30",
  "beer -3",
  "beer -30",
  "beer beside roll -3",
  "beer beside die -3",
  "beer isolated -3",
  "clear",
  "own roll",
  "keys",
  "deliberate crossing",
  "fast throw",
  "tracking loss",
] as const;

function play(mode: "tracked" | "controller", scenario: (typeof cases)[number], high = false) {
  const [label, below] = scenario.split(" -");
  const target = label.startsWith("beer") ? "beer" : label;
  const rise = below ? -Number(below) / 1000 : 0.006;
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
  const pile = (seat: string) =>
    list()
      .filter(
        (t) =>
          t.owner === seat &&
          t.where === "table" &&
          t.data.spot === "pile" &&
          t.kind === "stack" &&
          (seat === "You" || t.p[2] < 0.063),
      )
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
  function vessel() {
    let item: Thing;
    if (target === "glass") {
      item = list().find((o) => o.kind === "glass" && o.owner === "You")!;
      take(item);
    } else {
      // Close over the real case opening. The table creates the sealed bottle.
      const crate = list().find((o) => o.kind === "beer_case")!,
        at: Vec3 = [crate.p[0], crate.p[1] + halfOf(crate) + 0.06, crate.p[2]];
      const closed = carryPose(
        "left",
        config,
        { id: "", kind: "beer_bottle", p: at, q: [0, 0, 0, 1], radius: 0.03, halfHeight: 0.115, flat: false, where: "air" },
        at,
      );
      const approach = { ...closed, p: wristFor(closed.q, [0, -0.02, -0.08], at), pinch: 0, curl: CURLS.open };
      go(up(approach, 0.14), 40);
      go(approach, 14);
      step(8);
      h = { ...approach, pinch: closed.pinch, curl: closed.curl };
      step(24);
      item = list().find((o) => o.kind === "beer_bottle" && o.heldBy === "left")!;
      expect(item.data.sealed).toBe(true);
      go(up(h, 0.22), 16);
    }
    const [bx, bz] =
      label === "beer beside roll"
        ? [-0.215, 0.024]
        : label === "beer beside die"
          ? [0.155, 0.105]
          : label === "beer isolated"
            ? [0.19, 0.055]
            : [-0.125, 0.14];
    const put = carryPose("left", config, tablePort.shape(w, item.id)!, [bx, felt + halfOf(item) + 0.004, bz]);
    go(up(put, 0.16), 55);
    go(put, 18);
    step(20);
    expect(w.hands.left.holds).toBe(item.id);
    open();
    step(12);
    go(up(h, 0.2), 14);
    // Keep the empty hand well off the felt on the way back (no knock).
    go(up(rest, 0.17), 32);
    expect(item.asleep).toBe(true);
    expect(item.where).toBe("table");
    return item;
  }

  wait("ante");
  const pay = carryPose("left", config, take(pile("You")), [0, felt + 0.045, 0.09]);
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
  const blocker =
    target === "glass" || target === "beer"
      ? vessel()
      : target === "Vince pile"
        ? pile("Vince")
        : list().find((t) => t.owner === "Vince" && t.kind === "roll" && t.where === "table")!;
  expect(past(blocker.p)).toBe(false);
  if (target === "beer") {
    expect(reads.map((r) => r.move)).toMatchObject([{ do: "thing", name: "beer.take" }]);
    reads.length = 0;
  }
  const kind = scenario === "own roll" ? "roll" : scenario === "keys" ? "keys" : "stack";
  const obj = kind === "stack" ? pile("You") : list().find((t) => t.kind === kind && t.owner === "You" && t.where === "table")!;
  const shape = take(obj);
  const cross = scenario === "deliberate crossing",
    toss = scenario === "fast throw";
  const clear = target === "clear";
  const [x, z] = cross ? [0, 0.09] : toss ? [-0.2, 0.25] : clear ? [0.2, 0.25] : [blocker.p[0], blocker.p[2]];
  const aim: Vec3 = [x, (cross || clear ? felt : blocker.p[1] + halfOf(blocker)) + shape.halfHeight + rise, z];
  const to = carryPose("left", config, shape, aim);
  go(up(to, 0.11), 42);
  go(to, 14);
  step(30);
  if (toss) go({ ...to, p: add(to.p, [0.055, 0, -0.117]) }, 5);
  expect(w.game.pending).toEqual(pending);
  expect(w.game.view!.toCallStacks).toBe(0);
  expect(w.hands.left.holds).toBe(obj.id);
  expect(obj.heldBy).toBe("left");
  expect(past(aim)).toBe(cross);
  expect(past(obj.p)).toBe(cross);
  const held = obj.p.slice();
  if (toss) expect(horizontal(w.hands.more.left.v)).toBeGreaterThan(1);
  else expect(w.hands.more.left.v).toEqual([0, 0, 0]);
  const bottom = obj.p[1] - halfOf(obj),
    top = blocker.p[1] + halfOf(blocker);
  if (!cross && !toss && !clear) {
    expect(Math.hypot(obj.p[0] - blocker.p[0], obj.p[2] - blocker.p[2])).toBeLessThan(0.001);
    // The held stack is clamped to the pile and roll tops, but not to either vessel.
    if (below) expect(bottom - top).toBeCloseTo(target === "glass" || target === "beer" ? rise : 0, 7);
    else {
      expect(bottom - top).toBeGreaterThan(0);
      expect(bottom - top).toBeLessThan(0.007);
    }
  }
  lost = scenario === "tracking loss";
  open();
  const start = w.tick,
    commit = Math.round(config.game.commitSeconds * hz);
  let release = -1,
    slept = -1,
    firstPast = false;
  const trace: unknown[] = [];
  let edge: unknown = null;
  // B13810. Same release, two ways home. Observe the cash through the entire tail,
  // independently of the reader, including any brush AFTER a premature bet.
  const money = list().filter((g) => g.owner === "You" && (g.kind === "stack" || g.kind === "roll") && g !== obj);
  const roll = money.find((g) => g.kind === "roll")!;
  const initial = money.map((g) => ({ g, p: g.p.slice(), q: g.q.slice() }));
  const moving = new Set<string>();
  // Seed 2 physical offsets from the unchanged low traces. Neither the
  // expected ownership change nor the motion deadline uses a reader flag.
  const toSleep = toss ? 18 : 11;
  const extra = high ? 0 : cross ? 47 : mode === "tracked" ? 35 : 34;
  const due = start + toSleep + extra + 72;
  let touch = -1, firstTravel = -1, firstMotion = -1, lastMotion = -1;
  let settled: number[] = [];
  if (cross || toss) {
    expect(money.filter((g) => g.kind === "stack")).toHaveLength(before - 1);
    expect(roll.id).toBe("roll.You.0");
    expect(roll.asleep).toBe(true);
    expect(roll.where).toBe("table");
    expect(commit).toBe(72);
  }
  observe = (t) => {
    if (release < 0 && obj.heldBy === null) {
      release = t;
      expect(w.hands.left.tracked).toBe(!lost);
      expect(w.hands.more.left.sentTo ?? null).toBeNull();
      if (toss) expect(horizontal(obj.v)).toBeGreaterThan(1);
      trace.push({ release, held, p: obj.p.slice(), v: obj.v.slice() });
    }
    if (slept < 0 && obj.data.edge && edge !== obj.data.edge) {
      edge = obj.data.edge;
      trace.push({ t, edge, v: obj.v.slice() });
    }
    if (release >= 0 && slept < 0 && obj.where === "table" && obj.asleep) {
      slept = t;
      firstPast = past(obj.p);
      settled = [...obj.p, ...obj.q];
      trace.push({ slept, p: obj.p.slice(), firstPast });
    }
    if (!cross && !toss) return;
    expect(count()).toBe(t < due ? before : before - 1);
    expect(obj.data.spot).toBe(t < due ? "pile" : "pot");
    if (slept >= 0) {
      expect(obj.asleep && obj.where === "table" && obj.heldBy === null && past(obj.p)).toBe(true);
      expect([...obj.p, ...obj.q]).toEqual(settled);
    }
    for (const { g, p, q } of initial) {
      if (!g.asleep || g.p.some((x, i) => x !== p[i]) || g.q.some((x, i) => x !== q[i])) moving.add(g.id);
    }
    expect(roll.owner === "You" && roll.where === "table" && roll.heldBy === null).toBe(true);
    expect(past(roll.p)).toBe(false);
    expect(horizontal(roll.p) - radiusOf(roll)).toBeGreaterThan(LINE.radius);
    expect(roll.p[2]).toBeGreaterThan(radiusOf(roll));
    // pushWith records the empty grip point; the roll can already have slid this tick.
    const { p, holds } = w.things.handWas.left;
    const was = initial.find(({ g }) => g === roll)!.p;
    const near = Math.hypot(p[0] - was[0], p[2] - was[2]) <= HAND.pushRadiusM + radiusOf(roll);
    const low = Math.abs(p[1] - was[1]) <= HAND.palmBelowM + halfOf(roll);
    if (high) expect(near && low).toBe(false);
    if (touch < 0 && !roll.asleep) {
      expect(holds).toBeNull();
      expect([roll.data.byX, roll.data.byZ]).toEqual([p[0], p[2]]);
      expect(near && low).toBe(true);
      touch = t;
    }
    if (firstTravel < 0 && (roll.p[0] !== was[0] || roll.p[2] !== was[2])) firstTravel = t;
    if (Math.hypot(...roll.v) > 1e-4) {
      if (firstMotion < 0) firstMotion = t;
      lastMotion = t;
    }
  };
  if (!lost) {
    step(12);
    go(up(h, 0.13), 12);
    go(high ? up(rest, 0.18) : rest, 36);
  }
  step(start + commit + 10 * hz - w.tick);
  const note = JSON.stringify({ mode, scenario, high, aim, bottom, top, trace, touch, firstTravel, firstMotion, lastMotion, moving: [...moving], reads, events });
  if (process.env.XR_RELEASE_TRACE === "1") console.log(note);
  expect(release, note).toBe(start);
  expect(slept, note).toBeGreaterThanOrEqual(release);
  if (cross || toss) {
    expect(firstPast, note).toBe(true);
    expect(slept - release).toBe(toSleep);
    // One common landing per throw in both input modes, low and high.
    // Check the recorded position and quaternion, then exact stillness above.
    const landing = toss
      ? [-0.0693388211, 0.749, -0.0347113079, 0, -0.9758239421, 0, 0.2185580794]
      : [-0.0000001, 0.755, 0.062277832, 0, -0.9950737311, 0, 0.0991376305];
    landing.forEach((x, i) => expect(settled[i]).toBeCloseTo(x, 7));
    expect(roll.asleep).toBe(true);
    expect(obj.data.spot).toBe("pot");
    if (!high) {
      // Pin the original low path's second physical disturbance, not a moving
      // deadline derived from a read. First gentle contact can stop in one tick.
      expect([...moving], note).toEqual([roll.id]);
      expect(touch - slept).toBe(toss ? 29 : 38);
      expect(firstMotion - touch).toBe(toss ? 0 : 1);
      expect(firstTravel).toBe(firstMotion);
      expect(lastMotion - slept).toBe(extra);
      expect(reads, note).toEqual([{ tick: lastMotion + commit, move: { do: "push_stacks", stacks: 1 } }]);
      expect(events, note).toMatchObject([
        { tick: lastMotion + commit, event: { kind: "move", move: "bet", seat: "You", dollars: 10, stacks: 1 } },
      ]);
      expect(count()).toBe(before - 1);
      return;
    }
    expect([...moving], note).toEqual([]);
    expect([touch, firstTravel, firstMotion, lastMotion]).toEqual([-1, -1, -1, -1]);
    expect(reads).toEqual([{ tick: slept + commit, move: { do: "push_stacks", stacks: 1 } }]);
    expect(events).toMatchObject([
      { tick: slept + commit, event: { kind: "move", move: "bet", seat: "You", dollars: 10, stacks: 1 } },
    ]);
    expect(count()).toBe(before - 1);
    return;
  }
  expect(firstPast, note).toBe(false);
  expect(past(obj.p), note).toBe(false);
  expect(reads, note).toEqual([]);
  expect(events, note).toEqual([]);
  expect(count()).toBe(before);
  expect(w.game.pending).toEqual(pending);
  expect(obj.owner).toBe("You");
  expect(obj.where).toBe("table");
  expect(obj.heldBy).toBeNull();
  if (kind === "stack") expect(obj.data.spot).toBe("pile");
  if (clear) expect(Math.hypot(obj.p[0] - x, obj.p[2] - z)).toBeLessThan(OWN_PLACE_M);
  // A stack may sit on another one but cannot cut through its neighbour, even on a lost grip.
  const overlaps = list().filter(
    (g) =>
      g !== obj &&
      g.where === "table" &&
      g.heldBy === null &&
      depthBetween(footprintOf(obj), footprintOf(g)) > 0 &&
      Math.min(obj.p[1] + halfOf(obj), g.p[1] + halfOf(g)) - Math.max(obj.p[1] - halfOf(obj), g.p[1] - halfOf(g)) > OWN_PLACE_M,
  );
  expect(
    overlaps.map((g) => g.id),
    note,
  ).toEqual([]);
}

for (const mode of ["tracked", "controller"] as const)
  describe(mode + " live stake release", () => {
    for (const scenario of cases) it(scenario, { timeout: 300_000 }, () => play(mode, scenario));
    for (const scenario of ["deliberate crossing", "fast throw"] as const)
      it(scenario + " high withdrawal", { timeout: 300_000 }, () => play(mode, scenario, true));
  });
