// The buy and catch are separate plays, not two entries of the same moment.
// No calls to want, demand or buffer here: observing a cold line must not warm it.
import { afterEach, expect, it, vi } from "vitest";
import events from "../../script/shop_events.json";
import script from "../../script/moments.json";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { sound } from "../../src/sound";
import { FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { coldPage } from "./cold";

afterEach(() => {
  sound.standUp();
  vi.unstubAllGlobals();
});

it("starts Donnie's purchase and catch voices on their own first draws", async () => {
  const { advance, asks, audio, decoded, hz, seat } = await coldPage(sound);
  const loader = sound.parts().loader!;
  const answers = ["buy.ball", "use.ball.catch.donnie"].map((event) => {
    const moment = events.events.find((e) => e.event === event)!.moment;
    const entries = script.moments.find((m) => m.id === moment)!.entries;
    expect(entries).toHaveLength(1);
    const id = entries[0].id;
    return {
      event, moment, id, file: "voice/" + id,
      states: [{ draw: 0, state: loader.fileState(id) }],
      choices: [] as { id: string; tick: number; draw: number; setOff?: number; state: string; silent: boolean }[],
      starts: [] as { draw: number; scheduled: number; connected: boolean; gain: number }[],
    };
  });
  expect(answers.map((a) => a.id)).toEqual(["G3.07", "G3.08"]);
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", autoplay: false });
  const w = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const source = {
    name: "scripted" as const, gripBlend: 1,
    at(t: number, world: Readonly<World>) {
      const inputs = hands.at(t, world);
      if (t === 30) inputs.presses.push("shop.buy:ball");
      return inputs;
    },
  };
  night.setSource(source);
  const steps = new Map<string, { uid: string; tick?: number; draw: number }>();
  let lying = 0, seen = 0;
  while (w.tick < 2800) {
    await advance();
    night.engine.step(1);
    for (const key of ["orders", "held", "bought"] as const) {
      const row = w.shop[key].find((o) => o.item === "ball");
      if (row && !steps.has(key)) steps.set(key, { uid: row.uid, tick: "tick" in row ? row.tick : undefined, draw: w.tick });
    }
    const ball = w.things.list.find((b) => b.kind === "ball" && b.id === steps.get("bought")?.uid);
    if (ball?.asleep && !lying) lying = w.tick;
    if (ball && lying && w.tick === lying + 120) {
      const [x, , z] = tablePort.layout(w).menEyes.Donnie;
      hands.add([{ do: "take", hand: "left", thing: ball.id },
        { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
    }
    for (const a of answers) {
      const state = loader.fileState(a.id);
      if (state !== a.states.at(-1)!.state) a.states.push({ draw: w.tick, state });
      for (const line of w.talk.started) if (line.momentId === a.moment) {
        a.choices.push({ id: line.lineId, tick: line.startTick, draw: w.tick, setOff: line.setOffTick, state, silent: !!line.notLoaded });
      }
    }
    audio.currentTime = w.tick / hz;
    sound.system.draw?.(w, { tick: w.tick, seed: w.seed, frame: -1, shutter: 0, next: null, tier: "rough", diagnostic: "none", captions: true });
    await settle(80);
    for (; seen < audio.starts.length; seen++) {
      const source = audio.starts[seen];
      const file = source.buffer && decoded.get(source.buffer);
      const a = answers.find((x) => x.file === file);
      if (a) a.starts.push({ draw: w.tick, scheduled: Math.round(source.started!.when * hz),
        connected: source.reaches(audio.destination), gain: (source.outputs[0] as FakeGain).gain.value });
    }
    if (answers[1].choices.length && w.tick >= answers[1].choices[0].draw + 30) break;
  }
  const results = answers.map((a) => ({
    ...a,
    dispatch: night.set.shop.dispatchedEvents().filter((e) => e.event === a.event),
    requests: asks.filter((r) => r.file === a.file).map((r) => r.at - seat),
    plays: w.sound.events.filter((e) => e.action === "play" && e.id === a.id).map((e) => ({ tick: e.tick, silent: !!e.silent })),
  }));
  // The last two transfer/decode windows before the buy line would need to be ready.
  const due = results[0].choices[0]?.draw;
  const traffic = asks.filter(({ at }) => at - seat >= due - 60 && at - seat <= results[0].requests[0])
    .map(({ file, at }) => [at - seat, file]);
  console.log("MEASURED fake live", JSON.stringify({ seat, steps: Object.fromEntries(steps), lying, results, traffic }));
  expect([...steps.keys()]).toEqual(["orders", "held", "bought"]);
  expect(new Set([...steps.values()].map((s) => s.uid)).size).toBe(1);
  expect(steps.get("orders")).toMatchObject({ tick: 30, draw: 31 });
  expect(steps.get("bought")?.tick).toBe(results[0].dispatch[0]?.raisedTick);
  expect(lying).toBeGreaterThan(0);
  for (const a of results) {
    expect(a.dispatch).toMatchObject([{ moment: a.moment }]);
    expect(a.requests).toHaveLength(1);
    const ask = a.requests[0];
    expect(a.states).toEqual([{ draw: 0, state: "waiting" }, { draw: ask + 6, state: "fetched" }, { draw: ask + 30, state: "loaded" }]);
    expect(a.choices, a.id).toHaveLength(1);
    const choice = a.choices[0];
    // shop/system.ts hands the talk dispatchedTick as happenedTick, not the slide-end tick.
    expect(choice).toMatchObject({ id: a.id, setOff: a.dispatch[0].dispatchedTick });
    expect.soft(choice, a.id).toMatchObject({ state: "loaded", silent: false });
    expect.soft(a.plays, a.id).toEqual([{ tick: choice.tick, silent: false }]);
    expect.soft(a.starts, a.id).toMatchObject([{ draw: choice.draw, scheduled: choice.draw, connected: true }]);
    expect.soft(a.starts[0]?.gain ?? 0, a.id).toBeGreaterThan(0);
  }
});
