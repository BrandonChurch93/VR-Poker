// Synthetic WebXR callback and draw acknowledgements. No GPU, device or external pose log.
import type { WebGLRenderer } from "three";
import { afterEach, expect, it, vi } from "vitest";
import { sessionInputs, startHeadsetSession } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame } from "../../src/core/headset";
import { scriptedSource } from "../../src/core/inputs";
import { emptyWorld, stillInputs } from "../../src/core/world";
import { pair, transform } from "./viewer";

afterEach(() => { vi.unstubAllGlobals(); });

async function setup() {
  vi.stubGlobal("XRRigidTransform", class {
    constructor(readonly position: unknown, readonly orientation: unknown) {}
  });
  const world = emptyWorld(config, 123, "live", "night.later");
  const base = Object.assign(new EventTarget(), { getOffsetReferenceSpace: () => new EventTarget() });
  const device = Object.assign(new EventTarget(), {
    inputSources: [], visibilityState: "visible",
    end: async () => { device.dispatchEvent(new Event("end")); },
  });
  let room: EventTarget = base, current: unknown;
  const xr = {
    enabled: false, isPresenting: true, setSession: async () => {}, setReferenceSpaceType() {},
    getReferenceSpace: () => room, setReferenceSpace: (s: EventTarget) => { room = s; },
    getFrame: () => current,
  };
  const session = await startHeadsetSession({
    xr: { requestSession: async () => device }, renderer: { xr } as unknown as WebGLRenderer, config, onEnd() {},
  });
  const source = headsetSource(() => session.latest(), stillInputs(0, config));
  const head = (t: number) => source.at(t, world);
  const at = (t: number) => session.stereoAt(head(t), t);
  const frame = (viewer: ReturnType<typeof pair> | null, again = false) => {
    const given = {
      session: device,
      getViewerPose(space: unknown) {
        if (space === base) return viewer && { transform: transform(3, 1.7, -2, .67) };
        expect(space).toBe(room);
        return viewer;
      },
    };
    current = given;
    return session.frame(given, again);
  };
  expect(frame(pair())).toBe(false);
  expect(at(0)).toBeNull();
  return { session, device, world, head, at, frame, xr, expire: () => { current = null; } };
}

it("separate render history: zero steps advance it; catch-up samples stamp their own ticks", async () => {
  const { session, frame, at } = await setup();
  expect(frame(pair(.1))).toBe(true);
  expect(at(1)).toBeNull();
  session.drawn();
  frame(pair(.2));
  session.drawn(); // no tick
  frame(pair(.3));
  const a = at(2)!, b = at(3)!;
  expect(a.tick).toBe(2);
  expect(b.tick).toBe(3);
  expect(a.head.p).toEqual([.3,0,0]);
  expect(a.previous.head.p).toEqual([.2,0,0]);
  expect(a.previous).not.toHaveProperty("previous");
  expect(b.previous).toEqual(a.previous);
  expect(a.left[0][3] - a.previous.left[0][3]).toBeCloseTo(-.1 / Math.SQRT2, 10);
  session.drawn();
  frame(pair(.4));
  expect(at(4)?.previous.head.p[0]).toBe(.3);
  frame(pair(.5)); // a frame read but not submitted is not a draw
  expect(at(5)).toBeNull();
});

it("caption field can persist through loss; no XR exclusion until both views have returned and been drawn", async () => {
  const { session, frame, at, head } = await setup();
  frame(pair());
  const field = head(1).headsetField;
  expect(field).toBeDefined();
  session.drawn();
  const mono = pair();
  mono.views.pop();
  for (const missing of [null, mono]) {
    frame(missing);
    const sample = head(2);
    if (!missing) expect(sample.headsetField).toEqual(field);
    expect(session.stereoAt(sample, 2)).toBeNull();
    session.drawn();
    frame(pair());
    expect(at(3)).toBeNull();
    session.drawn();
    frame(pair());
    expect(at(4)).not.toBeNull();
    session.drawn();
  }
});

it("a recenter through missing tracking and a reference-space reset each need fresh history", async () => {
  const { session, xr, frame, at } = await setup();
  const first = xr.getReferenceSpace();
  frame(pair());
  session.drawn();
  expect(frame(null, true)).toBe(false);
  expect(at(1)).toBeNull();
  expect(frame(pair(.2))).toBe(false);
  expect(xr.getReferenceSpace()).not.toBe(first);
  expect(session.counts().seated).toBe(2);
  frame(pair(.3));
  expect(at(2)).toBeNull();
  session.drawn();
  frame(pair(.4));
  expect(at(3)?.previous.head.p[0]).toBe(.3);
  xr.getReferenceSpace().dispatchEvent(new Event("reset"));
  expect(at(4)).toBeNull();
  session.drawn();
  frame(pair(.5));
  expect(at(5)).toBeNull();
});

it("stale/frozen/mixed inputs and adapters cannot reuse or relabel a pair", async () => {
  const { session, world, head, at, frame } = await setup();
  frame(pair());
  const older = head(1);
  session.drawn();
  frame(pair());
  const sample = head(2);
  expect(session.stereoAt(older, 2)).toBeNull();
  expect(session.stereoAt({ ...older, tick: 2 }, 2)).toBeNull(); // identical numbers, old pose
  expect(session.stereoAt({ ...sample, xrHandoverAt: 2 }, 2)).toBeNull();
  expect(session.stereoAt({ ...sample, desktopFovXDegrees: 90 }, 2)).toBeNull();
  expect(at(NaN)).toBeNull();
  const valid = { ...sample, stereoView: session.stereoAt(sample, 2) };
  expect(valid.stereoView).not.toBeNull();
  for (const desktop of [true, false]) {
    const carried = desktopEyesInput(valid, 3, 960, 540, desktop);
    expect(carried.stereoView).toBeNull();
    expect(carried.desktopFovXDegrees).toBeUndefined();
  }
  const source = sessionInputs({ name: "tracked", at: () => valid }, () => session.latest());
  source.endSession(valid);
  expect(source.at(3, world).stereoView).toBeNull();
  expect(scriptedSource([valid], config).at(2, world)).not.toHaveProperty("stereoView");
  expect(stillInputs(2, config)).not.toHaveProperty("stereoView");
});

it("tracking alone, including a raw emulator helper with two valid views, never asserts a draw", () => {
  const raw = readHeadsetFrame({ getViewerPose: () => pair() }, [], {});
  const world = emptyWorld(config, 123, "live", "night.later");
  const input = headsetSource(() => raw, stillInputs(0, config));
  expect(raw.stereo).toBeTruthy();
  expect(input.at(3, world).stereoView).toBeNull();
  expect(input.at(4, world).stereoView).toBeNull();
});

it.each(["expire", "end", "hidden", "inputsourceschange", "visibilitychange", "space", "presenting"])(
  "invalidates both views on %s", async (cause) => {
    const { frame, session, at, xr, device, expire } = await setup();
    frame(pair());
    session.drawn();
    frame(pair());
    expect(at(1)).not.toBeNull();
    if (cause === "expire") expire();
    else if (cause === "end") await session.end();
    else if (cause === "hidden") device.visibilityState = "hidden";
    else if (cause === "space") xr.setReferenceSpace(new EventTarget());
    else if (cause === "presenting") xr.isPresenting = false;
    else device.dispatchEvent(new Event(cause));
    expect(at(2)).toBeNull();
    session.drawn();
    if (cause === "end") {
      expect(session.latest()).toBeNull();
      expect(frame(pair())).toBe(false);
    } else if (cause !== "space") {
      device.visibilityState = "visible";
      xr.isPresenting = true;
      frame(pair());
      expect(at(3)).toBeNull();
    }
  });
