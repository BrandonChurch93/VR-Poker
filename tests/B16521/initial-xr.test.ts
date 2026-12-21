// Allowed immersive session only. The device, trust bit, decoded files and Web Audio
// clock are modeled. No inference about browser activation, hardware or audibility.
import { afterEach, expect, it, vi } from "vitest";
import type * as THREE from "three";
import { startHeadsetSession } from "../../src/capture/headset";
import { config } from "../../src/core/config";
import { addSound, emptyWorld } from "../../src/core/world";
import { createSound } from "../../src/sound/index";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { soundVisibility } from "../../src/sound/visibility";

afterEach(() => { vi.restoreAllMocks(); });

const gate = () => {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, deny: () => reject(new Error("denied")) };
};

async function immersive(retry: () => void, onEnd: () => void) {
  const source = { handedness: "right" };
  const session = Object.assign(new EventTarget(), {
    visibilityState: "visible", inputSources: [source], end: async () => {},
  });
  const xr = {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType: vi.fn(),
    getSession: vi.fn((): object => session), getReferenceSpace: () => ({}),
  };
  const state = { live: true, seated: true, held: false };
  await startHeadsetSession({
    config, renderer: { xr } as unknown as THREE.WebGLRenderer,
    xr: { requestSession: async () => session }, onEnd,
    audioWake: { live: () => state.live, seated: () => state.seated, held: () => state.held, retry },
  });
  function act(name = "select", trusted = true, from: object = session, input: object = source) {
    const event = Object.assign(new Event(name, { cancelable: true }), { frame: { session: from }, inputSource: input });
    if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
    const next = vi.fn();
    session.addEventListener(name, next, { once: true });
    expect(session.dispatchEvent(event)).toBe(true);
    expect(event.defaultPrevented).toBe(false);
    expect(next).toHaveBeenCalledOnce();
  }
  return { session, xr, state, act, close: () => session.dispatchEvent(new Event("end")) };
}

const lines = ["E1.01", "E1.02"] as const;
async function table() {
  const audio = new FakeAudio();
  const makeAudio = vi.fn(() => audio);
  const site = madeUpSite({ sounds: ["bed.room_tone"], music: [], lines, lineSeconds: 2 });
  const sound = createSound({ makeAudio, fetchBytes: site.fetchBytes });
  await sound.prepare();
  const loader = sound.parts().loader!;
  await loader.idle();
  loader.want([...lines]);
  await Promise.all(lines.map(id => loader.demand(id)));
  await loader.idle();
  const buffers = lines.map(id => loader.buffer(id, 0));
  expect(buffers.map(b => b?.duration)).toEqual([2, 2]);
  expect(buffers[0]).not.toBe(buffers[1]);
  const player = sound.parts().player!;
  const master = player.master as FakeGain;
  const opens = () => master.gain.calls.filter(c => c.kind === "ramp" && c.value > 0).length;
  const native = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume");
  const enter = () => {
    expect(sound.sitDown()).toBe(true);
    return immersive(sound.visibility.retryRefusedWake, sound.standUp);
  };
  return { sound, audio, makeAudio, player, master, opens, native, resume, enter, buffers };
}

it.each([["select", "squeeze"], ["squeeze", "select"]])(
  "only a current visible %s retries a rejected player Sit; a second rejection permits %s", async (first, second) => {
    const t = await table();
    const initial = gate(), retry = gate();
    t.resume.mockImplementationOnce(() => initial.promise).mockImplementationOnce(() => retry.promise);
    const v = await t.enter();
    const world = emptyWorld(config, 16521, "live");
    const hz = config.clock.tickHz;
    function speak(i: 0 | 1, who: string, tick: number) {
      world.tick = tick;
      addSound(world, { id: lines[i], kind: "line", key: lineKey(who), source: who + ".mouth", at: [0, 1.2, -0.6] });
      world.tick++;
      t.player.sync(world);
    }
    speak(0, "Donnie", 1); // real sync before the first rejection
    await settle();
    v.act(first);
    expect(t.resume).toHaveBeenCalledOnce();
    initial.deny();
    await settle();
    speak(1, "Sal", 1 + 2 * hz);
    world.tick += hz / 2;
    t.player.sync(world);
    v.act(first, false);
    v.act(first, true, {});
    v.act(first, true, v.session, {});
    v.act("selectstart"); v.act("squeezeend");
    for (const visibility of ["hidden", "visible-blurred"]) {
      v.session.visibilityState = visibility;
      v.act(first);
    }
    v.session.visibilityState = "visible";
    v.xr.getSession.mockReturnValue({}); v.act(first); v.xr.getSession.mockReturnValue(v.session);
    v.xr.isPresenting = false; v.act(first); v.xr.isPresenting = true;
    v.state.live = false; v.act(first); v.state.live = true;
    v.state.seated = false; v.act(first); v.state.seated = true;
    v.state.held = true; v.act(first); v.state.held = false;
    await t.sound.visibility(true);
    v.act(first);
    await t.sound.visibility(false);
    expect(t.resume).toHaveBeenCalledOnce();
    expect(t.audio.state).toBe("suspended");
    expect(t.audio.starts).toHaveLength(0);
    expect(t.opens()).toBe(0);
    v.act(first);
    expect(t.resume).toHaveBeenCalledTimes(2); // inside the event, not after a task
    v.act(second);
    await settle();
    v.act(second);
    expect(t.resume).toHaveBeenCalledTimes(2);
    retry.deny();
    await settle();
    expect(t.opens()).toBe(0);
    expect(t.resume).toHaveBeenCalledTimes(2);
    v.act(second);
    expect(t.resume).toHaveBeenCalledTimes(3);
    v.act(first);
    await settle();
    v.act(second);
    t.player.sync(world);
    await settle();
    t.player.sync(world);
    expect(t.makeAudio).toHaveBeenCalledOnce();
    expect(t.sound.parts().player).toBe(t.player);
    expect(t.resume).toHaveBeenCalledTimes(3);
    expect(t.audio.state).toBe("running");
    expect(t.opens()).toBe(1);
    expect(t.master.gain.value).toBe(t.player.masterLevel);
    expect(t.master.reaches(t.audio.destination)).toBe(true);
    expect(t.audio.starts).toHaveLength(1);
    const [voice] = t.audio.starts;
    expect(voice.buffer).toBe(t.buffers[1]);
    expect(voice.started?.offset).toBe(0.5);
    expect(voice.reaches(t.audio.destination)).toBe(true);
    expect(voice.stopped).toBeNull();
    v.close();
  },
);

it("a late rejected Sit cannot arm a new seat or appropriate a later external suspension", async () => {
  const t = await table();
  const stale = gate();
  t.resume.mockImplementationOnce(() => stale.promise);
  const old = await t.enter();
  old.close();
  const current = await t.enter();
  await settle();
  expect(t.opens()).toBe(1);
  await t.audio.suspend();
  stale.deny();
  await settle();
  old.act(); current.act("squeeze");
  await t.sound.visibility(true);
  await t.sound.visibility(false);
  current.act();
  expect(t.resume).toHaveBeenCalledTimes(2);
  expect(t.audio.state).toBe("suspended");
  expect(t.opens()).toBe(1);
  current.close();
});

it("neither a pending owned wake nor an ended session supplies another attempt", async () => {
  const t = await table();
  const v = await t.enter();
  await settle();
  await t.sound.visibility(true);
  const wake = gate();
  t.resume.mockImplementationOnce(() => wake.promise.then(t.native));
  const restoring = t.sound.visibility(false);
  await settle();
  v.act(); v.act("squeeze");
  expect(t.resume).toHaveBeenCalledTimes(2);
  wake.deny();
  expect(await restoring).toBe(false);
  v.close();
  v.act();
  expect(t.resume).toHaveBeenCalledTimes(2);
});

it("a bare native retry is not a player-backed Sit (B16028)", async () => {
  const audio = new FakeAudio();
  const owner = soundVisibility(() => audio);
  const native = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume").mockRejectedValueOnce(new Error("denied"));
  owner.start(audio.resume(), native);
  await settle();
  const v = await immersive(owner.visibility.retryRefusedWake, owner.leave);
  v.act(); v.act("squeeze");
  expect(resume).toHaveBeenCalledOnce();
  expect(audio.state).toBe("suspended");
  v.close();
});
