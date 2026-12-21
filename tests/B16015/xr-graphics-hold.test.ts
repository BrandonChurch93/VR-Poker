// M45: when graphics hold the night, the talk must hold too. This is a
// boundary test, not a headset: event targets and WebAudio are stand-ins.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createContextHold } from "../../src/core/contexthold";
import { createSound } from "../../src/sound/index";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../../src/sound/testing/night";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function visit(mode: "desktop" | "xr" | "lobby", earlierLoss = false) {
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, fetchBytes: madeUpSite().fetchBytes });
  await sound.prepare();
  await sound.parts().loader!.idle();
  let seated = mode !== "lobby";
  if (seated) {
    expect(sound.sitDown()).toBe(true);
    await settle();
    const player = sound.parts().player!;
    const w = stepNight(1987, "live", 60, {
      system: sound.system, quietTable: true,
      lines: [{ tick: 55, speaker: "Sal", lineId: "A1.01", ticks: 90 }],
    });
    player.sync(w);
    await sound.parts().loader!.idle();
    player.sync(w);
    expect(player.sounding()).toContain("line:Sal");
    expect(audio.state).toBe("running");
  }
  const suspend = vi.spyOn(audio, "suspend");
  const page = Object.assign(new EventTarget(), { hidden: false });
  const canvas = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", new EventTarget());
  let unwatch: (() => void) | undefined;
  const leave = () => {
    seated = false;
    unwatch?.();
    sound.standUp();
  };
  const hold = createContextHold({
    timers: { set: (run) => run, clear: () => {} }, end: leave,
  });
  // Stage (api.ts) registers first; main.ts installs the seat watcher later.
  canvas.addEventListener("webglcontextlost", () => hold.lose());
  canvas.addEventListener("webglcontextrestored", () => hold.restore());
  const graphics = async (lost: boolean) => {
    canvas.dispatchEvent(new Event(lost ? "webglcontextlost" : "webglcontextrestored"));
    expect(hold.lost()).toBe(lost);
    await settle();
  };
  if (earlierLoss) await graphics(true);
  // Unlike desktop(), this distinguishes a live XR seat from no seat.
  // P ignores the extra field. It cannot itself pause or resume the clock.
  const context = { canvas, lost: hold.lost, xrSeated: () => seated && mode === "xr" };
  unwatch = watchSeatVisibility(() => seated && mode === "desktop", sound.visibility, context);
  await settle();
  const hide = async (hidden: boolean) => {
    page.hidden = hidden;
    page.dispatchEvent(new Event("visibilitychange"));
    await settle();
  };
  const read = () => [audio.state, suspend.mock.calls.length, audio.resumes];
  return { graphics, hide, hold, audio, sound, leave, read };
}

describe("M45 graphics hold at the audio boundary", () => {
  it("XR: holds ongoing speech once and restores only its own clock", async () => {
    const v = await visit("xr");
    const sources = v.audio.starts.slice();
    await v.graphics(true);
    await v.graphics(true);
    const during = v.read();
    await v.graphics(false);
    await v.graphics(false);
    expect(v.sound.parts().player!.sounding()).toContain("line:Sal");
    expect(v.audio.starts).toHaveLength(sources.length);
    sources.forEach((s, i) => expect(v.audio.starts[i]).toBe(s));
    const after = v.read();
    v.leave();
    expect([during, after]).toEqual([["suspended", 1, 1], ["running", 1, 2]]);
  });

  it("XR: hiding the flat document alone is not graphics loss", async () => {
    const v = await visit("xr");
    await v.hide(true);
    expect(v.read()).toEqual(["running", 0, 1]);
    await v.hide(false);
    expect(v.read()).toEqual(["running", 0, 1]);
    v.leave();
  });

  it("XR: earlier graphics hold applies on attachment, independently of document visibility", async () => {
    const v = await visit("xr", true);
    const before = v.read();
    await v.hide(true);
    const hidden = v.read();
    await v.graphics(false);
    const restored = v.read();
    v.leave();
    expect([before, hidden, restored]).toEqual([["suspended", 1, 1], ["suspended", 1, 1], ["running", 1, 2]]);
  });

  it("XR: never claims an external suspension", async () => {
    const v = await visit("xr");
    await v.audio.suspend();
    await v.graphics(true);
    await v.graphics(false);
    expect(v.read()).toEqual(["suspended", 1, 1]);
    v.leave();
  });

  it("XR: loss through timeout and disposal cannot wake on a late restore", async () => {
    const v = await visit("xr");
    await v.graphics(true);
    expect(v.hold.fire()).toBe(true);
    expect(v.sound.parts().player!.stats().running).toBe(false);
    await v.graphics(false);
    await v.hide(false);
    expect(v.read()).toEqual(["suspended", 1, 1]);
  });

  it("desktop: a simultaneous tab hold survives graphics restore", async () => {
    const v = await visit("desktop");
    await v.hide(true);
    await v.graphics(true);
    await v.graphics(false);
    expect(v.read()).toEqual(["suspended", 1, 1]);
    await v.hide(false);
    expect(v.read()).toEqual(["running", 1, 2]);
    v.leave();
  });

  it("unseated: a graphics cycle never starts the audio clock", async () => {
    const v = await visit("lobby");
    await v.graphics(true);
    await v.graphics(false);
    expect(v.read()).toEqual(["suspended", 0, 0]);
    v.leave();
  });
});
