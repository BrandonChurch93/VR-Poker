// QA #5: the same live table as the mouse tests. Only the poses are scripted.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { clearances, underFelt } from "../src/hands/bench";
import { add, dist, sub } from "../src/hands/math";
import { BOUND } from "../src/hands/reach";
import { shoulderFor, shoulderOf } from "../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { deckCards } from "../src/scenes/table/cards";
import { heldUpTo, UP } from "../src/scenes/table/drinks";
import { mouthOf } from "../src/scenes/table/peanut";
import { mouthPointOf, POUR } from "../src/scenes/table/pour";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const id = "glass.You";
const wait = (seconds: number): ScriptStep => ({ do: "wait", seconds });

function seated() {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false, mode: "live" });
  const { engine } = night, w = engine.world;
  const make = () => scriptedHands(config, tablePort, engine.ctx.random);
  let hands = make();
  night.setSource({ name: hands.name, at(tick, world) {
    const input = hands.at(tick, world);
    if (input.presses.length) throw Error("Named input at " + tick);
    return input;
  } });
  engine.step(268);
  const glass = w.things.list.find(t => t.id === id)!;
  const home = structuredClone(w.hands.head.p);
  const poker = () => {
    const { handNumber, phase, stage, turn, potStacks, seats } = w.game.view!;
    return JSON.stringify([w.game.pending, w.game.stepNumber, handNumber, phase, stage, turn, potStacks, seats]);
  };
  const deck = () => deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot, t.where, t.heldBy, t.p, t.q]);
  const before = poker(), cards = structuredClone(deck());
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(cards).toHaveLength(52);
  expect(glass.data.fill).toBe(0.5);
  const cues: string[] = [], lines: string[] = [];
  let arm = 0, grip = -1, settled = -1;
  function run(step: ScriptStep) {
    const from = w.tick, start = structuredClone(glass.p);
    hands.add([step]);
    while (!hands.idle() && w.tick < from + 700) {
      const tick = w.tick;
      // Restore the hand source during the lift, without rewinding game time.
      if (tick === from + 32 && (step.do === "sip" || step.do === "toast")) {
        expect(hands.skipped).toEqual([]);
        const state = JSON.parse(JSON.stringify(hands.save()));
        hands = make();
        hands.load(state);
      }
      engine.step(1);
      if (poker() !== before) throw Error("Poker changed at " + tick);
      if (glass.heldBy === "right" && grip < 0) grip = tick;
      if (grip >= 0 && (glass.heldBy !== "right" || w.hands.right.holds !== id)) throw Error("Lost grip at " + tick);
      if (grip >= 0 && settled < 0 && w.hands.right.gripBlend === 1) settled = tick;
      const lean = sub(w.hands.head.p, home), withHead = w.hands.more.bodyWithHead;
      for (const side of ["right", "left"] as const) {
        const wrist = w.hands[side].wrist;
        arm = Math.max(arm, dist(wrist.p, add(shoulderOf(side), lean)), dist(wrist.p, shoulderFor(side, { ...wrist, lean, withHead })));
      }
      const gap = clearances(w);
      if (!(gap.hands >= 0 && gap.head >= 0 && underFelt(w, { port: tablePort }) <= 0)) throw Error("Collision at " + tick);
      const actions = w.things.happened.filter(h => h.what === "activity" && (h.cue === "sip" || h.cue === "glass.up"));
      const events = w.game.happenings.filter(e => e.kind === "thing_done");
      if (actions.length !== w.hands.moves.length || events.length !== actions.length) throw Error("Unpaired move at " + tick);
      for (const h of actions) {
        if (h.what !== "activity") throw Error("Not a gesture");
        expect([h.id, glass.heldBy, w.hands.right.holds]).toEqual([id, "right", id]);
        if (h.cue === "sip") {
          expect(dist(mouthPointOf(glass), mouthOf(w))).toBeLessThanOrEqual(POUR.atMouthM);
          expect(h.speed).toBeGreaterThan(0);
          expect(glass.data.sipTick).toBe(tick);
        } else {
          expect(heldUpTo(w, glass)).toBe(h.on);
          expect(tick - Number(glass.data.upSince)).toBe(Math.round(UP.seconds * config.clock.tickHz));
        }
        const man = h.on === "Vince" ? "Vince" : null;
        expect(w.hands.moves).toContainEqual({ do: "thing", name: h.cue, man, happenedTick: tick });
        expect(events).toContainEqual(expect.objectContaining({ name: h.cue, man, tick, happenedTick: tick }));
        cues.push([tick, h.cue, h.on].join(" "));
      }
      for (const l of w.talk.started) if (/^C[13]\./.test(l.lineId)) {
        expect(l.startTick).toBe(tick);
        expect(l.notLoaded).not.toBe(true);
        expect(w.sound.events.filter(e => e.tick === tick && e.kind === "line" && e.id === l.lineId &&
          !e.silent && e.action === "play")).toHaveLength(1);
        lines.push([l.setOffTick, tick, l.speaker, l.momentId, l.lineId].join(" "));
      }
    }
    expect(hands.idle()).toBe(true);
    expect(hands.skipped).toEqual([]);
    expect(arm).toBeLessThanOrEqual(BOUND.armM);
    expect(deck()).toEqual(cards);
    if (step.do !== "take") expect(dist(glass.p, start)).toBeLessThan(1e-6);
    expect(dist(w.hands.head.p, home)).toBeLessThan(1e-6);
  }
  run({ do: "take", hand: "right", thing: id });
  expect([grip, settled, w.tick]).toEqual([313, 319, 357]);
  run(wait(1));
  expect(w.tick).toBe(417);
  function finish() {
    run(wait(7));
    expect(glass.data.wetL ?? 0).toBe(0);
    console.log("QA5", { cues, lines, arm, fill: glass.data.fill });
    return { cues, lines };
  }
  return { run, glass, finish };
}

it("four small sips: Sal notices the first and Vince answers the fourth", () => {
  const { run, glass, finish } = seated();
  for (const tipDegrees of [48, 49.5, 51, 52.5]) {
    if (tipDegrees !== 48) run(wait(1.5));
    const before = Number(glass.data.fill);
    run({ do: "sip", hand: "right", tipDegrees, seconds: 0 });
    expect(Number(glass.data.fill)).toBeLessThan(before);
  }
  expect(finish()).toEqual({
    cues: ["509 sip You", "789 sip You", "1064 sip You", "1330 sip You"],
    lines: ["509 521 Sal C1.m01 C1.01", "1330 1375 Vince C1.m02 C1.03"],
  });
  expect(glass.data.fill).toBeCloseTo(0.4203952, 6);
});

for (const directed of [false, true]) {
  it(directed ? "only Vince answers his toast" : "all three answer one toast to the table", () => {
    const { run, glass, finish } = seated();
    run({ do: "toast", hand: "right", at: directed ? [-0.335, 0.09] : [0, 0.16], seconds: 1 });
    expect(finish()).toEqual(directed ? {
      cues: ["517 glass.up Vince"], lines: ["517 562 Vince C3.m01 C3.06"],
    } : {
      cues: ["483 glass.up middle"],
      lines: ["483 495 Sal C3.m02 C3.07", "483 582 Donnie C3.m02 C3.08", "483 812 Vince C3.m02 C3.09"],
    });
    expect(glass.data.fill).toBe(0.5);
  });
}
