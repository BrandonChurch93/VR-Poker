import { describe, expect, it, vi } from "vitest";
import { createSound } from "../src/sound/index";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { soundVisibility } from "../src/sound/visibility";

const page = async (sit = true) => {
  const audio = new FakeAudio();
  const site = madeUpSite();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes });
  await sound.prepare();
  await sound.parts().loader?.idle();
  if (sit) {
    expect(sound.sitDown()).toBe(true);
    await settle();
  }
  return { audio, sound };
};

// Resolve the native call on demand, independently of subsequent visibility messages.
const hold = (audio: FakeAudio, method: "resume" | "suspend") => {
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  const call = audio[method].bind(audio);
  vi.spyOn(audio, method).mockImplementationOnce(() => wait.then(call));
  return release;
};

describe("the live desktop audio clock", () => {
  it("leaves capture, the lobby, and a context suspended elsewhere alone", async () => {
    const { audio, sound } = await page(false);
    const makeAudio = vi.fn(() => audio);
    const capture = createSound({ makeAudio, fetchBytes: madeUpSite().fetchBytes });
    await capture.prepareList();
    const suspend = vi.spyOn(audio, "suspend");
    for (const s of [capture, sound]) {
      await s.visibility(true);
      await s.visibility(false);
    }
    expect(makeAudio).not.toHaveBeenCalled();
    expect(audio.resumes).toBe(0);
    sound.sitDown();
    await settle();
    for (const state of ["suspended", "interrupted", "closed"]) {
      audio.state = state;
      await sound.visibility(true);
      await sound.visibility(false);
    }
    expect(suspend).not.toHaveBeenCalled();
    expect(audio.resumes).toBe(1);
  });

  it("keeps the graph, cursor, live sources and player, even on duplicate events", async () => {
    const { audio, sound } = await page();
    const player = sound.parts().player!;
    const w = stepNight(1987, "live", 60, { system: sound.system, quietTable: true });
    player.sync(w);
    // Drain the first sync's on-demand rows before counting starts.
    await sound.parts().loader!.idle();
    player.sync(w);
    const starts = audio.starts.slice();
    const nodes = audio.made.length;
    expect(starts.length).toBeGreaterThan(0);
    const stopped = starts.map((s) => s.stopped);
    const suspend = vi.spyOn(audio, "suspend");
    await sound.visibility(false);
    await Promise.all([sound.visibility(true), sound.visibility(true)]);
    expect(audio.state).toBe("suspended");
    expect(suspend).toHaveBeenCalledTimes(1);
    await Promise.all([sound.visibility(false), sound.visibility(false)]);
    expect(audio.resumes).toBe(2);
    expect(audio.state).toBe("running");
    expect(sound.parts().player).toBe(player);
    expect(audio.made.length).toBe(nodes);
    expect(starts.map((s) => s.stopped)).toEqual(stopped);
    player.sync(w);
    expect(audio.starts).toHaveLength(starts.length);
    starts.forEach((s, i) => expect(audio.starts[i]).toBe(s));
  });

  it("waits for a pending Sit down, but not after cancellation", async () => {
    for (const cancel of [false, true]) {
      const { audio, sound } = await page(false);
      const release = hold(audio, "resume");
      const suspend = vi.spyOn(audio, "suspend");
      expect(sound.sitDown()).toBe(true);
      const hide = sound.visibility(true);
      if (cancel) sound.standUp();
      expect(suspend).not.toHaveBeenCalled();
      release();
      await hide;
      expect(suspend).toHaveBeenCalledTimes(cancel ? 0 : 1);
      await sound.visibility(false);
      expect(audio.resumes).toBe(cancel ? 1 : 2);
    }
  });

  it("coalesces show/hide behind a suspend, then a hide behind a resume", async () => {
    const { sound, audio } = await page();
    const finishPause = hold(audio, "suspend");
    const pending = [sound.visibility(true), sound.visibility(false), sound.visibility(true)];
    finishPause();
    await Promise.all(pending);
    expect(audio.resumes).toBe(1);
    expect(audio.state).toBe("suspended");
    const finishWake = hold(audio, "resume");
    const visible = sound.visibility(false);
    const hidden = sound.visibility(true);
    finishWake();
    await Promise.all([visible, hidden]);
    expect(audio.state).toBe("suspended");
    expect(audio.suspend).toHaveBeenCalledTimes(2);
    expect(audio.resumes).toBe(2);
    await sound.visibility(false);
    expect(audio.resumes).toBe(3);
  });

  it("restores a late pause only if still seated and visible", async () => {
    for (const leave of [false, true]) {
      const { audio, sound } = await page();
      const finish = hold(audio, "suspend");
      const pause = sound.visibility(true);
      const show = sound.visibility(false);
      if (leave) sound.standUp();
      finish();
      await Promise.all([pause, show]);
      await sound.visibility(false);
      expect(audio.resumes).toBe(leave ? 1 : 2);
      expect(audio.state).toBe(leave ? "suspended" : "running");
    }
  });

  it("never resumes after shutdown, even with a return in flight", async () => {
    const audio = new FakeAudio();
    await audio.resume();
    let shut = false;
    const gate = soundVisibility(() => (shut ? null : audio));
    const release = hold(audio, "suspend");
    const pause = gate.visibility(true);
    const show = gate.visibility(false);
    shut = true;
    release();
    await Promise.all([pause, show]);
    expect(audio.resumes).toBe(1);
  });

  it("does not own a rejected pause; retries a refused resume in the next visible press", async () => {
    const { audio, sound } = await page();
    vi.spyOn(audio, "suspend").mockRejectedValueOnce(new Error("not paused"));
    expect(await sound.visibility(true)).toBe(false);
    await sound.visibility(false);
    expect(audio.resumes).toBe(1);
    expect(await sound.visibility(true)).toBe(true);
    const resume = vi.spyOn(audio, "resume").mockRejectedValueOnce(new Error("needs a gesture"));
    expect(await sound.visibility(false)).toBe(false);
    expect(resume).toHaveBeenCalledTimes(1);
    const gesture = sound.visibility(false);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(await gesture).toBe(true);
    await sound.visibility(false);
    expect(resume).toHaveBeenCalledTimes(2);
  });
});
