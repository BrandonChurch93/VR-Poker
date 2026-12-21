// B15714: exercise the real desktop seat watcher and sound graph together.
// The browser gesture flag and native audio clock are modeled, not browser evidence.
import { afterEach, expect, it, vi } from "vitest";
import { createSound } from "../../src/sound/index";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function seat() {
  const audio = new FakeAudio();
  const makeAudio = vi.fn(() => audio);
  const sound = createSound({ makeAudio, fetchBytes: madeUpSite().fetchBytes });
  await sound.prepare();
  await sound.parts().loader!.idle();
  const player = sound.parts().player!;
  const master = player.master as FakeGain;
  const opens = () => master.gain.calls.filter(c => c.kind === "ramp" && c.value > 0).length;
  const resume = vi.spyOn(audio, "resume");
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  const watch = () => watchSeatVisibility(() => true, sound.visibility);
  function press(type: "pointerdown" | "keydown", trusted = true) {
    const event = new Event(type);
    if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
    input.dispatchEvent(event);
  }
  async function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  }
  function delay() {
    const native = audio.resume.bind(audio);
    let release!: () => void;
    const wait = new Promise<void>(done => { release = done; });
    resume.mockImplementationOnce(() => wait.then(native));
    return release;
  }
  return { audio, sound, makeAudio, resume, player, master, opens, watch, press, hide, delay };
}

it.each(["before", "after"])("recovers once on a visible trusted press if Sit is denied %s seat observation", async when => {
  const s = await seat();
  s.resume.mockRejectedValueOnce(new Error("gesture needed"));
  expect(s.sound.sitDown()).toBe(true);
  // main.ts can wait for the opening and headset before attaching the watcher.
  if (when === "before") await settle();
  const leave = s.watch();
  await settle();
  s.press("pointerdown", false);
  await settle();
  expect(s.resume).toHaveBeenCalledTimes(1);
  expect(s.audio.state).toBe("suspended");
  expect(s.master.gain.value).toBe(0);
  s.press("pointerdown");
  const callsInsidePress = s.resume.mock.calls.length;
  s.press("keydown");
  await settle();
  s.press("pointerdown");
  await settle();
  leave();
  expect(s.makeAudio).toHaveBeenCalledTimes(1);
  expect(s.sound.parts().player).toBe(s.player);
  expect(s.master.reaches(s.audio.destination)).toBe(true);
  expect({ callsInsidePress, attempts: s.resume.mock.calls.length, state: s.audio.state,
    opened: s.opens(), gain: s.master.gain.value }).toEqual({
    callsInsidePress: 2, attempts: 2, state: "running", opened: 1, gain: s.player.masterLevel,
  });
});

it("does not claim an external suspension after a successful Sit", async () => {
  const s = await seat();
  expect(s.sound.sitDown()).toBe(true);
  await settle();
  const leave = s.watch();
  await settle();
  expect(s.opens()).toBe(1);
  await s.audio.suspend();
  await s.hide(true);
  s.press("pointerdown");
  await s.hide(false);
  s.press("keydown");
  await settle();
  leave();
  expect(s.audio.state).toBe("suspended");
  expect(s.resume).toHaveBeenCalledTimes(1);
  expect(s.opens()).toBe(1);
});

it("a late successful Sit cannot reopen the master after leaving", async () => {
  const s = await seat();
  const release = s.delay();
  expect(s.sound.sitDown()).toBe(true);
  const leave = s.watch();
  leave();
  s.sound.standUp();
  release();
  await settle();
  expect(s.resume).toHaveBeenCalledTimes(1);
  expect(s.audio.state).toBe("running"); // native completion is not cancellable
  expect(s.opens()).toBe(0);
  expect(s.master.gain.value).toBe(0);
});

it("a pending Sit that succeeds while hidden stays paused until visible", async () => {
  const s = await seat();
  const release = s.delay();
  expect(s.sound.sitDown()).toBe(true);
  const leave = s.watch();
  await s.hide(true);
  release();
  await settle();
  s.press("keydown");
  await settle();
  expect(s.audio.state).toBe("suspended");
  expect(s.resume).toHaveBeenCalledTimes(1);
  await s.hide(false);
  leave();
  expect(s.audio.state).toBe("running");
  expect(s.resume).toHaveBeenCalledTimes(2);
  expect(s.opens()).toBe(1);
});
