import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine } from "../../src/core/world";
import { faceAt, reaimFaceEyes, turnAt } from "../../src/faces/face";
import { readPerformance } from "../../src/faces/performance";
import type { FaceInput } from "../../src/faces/types";
import { gameNumbers } from "../../src/game/numbers";
import { faceRowWorld } from "../../src/scenes/men/facerow";
import { frameOf, plainSeatedHead } from "../../src/scenes/sal/puppet/pose";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { usePress } from "../../src/shop/gags";
import { readTheList } from "../../src/sound/testing/listread";
import row from "../../public/faces/G5.15.json";

// A reaction test, not a hand-use test. Hold the first ante until Sal is
// answering the tonic. Never request a row, write his state or run a gag.
it("Sal tosses the new hair once while shuffling, before his queued G5.15", async () => {
  await readTheList();
  const performance = readPerformance(row);
  expect(performance).not.toBeNull();
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const { engine, set } = night, w = engine.world;
  const presses: string[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const frame = stillInputs(tick, config);
    frame.presses.push(...presses.splice(0));
    return frame;
  } });
  const lines: SpokenLine[] = [];
  const step = (press?: string) => {
    if (press) presses.push(press);
    engine.step(1);
    lines.push(...w.talk.started);
    for (const h of w.game.happenings) if (h.kind === "move_refused") throw Error(JSON.stringify(h));
  };
  const until = (done: () => boolean) => {
    for (let i = 0; i < 5000 && !w.game.over && !done(); i++) step();
    expect(done(), JSON.stringify([w.tick, w.game.pending, lines.map(l => l.lineId)])).toBe(true);
  };
  const balance = () => {
    const v = w.game.view!;
    expect(worthOf(potOf(w.things))).toBe(v.potStacks);
    for (const s of ["Sal", "Vince", "Donnie", "You"] as const)
      expect(worthOf(moneyOf(w.things, s))).toBe(v.seats[s].stacks);
    return [v.potStacks, v.seats.You.stacks, w.shop.card.dollars];
  };
  const queued = () => lines.filter(l => l.lineId === "G5.15");
  const events = () => set.shop.dispatchedEvents().filter(e => e.event === "use.tonic.shuffle");
  until(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  step("shop.buy:tonic");
  until(() => w.shop.bought.some(b => b.item === "tonic"));
  step(usePress({ item: "tonic", kind: "open" }));
  step(usePress({ item: "tonic", kind: "shake_on_man", man: "Sal" }));
  until(() => w.talk.speaking.some(l => l.lineId === "G5.13"));
  expect(events()).toHaveLength(0);
  expect(w.shop.hair).toMatchObject({ salBald: false, salNewHairCut: false, salSidesCut: false });
  step("move:" + JSON.stringify({ do: "push_stacks", stacks: gameNumbers().anteStacks }));
  until(() => events().length > 0);
  const event = events()[0], cue = event.dispatchedTick;
  expect(event.raisedTick).toBe(cue);
  expect(w.game.happenings.some(h => h.kind === "shuffle_started")).toBe(true);
  const cash = balance();
  const per = config.clock.tickHz / config.faces.stepHz;
  const shuffle = new Set<number>();
  const motion: { tick: number; lift: number; pitch: number }[] = [];
  // Compare the same stepped pose with the reduced face world used by
  // viewers (no shop). This removes ordinary gaze, speaking and deck motion.
  const sample = (tick: number) => {
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      const world = faceRowWorld(w, man);
      const input: FaceInput = { world, man, tick, config,
        performance: world.men[man].lineId === "G5.15" ? performance : null,
        seat: { eyes: plainSeatedHead(man), forward: frameOf(man).f, up: [0, 1, 0] } };
      const { shop, ...reduced } = world;
      const base = faceAt({ ...input, world: reduced });
      const face = faceAt(input);
      if (man !== "Sal") {
        expect(face).toEqual(base);
        continue;
      }
      const turn = turnAt(input);
      expect(turn.head).toEqual(face.head);
      expect(turn.shoulders).toEqual(face.shoulders);
      const appliedLook = { headYaw: turn.head.yaw, headPitch: turn.head.pitch, shouldersYaw: turn.shoulders.yaw };
      const applied = faceAt({ ...input, appliedLook });
      expect(applied.head).toEqual(face.head);
      expect(turnAt({ ...input, appliedLook }).head).toEqual(face.head);
      // faceAt steps its live aim; reaimFaceEyes takes an already-stepped tick.
      expect(applied.eyes).toEqual(reaimFaceEyes(face, world, face.step * per, config, input.seat).eyes);
      expect(face.head.yaw).toBe(base.head.yaw);
      expect(face.shoulders).toEqual(base.shoulders);
      expect(face.line).toEqual(base.line);
      const lift = (base.head.pitch - face.head.pitch) * 180 / Math.PI;
      if (w.men.Sal.action === "shuffle") shuffle.add(w.men.Sal.actionSince);
      if (lift > 0) expect(w.men.Sal.action).toBe("shuffle");
      motion.push({ tick, lift, pitch: face.head.pitch });
    }
  };
  for (let i = 0; i < 1200; i++) {
    const tick = w.tick - 1;
    if (tick <= cue + config.clock.tickHz || queued().length) sample(tick);
    if (queued().length && tick >= queued()[0].startTick + 32 && tick >= cue + config.clock.tickHz) break;
    step();
  }
  expect(events()).toHaveLength(1);
  expect(event.givenTick).toBe(cue + 1);
  expect(queued()).toHaveLength(1);
  expect(queued()[0]).toMatchObject({ speaker: "Sal", momentId: "G5.m12", setOffTick: cue });
  expect(shuffle.size).toBe(1);
  expect(balance()).toEqual(cash);
  const voice = queued()[0].startTick;
  const active = motion.filter(m => m.lift > 0);
  const peak = Math.max(...motion.map(m => m.lift));
  console.log(JSON.stringify({ cue, given: event.givenTick, shuffle: [...shuffle], cash, voice,
    gap: voice - cue, peak, first: active[0]?.tick, last: active.at(-1)?.tick,
    steps: active.filter(m => m.tick % per === 0).map(m => [m.tick, m.lift, m.pitch]) }));
  expect(peak, "a distinct upward toss on the first shuffle").toBeGreaterThanOrEqual(6);
  expect(active.at(-1)!.tick).toBeLessThan(voice);
  expect(active.at(-1)!.tick - active[0].tick + 1).toBe(active.length);
  expect(motion.filter(m => m.tick >= voice).every(m => m.lift === 0)).toBe(true);
  for (let i = 1; i < active.length; i++) {
    const a = active[i], b = active[i - 1];
    if (a.tick % per) expect(a.lift).toBeCloseTo(b.lift, 9);
    expect(Math.abs(a.pitch - b.pitch)).toBeLessThan(0.30);
  }
}, 60000);
