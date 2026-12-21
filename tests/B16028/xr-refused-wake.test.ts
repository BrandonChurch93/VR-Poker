// Unit boundary: a modeled XR action is NOT evidence that a browser grants
// transient activation. Count synchronous native-call attempts, not audibility.
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as THREE from "three";
import { config } from "../../src/core/config";
import { createContextHold } from "../../src/core/contexthold";
import { startHeadsetSession } from "../../src/capture/headset";
import { soundVisibility } from "../../src/sound/visibility";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const pending = () => {
  let release!: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
};

async function visit(first: "ok" | "denied" | "pending" = "ok") {
  const audio = new FakeAudio();
  const native = audio.resume.bind(audio);
  const resume = vi.spyOn(audio, "resume");
  const initial = pending();
  if (first === "denied") resume.mockRejectedValueOnce(new Error("Sit denied"));
  if (first === "pending") resume.mockImplementationOnce(() => initial.promise.then(native));
  const state = { live: true, seated: true, attached: true, held: false };
  const owner = soundVisibility(() => state.attached ? audio : null);
  owner.start(audio.resume(), native);
  await settle();
  const page = Object.assign(new EventTarget(), { hidden: true });
  const keys = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", keys);
  const canvas = new EventTarget();
  const hold = createContextHold({ timers: { set: run => run, clear: () => {} }, end: () => {} });
  canvas.addEventListener("webglcontextlost", () => hold.lose());
  canvas.addEventListener("webglcontextrestored", () => hold.restore());
  const context = { canvas, lost: hold.lost, xrSeated: () => state.seated };
  const dispose = watchSeatVisibility(() => false, owner.visibility, context);
  const source = { handedness: "right" };
  const session = Object.assign(new EventTarget(), {
    visibilityState: "visible", inputSources: [source], end: vi.fn(async () => {}),
  });
  const xr = {
    enabled: false, isPresenting: true, setReferenceSpaceType: vi.fn(), setSession: async () => {},
    getReferenceSpace: () => ({}), getSession: vi.fn(() => session as object),
  };
  const renderer = { xr } as unknown as THREE.WebGLRenderer;
  const stop = () => { dispose(); state.attached = false; owner.leave(); };
  // Structural extension points. R ignores audioWake and has no refused-only
  // intent. No test handler is installed to simulate the missing production link.
  const clock = owner.visibility as typeof owner.visibility & { retryRefusedWake?: () => void };
  const retry = vi.fn(() => clock.retryRefusedWake?.());
  const options = {
    xr: { requestSession: async () => session }, renderer, config, onEnd: stop,
    audioWake: {
      live: () => state.live, seated: () => state.seated,
      held: () => state.held || hold.lost(), retry,
    },
  };
  const active = await startHeadsetSession(options);
  const graphics = async (lost: boolean) => {
    canvas.dispatchEvent(new Event(lost ? "webglcontextlost" : "webglcontextrestored"));
    await settle();
  };
  const refuse = async () => {
    await graphics(true);
    expect(audio.state).toBe("suspended");
    resume.mockRejectedValueOnce(new Error("automatic wake refused"));
    await graphics(false);
    expect(owner.ownsPause.refusedWake()).toBe(true);
    expect(resume).toHaveBeenCalledTimes(2);
  };
  const act = (name = "select", trusted = true, from: object = session, input: object = source) => {
    const event = Object.assign(new Event(name, { cancelable: true }), { frame: { session: from }, inputSource: input });
    if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
    const downstream = vi.fn();
    session.addEventListener(name, downstream, { once: true });
    expect(session.dispatchEvent(event)).toBe(true);
    expect(downstream).toHaveBeenCalledOnce();
  };
  const close = () => session.dispatchEvent(new Event("end"));
  return { audio, native, resume, owner, initial, state, page, keys, session, xr, retry, active, stop, graphics, refuse, act, close };
}

describe("XR retry of a refused automatic graphics wake only", () => {
  it.each(["select", "squeeze"])("%s reaches resume synchronously once, despite a hidden flat document", async name => {
    const v = await visit();
    await v.refuse();
    v.act(name);
    const immediate = v.resume.mock.calls.length;
    v.act(name);
    await settle();
    v.act(name);
    expect([immediate, v.resume.mock.calls.length, v.audio.state, v.owner.ownsPause()]).toEqual([3, 3, "running", false]);
    v.close();
  });

  it("coalesces a pending gesture retry and only a later action can retry a fresh rejection", async () => {
    const v = await visit();
    await v.refuse();
    const gate = pending();
    v.resume.mockImplementationOnce(() => gate.promise.then(() => { throw new Error("gesture refused"); }));
    v.act();
    await settle();
    v.act("squeeze");
    const pendingCalls = v.resume.mock.calls.length;
    gate.release();
    await settle();
    const after = v.resume.mock.calls.length;
    v.act();
    await settle();
    expect([pendingCalls, after, v.resume.mock.calls.length, v.audio.state]).toEqual([3, 3, 4, "running"]);
    v.close();
  });

  it("ignores an unresolved automatic resume even after its nudge microtask", async () => {
    const v = await visit();
    await v.graphics(true);
    const gate = pending();
    v.resume.mockImplementationOnce(() => gate.promise.then(v.native));
    await v.graphics(false);
    expect(v.owner.ownsPause.refusedWake()).toBe(false);
    v.act();
    v.act("squeeze");
    expect(v.resume).toHaveBeenCalledTimes(2);
    gate.release();
    await settle();
    expect(v.audio.state).toBe("running");
    v.close();
  });

  it.each(["denied", "pending"] as const)("leaves a %s first Sit alone", async first => {
    const v = await visit(first);
    v.act();
    expect(v.resume).toHaveBeenCalledOnce();
    expect(v.audio.state).toBe("suspended");
    v.close();
    v.initial.release();
    await settle();
  });

  it("does not take an external suspension, even across loss and restore", async () => {
    const v = await visit();
    await v.audio.suspend();
    await v.graphics(true);
    await v.graphics(false);
    v.act();
    expect(v.resume).toHaveBeenCalledOnce();
    expect(v.audio.state).toBe("suspended");
    v.close();
  });

  it("excludes stale, synthetic, nonvisible, off-seat, nonlive, held and desktop input", async () => {
    const v = await visit();
    await v.refuse();
    v.act("select", false);
    v.act("select", true, {});
    v.act("squeeze", true, v.session, {});
    v.act("selectstart"); v.act("squeezeend");
    for (const visibility of ["hidden", "visible-blurred"]) {
      v.session.visibilityState = visibility;
      v.act();
    }
    v.session.visibilityState = "visible";
    v.xr.getSession.mockReturnValue({});
    v.act();
    v.xr.getSession.mockReturnValue(v.session);
    v.xr.isPresenting = false; v.act(); v.xr.isPresenting = true;
    v.state.live = false; v.act(); v.state.live = true;
    v.state.seated = false; v.act(); v.state.seated = true;
    v.state.held = true; v.act(); v.state.held = false;
    v.page.hidden = false;
    v.page.dispatchEvent(new Event("visibilitychange"));
    for (const name of ["pointerdown", "keydown"]) {
      const event = new Event(name);
      Object.defineProperty(event, "isTrusted", { value: true });
      v.keys.dispatchEvent(event);
    }
    expect(v.retry).not.toHaveBeenCalled();
    expect(v.resume).toHaveBeenCalledTimes(2);
    await v.graphics(true);
    v.act();
    expect(v.retry).not.toHaveBeenCalled();
    v.close();
  });

  it("retires action listeners at closing and on native end", async () => {
    for (const closing of [true, false]) {
      const v = await visit();
      await v.refuse();
      const end = closing ? v.active.end() : undefined;
      if (closing) v.act();
      v.close();
      await end;
      v.act(); v.act("squeeze");
      expect(v.retry).not.toHaveBeenCalled();
      expect(v.resume).toHaveBeenCalledTimes(2);
    }
  });

  it("never revives a disposed clock during a previously bound session", async () => {
    const v = await visit();
    await v.refuse();
    v.stop();
    v.act();
    expect(v.resume).toHaveBeenCalledTimes(2);
    v.close();
  });
});
