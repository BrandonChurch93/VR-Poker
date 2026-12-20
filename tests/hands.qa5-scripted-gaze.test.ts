// kit/09 #5, scripted companion to hands.qa5-gaze. No named interactions:
// these steps supply only the poses the ordinary activity reader sees.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { add, dist, qAngle, qNorm, rot, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MOUSE_LEAN } from "../src/hands/sources/mouse";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { deckCards } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;
const gaze = (yawDegrees: number, seconds: number, backM = 0): ScriptStep =>
  ({ do: "gaze", yawDegrees, pitchDegrees: 30, backM, seconds });

function seated() {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false, mode: "live" });
  const { engine } = n, w = engine.world;
  const h = scriptedHands(config, tablePort, engine.ctx.random);
  n.setSource(h);
  engine.step(268);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  return { engine, w, h };
}

function play(step: ScriptStep) {
  const { engine, w, h } = seated();
  const pose = () => [w.hands.head, w.hands.left.wrist, w.hands.right.wrist];
  const poker = () => {
    const { handNumber, phase, stage, turn, turnStartedTick, potStacks, seats } = w.game.view!;
    return structuredClone({ handNumber, phase, stage, turn, turnStartedTick, potStacks, seats,
      pending: w.game.pending, step: w.game.stepNumber,
      deck: deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot, t.where, t.heldBy, t.p, t.q]) });
  };
  const home = structuredClone(pose()), before = poker();
  expect(before.deck).toHaveLength(52);
  const events: string[] = [], answers: string[] = [];
  let speed = 0, turn = 0, back = 0, arm = 0;
  h.add([step]);
  while (w.tick < 940) {
    const tick = w.tick, was = w.hands.head;
    engine.step(1);
    const head = w.hands.head, offset = sub(head.p, home[0].p);
    speed = Math.max(speed, dist(head.p, was.p) * hz);
    turn = Math.max(turn, qAngle(qNorm(head.q), qNorm(was.q)) * hz * 180 / Math.PI);
    back = Math.max(back, offset[2]);
    if (offset[2] > 1e-6 && !w.hands.more.bodyWithHead) throw new Error("Shoulders left behind at " + tick);
    for (const side of ["left", "right"] as const) {
      const hand = w.hands[side];
      if (hand.holds !== null) throw new Error("Grabbed " + hand.holds);
      arm = Math.max(arm, dist(hand.wrist.p, add(shoulderOf(side), offset)));
    }
    if (w.game.stepNumber !== before.step) throw new Error("Poker advanced at " + tick);
    for (const move of w.hands.moves) expect(move.do).toBe("thing");
    for (const e of w.game.happenings) if (e.kind === "thing_done") {
      expect([e.tick, e.happenedTick]).toEqual([tick, tick]);
      expect(w.hands.moves).toContainEqual(expect.objectContaining({ do: "thing", name: e.name, happenedTick: tick }));
      events.push([tick, e.name, e.man].filter(Boolean).join(" "));
    }
    for (const l of w.talk.started) if (/^C1[12]\./.test(l.lineId)) {
      expect(l.startTick).toBe(tick);
      expect(l.notLoaded).not.toBe(true);
      expect(w.sound.events.filter(s => s.kind === "line" && s.action === "play" &&
        !s.silent && s.tick === tick && s.id === l.lineId)).toHaveLength(1);
      answers.push([l.setOffTick, tick, l.speaker, l.momentId, l.lineId].join(" "));
    }
  }
  console.log(step, { events, answers, back, speed, turn, arm });
  expect(speed).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond + 1e-5);
  expect(turn).toBeLessThanOrEqual(180.01);
  expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
  expect(back).toBeCloseTo(step.do === "recline" || (step.do === "gaze" && step.backM) ? MOUSE_LEAN.mostM : 0, 6);
  expect(h.skipped).toEqual([]);
  expect(h.idle()).toBe(true);
  expect(pose()).toEqual(home);
  expect(w.hands.more.bodyWithHead).toBeUndefined();
  expect(poker()).toEqual(before);
  return { events, answers };
}

it("turn and sit back: Vince answers only the last sustained look", () => {
  const { events, answers } = play(gaze(-33, 7, 0.45));
  expect(events.slice(-3)).toEqual(["360 stare.start Vince", "375 lean.back", "775 stare.end Vince"]);
  expect(answers).toEqual(["375 387 Sal C12.m01 C12.01", "660 749 Vince C11.m02 C11.06"]);
});
it("turn up to Sal and return", () => {
  expect(play(gaze(0, 6))).toEqual({ events: ["278 stare.start Sal", "650 stare.end Sal"],
    answers: ["578 578 Sal C11.m01 C11.01"] });
});
it("turn right to Donnie and return", () => {
  expect(play(gaze(44, 6))).toEqual({ events: ["291 stare.start Donnie", "667 stare.end Donnie"],
    answers: ["591 591 Donnie C11.m03 C11.10"] });
});
it("recline without a turn: Sal answers once", () => {
  expect(play({ do: "recline", seconds: 2 })).toEqual({ events: ["375 lean.back"],
    answers: ["375 387 Sal C12.m01 C12.01"] });
});
it("stay on the pink light for both men", () => {
  expect(play(gaze(19, 5))).toEqual({ events: ["403 look.pink_light", "622 look.pink_light.end"],
    answers: ["403 415 Sal C12.m02 C12.04", "403 538 Donnie C12.m02 C12.05"] });
});
it("leave the light before Donnie: only Sal speaks", () => {
  expect(play(gaze(19, 3))).toEqual({ events: ["403 look.pink_light", "502 look.pink_light.end"],
    answers: ["403 415 Sal C12.m02 C12.04"] });
});
it("glance at Sal: no delayed reply", () => {
  expect(play(gaze(0, 0.3))).toEqual({ events: ["278 stare.start Sal", "309 stare.end Sal"], answers: [] });
});
it("waiting alone never starts either action", () => {
  expect(play({ do: "wait", seconds: 6 })).toEqual({ events: [], answers: [] });
});

it("mouse bounds, same-tick reads and JSON restores across travel, hold and return", () => {
  const { engine, w, h } = seated();
  const neutral = h.at(267, w);
  h.add([{ do: "gaze", yawDegrees: 130, pitchDegrees: 80, backM: 2, seconds: 2 }]);
  const copy = scriptedHands(config, tablePort, engine.ctx.random);
  for (const tick of [300, 389, 485]) {
    const sample = h.at(tick, w);
    copy.load(JSON.parse(JSON.stringify(h.save())));
    expect(copy.at(tick, w)).toEqual(sample);
    if (tick === 389) {
      const [x, y, z] = rot(sample.head.q, [0, 0, -1]);
      expect(Math.atan2(x, -z) * 180 / Math.PI).toBeCloseTo(60, 4);
      const base = Math.atan2(config.seat.tableHeightM - neutral.head.p[1], neutral.head.p[2] - 0.12);
      expect((Math.asin(y) - base) * 180 / Math.PI).toBeCloseTo(30, 4);
      expect(sample.head.p[2] - neutral.head.p[2]).toBeCloseTo(0.45, 6);
    }
    expect(copy.at(tick + 25, w)).toEqual(h.at(tick + 25, w));
  }
  expect(copy.at(570, w)).toEqual(h.at(570, w));
  expect(h.at(570, w)).toEqual({ ...neutral, tick: 570 });
  expect(h.idle()).toBe(true);
  expect(copy.save()).toEqual(h.save());
});
