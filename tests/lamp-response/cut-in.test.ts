// B14246, kit/11-TALK §4 (rules 1, 7 and Interruption). Silent lengths:
// reach during a level-1 call or a level-3 exchange on the original controller path.
// No event, line, action, body state or gameplay decision is injected.
import { expect, test } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine, type Vec3 } from "../../src/core/world";
import { lerp3, sub } from "../../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { lampPlaces } from "../../src/scenes/room/room";
import { gestureAt } from "../../src/scenes/men/gesture";
import { cardsAt, fanUpOf, handOf } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { linesSetOff } from "../../src/talk/system";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const gap = Math.round(config.talk.betweenCausesSeconds * config.clock.tickHz);
const backAt = 1500;
const warning = "E5.04";

function run(preset: "night.later" | "hand.before-draw", pull: boolean) {
  const n = startNight({ preset, seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, base = w.tick;
  const [x, y, z] = lampPlaces(w.room).handle;
  const rest: Vec3 = [x + 0.25, y - 0.30, z + 0.30];
  const grip: Vec3 = [x + 0.02, y - 0.03, z + 0.09];
  const low: Vec3 = [grip[0], grip[1] - 0.06, grip[2]];
  n.setSource(controllerHands(at => {
    const t = at - base, j = t - backAt;
    let p = rest;
    if (pull && t < 142) {
      if (t < 40) p = lerp3(rest, grip, (t + 1) / 40);
      else if (t < 52) p = grip;
      else if (t < 72) p = lerp3(grip, low, (t - 51) / 20);
      else if (t < 112) p = low;
      else p = lerp3(low, rest, (t - 111) / 30);
    }
    if (j >= 0 && j < 100) p = lerp3(rest, grip, Math.min(1, (j + 1) / 40, (99 - j) / 40));
    return {
      head: { p: [x, y - 0.25, z + 0.45], q: [0, 0, 0, 1] },
      left: { grip: { p: sub([x - 0.25, rest[1], rest[2]], GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: 0, squeeze: 0 },
      right: { grip: { p: sub(p, GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: Number(pull && t >= 40 && t < 82), squeeze: 0 },
    };
  }, stillInputs(0, config)));
  const events: string[] = [], lines: SpokenLine[] = [];
  const seats = ["You", "Sal", "Vince", "Donnie"] as const;
  const table = () => ({
    step: w.game.stepNumber, turn: w.game.view!.turn,
    stacks: [...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks],
    pot: potOf(w.things).map(t => [t.id, t.owner, t.heldBy, ...t.p, ...t.q]),
    hand: handOf(w.things, "Sal").map(c => [c.id, c.owner, c.data.slot, c.data.index]),
  });
  const steps = new Set<number>();
  let before: ReturnType<typeof table> | undefined;
  let cue = -1, queued = false, cover = -1;
  let playing: SpokenLine | undefined;
  for (let i = 0; i < backAt + 400; i++) {
    const tick = w.tick;
    n.engine.step(1);
    for (const e of w.game.happenings) if (e.kind === "thing_done") {
      events.push(e.name);
      if (i >= backAt && e.name === "lamp.reach") {
        cue = tick;
        playing = w.talk.speaking.find(l => l.startTick < tick && l.endTick > tick);
        queued = linesSetOff(w).includes(warning);
      }
    }
    lines.push(...w.talk.started);
    const g = gestureAt(w.men.Sal, w.tick, k);
    if (g?.id === warning) {
      if (cover < 0) cover = w.tick;
      steps.add(g.step);
    }
    if (i < backAt || !pull) continue;
    expect(w.talk.speaking.filter(l => l.what === "line").length).toBeLessThanOrEqual(1);
    const now = table();
    before ??= now;
    expect(now).toEqual(before);
    expect(now.stacks).toEqual([...seats.map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))]);
    if (preset === "hand.before-draw" && g?.id === warning && g.share === 1) {
      const row = cardsAt(w.things, "row", "Sal");
      expect(row).toHaveLength(5);
      expect(row.every(c => !c.data.faceUp && c.heldBy == null && fanUpOf(c) === 0)).toBe(true);
    }
  }
  if (pull && preset === "hand.before-draw") {
    const fan = cardsAt(w.things, "fan", "Sal");
    expect(fan).toHaveLength(5);
    expect(fan.every(c => fanUpOf(c) === 1)).toBe(true);
  }
  return { cue, events, playing, queued, lines, cover, steps, pulls: w.room.lamp.pulls };
}

test("a return reach without a pull never queues, says or acts the warning", () => {
  const r = run("hand.before-draw", false);
  expect(r.events).toEqual(["lean.cards", "lamp.reach"]);
  expect(r.pulls).toBe(0);
  expect(r.queued).toBe(false);
  expect(r.lines.some(l => l.lineId === warning)).toBe(false);
  expect(r.cover).toBe(-1);
}, 60000);

test.each([
  ["night.later", "A1.11"],
  ["hand.before-draw", "D1.44"],
] as const)("%s: first-entry cut-in waits for %s and cause spacing, not the rest of an exchange", (preset, prior) => {
  const r = run(preset, true);
  const reached = ["lamp.reach", "lamp.out", "lamp.reach"];
  expect(r.events).toEqual(preset === "night.later" ? reached : ["lean.cards", ...reached]);
  expect(r.pulls).toBe(1);
  expect(r.queued).toBe(true);
  expect(r.playing).toMatchObject({ lineId: prior, cutTick: null });
  const legal = Math.max(r.playing!.endTick, r.playing!.startTick + gap);
  const after = r.lines.filter(l => l.startTick >= r.cue);
  expect(after[0]).toMatchObject({ lineId: warning, speaker: "Sal", startTick: legal, setOffTick: r.cue });
  expect(after.filter(l => l.lineId === warning)).toHaveLength(1);
  expect(after.some(l => l.momentId === r.playing!.momentId)).toBe(false);
  expect(r.cover).toBeGreaterThanOrEqual(legal);
  expect(r.cover).toBeLessThanOrEqual(legal + k + 1);
  expect([...r.steps]).toEqual(Array.from({ length: 30 }, (_, i) => i));
}, 90000);
