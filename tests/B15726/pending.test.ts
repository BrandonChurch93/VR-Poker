// Modeled WebAudio: a policy-held resume stays pending. A permitted resume
// releases all pending resumes on that context. Not browser listening evidence.
import { afterEach, expect, it, vi } from "vitest";
import { createSound } from "../../src/sound/index";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function gate() {
  let release!: () => void;
  const wait = new Promise<void>(done => { release = done; });
  return { wait, release };
}

async function seat() {
  const audio = new FakeAudio();
  const makeAudio = vi.fn(() => audio);
  const sound = createSound({ makeAudio, fetchBytes: madeUpSite().fetchBytes });
  await sound.prepare();
  await sound.parts().loader!.idle();
  const player = sound.parts().player!;
  const master = player.master as FakeGain;
  const opens = () => master.gain.calls.filter(c => c.kind === "ramp" && c.value > 0).length;
  const native = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume");
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget();
  const canvas = new EventTarget();
  const mode = { desktop: true, lost: false };
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", input);
  function sit() {
    expect(sound.sitDown()).toBe(true);
    const stop = watchSeatVisibility(() => mode.desktop, sound.visibility, { canvas, lost: () => mode.lost });
    return () => { stop(); sound.standUp(); };
  }
  function press(type = "pointerdown", trusted = true, repeat = false) {
    const event = new Event(type);
    if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
    Object.defineProperty(event, "repeat", { value: repeat });
    input.dispatchEvent(event);
  }
  async function hide(hidden: boolean) {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  }
  async function lose(lost: boolean) {
    mode.lost = lost;
    canvas.dispatchEvent(new Event(lost ? "webglcontextlost" : "webglcontextrestored"));
    await settle();
  }
  function hold() {
    const g = gate();
    resume.mockImplementationOnce(() => g.wait);
    return async () => { await native(); g.release(); await settle(); };
  }
  function audible(count: number) {
    const before = audio.currentTime;
    if (audio.state === "running") audio.advance(0.25);
    expect(audio.currentTime).toBe(before + 0.25);
    expect(makeAudio).toHaveBeenCalledTimes(1);
    expect(sound.parts().player).toBe(player);
    expect(master.reaches(audio.destination)).toBe(true);
    expect(master.gain.value).toBe(player.masterLevel);
    expect(opens()).toBe(count);
  }
  return { audio, master, resume, mode, sit, press, hide, lose, hold, audible, opens };
}

it("one fresh gesture unblocks pending Sit in the press; burst never duplicates the master", async () => {
  const s = await seat();
  const permit = s.hold();
  const response = gate();
  s.resume.mockImplementationOnce(() => response.wait.then(permit));
  const leave = s.sit();
  await settle();
  s.press();
  expect(s.resume).toHaveBeenCalledTimes(2);
  s.press("keydown");
  await settle();
  s.press();
  expect(s.resume).toHaveBeenCalledTimes(2);
  expect(s.master.gain.value).toBe(0);
  response.release();
  await settle();
  s.press();
  await settle();
  expect(s.resume).toHaveBeenCalledTimes(2);
  s.audible(1);
  leave();
});

it("a refused nudge waits for another trusted press, even if the original is still pending", async () => {
  const s = await seat();
  const permit = s.hold();
  s.resume.mockRejectedValueOnce(new Error("not allowed")).mockImplementationOnce(permit);
  const leave = s.sit();
  await settle();
  s.press();
  await settle();
  s.press("pointerdown", false);
  s.press("keydown", true, true);
  await settle();
  expect(s.resume).toHaveBeenCalledTimes(2);
  expect(s.audio.state).toBe("suspended");
  s.press("keydown");
  expect(s.resume).toHaveBeenCalledTimes(3);
  await settle();
  s.audible(1);
  leave();
});

it("pending Sit ignores untrusted, repeat, XR, hidden and context loss; normal completion opens once", async () => {
  const s = await seat();
  const permit = s.hold();
  const leave = s.sit();
  await settle();
  s.press("pointerdown", false);
  s.press("keydown", true, true);
  s.mode.desktop = false;
  s.press();
  s.mode.desktop = true;
  await s.hide(true);
  s.press();
  await s.lose(true);
  await s.hide(false);
  s.press();
  await s.lose(false);
  expect(s.resume).toHaveBeenCalledTimes(1);
  await permit();
  s.press();
  expect(s.resume).toHaveBeenCalledTimes(1);
  s.audible(1);
  leave();
});

it("late gesture completion after stand cannot reopen sound or arm the former watcher", async () => {
  const s = await seat();
  const permit = s.hold();
  const response = gate();
  s.resume.mockImplementationOnce(() => response.wait.then(permit));
  const leave = s.sit();
  await settle();
  s.press();
  expect(s.resume).toHaveBeenCalledTimes(2);
  leave();
  response.release();
  await settle();
  s.press();
  expect(s.audio.state).toBe("running");
  expect(s.resume).toHaveBeenCalledTimes(2);
  expect(s.opens()).toBe(0);
  expect(s.master.gain.value).toBe(0);
});

it("new seat recovers a refused automatic undo of a late suspend from the previous visit", async () => {
  const s = await seat();
  const leave = s.sit();
  await settle();
  const pause = gate();
  const suspend = s.audio.suspend.bind(s.audio);
  vi.spyOn(s.audio, "suspend").mockImplementationOnce(() => pause.wait.then(suspend));
  await s.hide(true);
  leave();
  await s.hide(false);
  const leaveAgain = s.sit();
  await settle();
  s.audible(2);
  s.resume.mockRejectedValueOnce(new Error("gesture required"));
  pause.release();
  await settle();
  expect(s.audio.state).toBe("suspended");
  s.press("pointerdown", false);
  expect(s.resume).toHaveBeenCalledTimes(2);
  s.press();
  expect(s.resume).toHaveBeenCalledTimes(3);
  await settle();
  s.audible(2);
  leaveAgain();
});

it("a later external suspension is not a pending start or owned pause", async () => {
  const s = await seat();
  const permit = s.hold();
  const leave = s.sit();
  await permit();
  await s.audio.suspend();
  s.press();
  await settle();
  expect(s.resume).toHaveBeenCalledTimes(1);
  expect(s.audio.state).toBe("suspended");
  leave();
});
