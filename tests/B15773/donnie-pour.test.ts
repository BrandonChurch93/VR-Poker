// Programmatic game input only. No hands, renderer, speaker or audio device proof.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptedSource } from "../../src/core/inputs";
import { drummingAt } from "../../src/scenes/donnie/built/drum-cue";
import { actionMarks } from "../../src/scenes/sal/puppet/api";
import { readTheList } from "../../src/sound/testing/listread";
import { hasLineFile } from "../../src/talk/system";

function firstDrum(pour: boolean) {
  const { engine, setSource } = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
  const w = engine.world, d = w.men.Donnie;
  while (w.tick < 12000 && d.action !== "drum the rail") engine.step(1);
  expect(d.action).toBe("drum the rail");
  const since = d.actionSince, until = d.actionUntil;
  const marks = actionMarks(w, "Donnie").filter(m => m.mark === "knock").map(m => m.tick);
  expect(marks).toHaveLength(6);
  const input = marks[0]! + 1;
  if (pour) setSource(scriptedSource([{ tick: input, moves: [{ do: "pour_for", man: "Donnie" }] }], config));
  const pours: number[] = [], lines: number[] = [];
  const samples = [];
  while (w.tick < until) {
    const t = w.tick;
    engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "drink_poured_for" && e.man === "Donnie") pours.push(e.tick);
    }
    for (const l of w.talk.started) {
      if (l.lineId === "C2.12" && l.speaker === "Donnie" && !l.notLoaded) lines.push(l.startTick);
    }
    if (marks.includes(t)) samples.push({ t, post: w.tick, atT: drummingAt(w, t), atNext: drummingAt(w, t + 1),
      action: d.action, origin: d.actionSince, line: d.lineId, face: d.faceLineId });
  }
  const plays = w.sound.events.filter(e => e.tick >= since && e.tick < until && e.action === "play");
  const taps = plays.filter(e => e.id === "table.fingertap").map(e => e.tick);
  const voices = plays.filter(e => e.kind === "line" && e.id === "C2.12" && e.source === "Donnie.mouth" &&
    !e.silent && e.gain > 0).map(e => e.tick);
  const trace = { pour, since, until, marks, input: pour ? input : null, pours, lines, voices,
    loaded: hasLineFile(w, "C2.12"), samples, taps };
  console.log(JSON.stringify(trace));
  return trace;
}

it("no rail knock when Donnie's own voiced pour response has stopped his fingers", async () => {
  console.log((await readTheList()).said);
  const a = firstDrum(false), b = firstDrum(true);
  expect([b.since, b.until, b.marks]).toEqual([a.since, a.until, a.marks]);
  expect([a.pours, a.lines, a.voices]).toEqual([[], [], []]);
  expect(a.taps).toEqual(a.marks);
  expect(a.samples).toHaveLength(6);
  expect(a.samples.every(s => s.atT && s.atNext)).toBe(true);
  expect(b.samples[0]).toEqual(a.samples[0]);
  expect(b.pours).toEqual([b.input]);
  expect(b.loaded).toBe(true);
  expect(b.lines).toHaveLength(1);
  expect(b.voices).toEqual(b.lines);
  expect(b.lines[0]!).toBeGreaterThanOrEqual(b.input!);
  expect(b.samples.some(s => s.t >= b.lines[0]! && s.action === "drum the rail" &&
    s.origin === b.since && !s.atT && !s.atNext)).toBe(true);
  expect(b.taps).toEqual(b.samples.filter(s => s.atT).map(s => s.t));
}, 45_000);
