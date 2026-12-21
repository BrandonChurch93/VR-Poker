// B15724: game ticks advance while the first audio clock is stopped.
// Decoded fixtures isolate the live event cursor from network and decode timing.
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";

const hz = config.clock.tickHz;
const ids = ["E1.01", "E1.02"] as const;
const seconds = 2;
const first = 1;
const second = first + seconds * hz;

async function table() {
  const audio = new FakeAudio();
  const site = madeUpSite({ sounds: ["bed.room_tone"], music: [], lines: ids, lineSeconds: seconds });
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes });
  await sound.prepare();
  const loader = sound.parts().loader!;
  const player = sound.parts().player!;
  await loader.idle();
  loader.want([...ids]);
  await Promise.all(ids.map(id => loader.demand(id)));
  await loader.idle();
  const buffers = ids.map(id => loader.buffer(id, 0));
  expect(buffers.map(buffer => buffer?.duration)).toEqual([seconds, seconds]);
  expect(buffers[0]).not.toBe(buffers[1]);
  const world = emptyWorld(config, 15724, "live");
  const draw = (tick: number) => {
    world.tick = tick;
    player.sync(world);
  };
  function speak(i: 0 | 1) {
    const who = i === 0 ? "Donnie" : "Sal";
    world.tick = i === 0 ? first : second;
    // A natural line end produces no stop row. Different speakers do not
    // replace one another under a shared key (sound/system.ts).
    addSound(world, { id: ids[i], kind: "line", key: lineKey(who), source: who + ".mouth", at: [0, 1.2, -0.6] });
    draw(world.tick + 1);
  }
  const live = () => audio.starts
    .filter(source => source.started && source.started.when <= audio.currentTime &&
      (source.stopped === null || source.stopped > audio.currentTime) && source.reaches(audio.destination))
    .map(source => ({ id: ids[buffers.findIndex(buffer => buffer === source.buffer)], offset: source.started!.offset }));
  return { audio, sound, player, draw, speak, live };
}

afterEach(() => { vi.restoreAllMocks(); });

for (const mode of ["denied then retried", "naturally resolved"] as const) {
  it.each([Math.floor(hz * TUNING.lateSeconds), hz / 2])(
    mode + ": exclude expired Donnie and apply Sal's normal late rule at %i ticks", async late => {
      const { audio, sound, player, speak, draw, live } = await table();
      const native = audio.resume.bind(audio);
      let release!: () => void;
      const pending = new Promise<void>(done => { release = done; });
      const resume = vi.spyOn(audio, "resume");
      if (mode === "denied then retried") resume.mockRejectedValueOnce(new Error("press needed"));
      else resume.mockImplementationOnce(() => pending.then(native));
      expect(sound.sitDown()).toBe(true);
      const initial = sound.visibility(false);
      await settle();
      speak(0);
      speak(1);
      const now = second + 1 + late;
      draw(now);
      expect(audio.state).toBe("suspended");
      expect(audio.currentTime).toBe(0);
      expect((player.master as FakeGain).gain.value).toBe(0);
      if (mode === "denied then retried") {
        expect(await initial).toBe(false);
        expect(await sound.visibility.retryStart()).toBe(true);
      } else {
        release();
        expect(await initial).toBe(true);
      }
      expect(resume).toHaveBeenCalledTimes(mode === "denied then retried" ? 2 : 1);
      expect(audio.state).toBe("running");
      expect((player.master as FakeGain).gain.value).toBe(player.masterLevel);
      draw(now);
      await settle();
      draw(now);
      expect(live()).toEqual([{ id: "E1.02", offset: late / hz > TUNING.lateSeconds ? late / hz : 0 }]);
    },
  );
}

it("does not reclaim a later external suspension or replace an already-started voice", async () => {
  const { audio, sound, speak, draw, live } = await table();
  expect(sound.sitDown()).toBe(true);
  expect(await sound.visibility(false)).toBe(true);
  speak(0);
  expect(live()).toEqual([{ id: "E1.01", offset: 0 }]);
  const source = audio.starts[0];
  await audio.suspend();
  await sound.visibility(true);
  await sound.visibility(false);
  await sound.visibility.retryStart();
  draw(first + 2);
  expect(audio.state).toBe("suspended");
  expect(audio.resumes).toBe(1);
  expect(audio.starts).toHaveLength(1);
  expect(audio.starts[0]).toBe(source);
  expect(source.stopped).toBeNull();
});
