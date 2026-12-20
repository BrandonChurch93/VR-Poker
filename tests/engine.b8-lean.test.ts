import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { activityReader } from "../src/core/activity";
import { config } from "../src/core/config";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";
import { dist, norm, qNorm, sub } from "../src/hands/math";
import { fanAimIn } from "../src/scenes/table/fanhold";

const half = config.clock.tickHz / 2;
const seat = stillInputs(0, config).head.p;
function sight(p: Vec3, at: Vec3): Pose {
  const [x, y, z] = norm(sub(at, p));
  return { p, q: qNorm([y, -x, 0, 1 - z]) };
}

// Detector-only boundary samples. Keep them separate from the night below:
// a sample is NOT evidence of a deal, a hand input or a spoken answer.
function detector() {
  const { engine } = startNight({ preset: "night.later", seed: 1987 });
  const reader = activityReader(() => null);
  const w = engine.world;
  const card = w.things.list.find(t => t.kind === "card")!;
  w.game.started = true;
  w.things.list = [card];
  w.room.lamp.on = true;
  card.owner = "Donnie";
  card.where = "table";
  card.data = { spot: "row" };
  card.p = [0, 1, 0.1];
  reader.init(w, engine.ctx);
  const events: string[] = [];
  const read = (count: number, eye: Vec3 = [0, 1, 0.6], at = card.p) => {
    w.hands.head = sight(eye, at);
    for (let i = 0; i < count; i++) {
      w.hands.moves = [];
      reader.step(w, stillInputs(w.tick, config), w.tick, engine.ctx);
      for (const m of w.hands.moves) if (m.do === "thing" && m.name === "lean.cards") {
        events.push(m.man!);
      }
      w.tick++;
    }
  };
  return { read, card, w, events };
}

it("half a second on one neighbour: leaving the cone or changing owner breaks the count", () => {
  const { read, card, events } = detector();
  read(half - 1);
  read(1, [0, 1, 0.6], [0.25, 1, 0.1]); // 26.57 degrees
  read(half - 1);
  card.owner = "Vince";
  read(half - 1);
  expect(events).toEqual([]);
  read(1);
  expect(events).toEqual(["Vince"]);
  read(3 * half);
  expect(events).toHaveLength(1);
  read(1, seat);
  read(half, [0, 1, 0.6], [0.23, 1, 0.1]); // 24.70 degrees
  expect(events).toEqual(["Vince", "Vince"]);
});

it("horizontal progress toward the card, not downward or sideways travel; close reach still works", () => {
  const { read, card, events } = detector();
  read(half, seat);
  read(half, [0, 1, 0.9]);
  read(half, [0.32, 1, 0.7]); // 0.68 m away, only 0.20 m toward
  read(half, [0, 1, 0.661]);
  card.p = [0, 1, -0.121];
  read(half);
  expect(events).toEqual([]);
  card.p = [0, 1, -0.119];
  read(half);
  expect(events).toEqual(["Donnie"]);
  read(1, seat);
  card.p = [0, 1, 0.4];
  read(half, [0, 1, 0.85]); // original proximity, no long lean
  expect(events).toEqual(["Donnie", "Donnie"]);
});

it("no extra distance in darkness, on a path, on our own or Sal's cards, or during a grip", () => {
  const { read, card, w, events } = detector();
  w.room.lamp.on = false;
  read(half);
  w.room.lamp.on = true;
  card.data.path = "deal";
  read(half);
  delete card.data.path;
  for (const owner of ["You", "Sal", null]) {
    card.owner = owner;
    read(half);
  }
  card.owner = "Vince";
  card.where = "away";
  read(half);
  card.where = "table";
  w.hands.right.holds = "stack.You.1";
  read(half);
  w.hands.right.holds = null;
  w.hands.left.pinch = 1;
  read(half);
  w.hands.left.pinch = 0;
  read(half - 1);
  expect(events).toEqual([]);
  read(1);
  expect(events).toEqual(["Vince"]);
});

it("dealt table: eye poses alone reach the visible fan then the row, not the poker turn", () => {
  const n = startNight({ preset: "hand.before-draw", seed: 1987, byHands: true,
    autoplay: false, memory: { nightsPlayed: 3, lastNightBust: false, heard: [] } });
  const { engine } = n, w = engine.world;
  for (let i = 0; i < 2000 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
  const pending = structuredClone(w.game.pending), stepNumber = w.game.stepNumber;
  const peeks: string[] = [], answers: string[] = [];
  let head = stillInputs(w.tick, config).head;
  n.setSource({ name: "tracked", at: tick => ({ ...stillInputs(tick, config), head }) });
  function hold(ticks: number) {
    for (let i = 0; i < ticks; i++) {
      const tick = w.tick;
      engine.step(1);
      if (w.game.stepNumber !== stepNumber) throw new Error("Poker advanced at " + tick);
      for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === "lean.cards") {
        peeks.push(h.man + "@" + h.happenedTick);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("B8.")) {
        answers.push(l.speaker + ":" + l.lineId + "@" + l.setOffTick);
      }
      if (w.things.happened.some(h => h.what === "grabbed")) throw new Error("Grab at " + tick);
    }
  }
  for (const man of ["Donnie", "Vince"] as const) {
    const t = w.things.list.find(t => t.kind === "card" && t.owner === man && t.data.slot === 2)!;
    const point = fanAimIn(w, w.tick)(t) ?? t.p;
    // Vince's E endpoint. Stop 22 mm short of Donnie's E endpoint to leave
    // every invisible card centre outside the short lean's 0.72 m range.
    const eye: Vec3 = man === "Donnie" ? [0.105, 1.136, 0.665] : [-0.0256, 1.0724, 0.4692];
    if (man === "Donnie") {
      expect(dist(point, t.p)).toBeGreaterThan(0.2);
      expect(w.things.list.filter(c => c.kind === "card" && c.owner === man)
        .every(c => dist(c.p, eye) > 0.72)).toBe(true);
    }
    head = sight(seat, point);
    hold(40);
    const when = w.tick + half - 1;
    head = sight(eye, point);
    hold(90);
    head = sight(seat, point);
    hold(420);
    expect(peeks.at(-1)).toBe(man + "@" + when);
    expect(w.game.pending).toEqual(pending);
  }
  console.log("B8 from eyes", peeks, answers);
  expect(peeks).toHaveLength(2);
  expect(answers).toEqual([
    "Donnie:B8.06@" + peeks[0].split("@")[1], "Sal:B8.10@" + peeks[0].split("@")[1],
    "Vince:B8.03@" + peeks[1].split("@")[1], "Sal:B8.11@" + peeks[1].split("@")[1],
  ]);
}, 90000);
