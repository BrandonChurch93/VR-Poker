// The headset session, the part that touches the browser (kit/05-ARCHITECTURE.md, Modes; the logic is
// src/core/headset.ts). On "Sit down" where the browser can: the session is asked for, the renderer is
// given it, and from then on every frame comes from the session's own loop (renderer.setAnimationLoop),
// drawn by the headset's two cameras. The room is placed once, on the first frame that has the player's
// head: an offset space puts the room's origin so the felt is `seat.eyeAboveTableM` below the player's own
// eyes (config, seat.note), and every pose read afterwards (the head, the hands, the cameras) is in room
// space with no other arithmetic. "Set my seat again" on the watch places it again.
//
// Nothing here has been run on a headset: it is proven in the WebXR emulator only (tools/emulator; the
// emulator is not a headset). What a real Quest 3 does is UNKNOWN.
import type * as THREE from "three";
import type { ShowcaseConfig } from "../core/config";
import { HEADSET_MODE, HEADSET_SPACE, headsetHand, headsetSessionInit, noHeadsetHand, readHeadsetFrame, seatFromHead, type HeadsetFrame, type SourceSelection, type XRHeadsetFrameLike, type XRInputSourceLike } from "../core/headset";
import { headFromXR } from "../hands/sources/tracked";
import { isClosed } from "../hands/system";
import { HAND_SIDES, type HandSide, type Inputs, type InputSource, type Pose, type StereoSample, type StereoView, type World } from "../core/world";

/** Only after session.frame accepted this draw in the current seat space. No previous pose or eye pair needed. */
export function xrListenerHead(frame: HeadsetFrame | null, state: { seated: boolean; stepped: boolean; playingTake: boolean }): Readonly<Pose> | undefined {
  if (!state.seated || state.stepped || state.playingTake || frame?.viewerUnavailable) return undefined;
  return frame?.head ?? undefined;
}

// Browser identities belong to this frame only, never to recorded inputs.
const frameSources = new WeakMap<HeadsetFrame, SourceSelection>();
// Shared by the session's callbacks, not by different sessions. A visibility
// event must also stop a tick which would reuse the last sampled frame.
const watchVisibility = new WeakMap<HeadsetFrame, { obscured: boolean; pending: boolean }>();
type Owner = { kind: "joints" | "grip"; source: XRInputSourceLike };

/** A new session may begin with both hands already closed and no intervening
 * frame of missing joints. Report the break once, on the next ordinary tick,
 * even when the next Sit down falls back to mouse hands. Never step the game
 * on end, borrow a release from the new pose or replay the old commands. */
/** `observe`, when the caller has one, reads the headset's own sample of a tick and takes nothing else
 * (no queued press, no mouse event). A caller without one is read on no break tick, as before. */
export const sessionInputs = (live: InputSource & { observe?(tick: number, world: Readonly<World>): void }, latest: () => HeadsetFrame | null) => {
  let interrupted: Inputs | null = null;
  let firstXR = true;
  let seenGap = 0;
  let seenHands: HeadsetFrame["handGapSerial"];
  let owners: Partial<Record<HandSide, Owner>> = {};
  return {
    get name() { return live.name; },
    endSession(last: Inputs | null) {
      interrupted = last;
      firstXR = true;
      seenGap = 0;
      seenHands = undefined;
      owners = {};
    },
    at(tick: number, world: Readonly<World>): Inputs {
      if (!interrupted) {
        const sample = live.at(tick, world);
        // Only the live tick acknowledges a gap. Reading latest(), observing a
        // session break or submitting a picture must not consume it.
        const frame = latest();
        if (!frame) {
          owners = {};
          return sample;
        }
        const serial = frame.viewerGapSerial ?? 0;
        let next: Inputs = serial !== seenGap ? { ...sample, xrViewerGap: true } : sample;
        const visibility = watchVisibility.get(frame);
        if (visibility && (visibility.obscured || visibility.pending)) {
          next = { ...next, xrWatchBlocked: true };
          // Only the first live tick from a fresh visible callback pays the
          // interruption. Stale reads and zero-tick callbacks cannot pay it.
          if (!visibility.obscured) visibility.pending = false;
        }
        seenGap = serial;
        const first = firstXR;
        firstXR = false;
        // Report a lost side once, even if it came back closed between ticks.
        // A tick already missing it is itself the break, not a second debt.
        const gaps = frame.handGapSerial;
        const lostLeft = (gaps?.left ?? 0) !== (seenHands?.left ?? 0);
        const lostRight = (gaps?.right ?? 0) !== (seenHands?.right ?? 0);
        seenHands = gaps;
        // Mouse ticks before the first XR pose do not count as an open hand.
        // Only a hand that arrives shut needs the normal lost-hand latch:
        // an idle controller can rest between release and grab thresholds.
        const { left, right } = next.hands;
        // A fallback that never supplied a tick cannot transfer an armed gesture.
        // Compare only the actual reader on consecutive ticks. A real change of
        // modality keeps the normal handoff; a lost tick already breaks ownership.
        // The live fade repeats the last hands, not the new frame's readers.
        const chosen = world.game?.over ? undefined : frameSources.get(frame);
        const guard = (side: HandSide, lost: boolean) => {
          const hand = next.hands[side];
          const kind = hand.joints ? "joints" : "grip";
          const source = hand.tracked ? chosen?.[side][kind] : undefined;
          const before = owners[side];
          const changed = source !== undefined && before?.kind === kind && before.source !== source;
          const stop = hand.tracked && (lost || (first && isClosed(hand)) || changed);
          if (source && !stop) owners[side] = { kind, source };
          else delete owners[side];
          return stop;
        };
        const guardLeft = guard("left", lostLeft);
        const guardRight = guard("right", lostRight);
        if (!guardLeft && !guardRight) return next;
        const missing = noHeadsetHand();
        return { ...next, stereoView: first ? null : next.stereoView, hands: {
          left: guardLeft ? headsetHand("left", missing, left) : left,
          right: guardRight ? headsetHand("right", missing, right) : right,
        } };
      }
      const last = interrupted;
      interrupted = null;
      const frame = latest();
      firstXR = !frame; // This break already guards both hands if XR resumed.
      owners = {};
      seenHands = frame?.handGapSerial;
      // The resumed XR frame is read by the source for its own record (its kinds, its last sample). Nothing
      // of that read goes to the game on this tick: both hands missing, no presses.
      if (frame) live.observe?.(tick, world);
      const missing = noHeadsetHand();
      // A fallback or repaired head is not a fresh viewer. Report any pending
      // gap here too, but only the first ordinary XR tick consumes its serial.
      const viewerGap = frame && (!frame.head || frame.viewerUnavailable || (frame.viewerGapSerial ?? 0) !== seenGap);
      return {
        tick, head: frame?.head ?? last.head, stereoView: null,
        ...(viewerGap ? { xrViewerGap: true as const } : {}),
        ...(!frame ? { xrHandoverAt: tick } : {}),
        ...(frame?.headsetField ? { headsetField: frame.headsetField } : {}),
        hands: {
          left: headsetHand("left", missing, last.hands.left),
          right: headsetHand("right", missing, last.hands.right),
        },
        presses: [],
      };
    },
  };
};

export interface HeadsetSession {
  /**
   * The top of every frame of the session: places the seat when it is not placed (or `again` is true, or was
   * true on an earlier frame that had no head: the ask is kept until a frame has one), and
   * reads the head and the hands in room space. False on a frame that must not be stepped or drawn: the
   * headset gave no head yet, or the seat was placed in this very frame (its cameras still have the old space).
   */
  frame(frame: unknown, again?: boolean): boolean;
  /** Only between frame() and drawn(), for ticks sourced from that exact frame. */
  stereoAt(sample: Inputs, tick: number): StereoView | null;
  /** Record a submitted stereo picture even if it advanced no ticks. */
  drawn(): void;
  /** A gap or transition invalidates both sides of the pair. */
  discardView(): void;
  /** The newest frame read, in room space; null before the seat is placed. */
  latest(): HeadsetFrame | null;
  /** The room's origin in the headset's floor space; null before the seat is placed. */
  seat(): Pose | null;
  /** How many frames the session has given, and how many times the seat was placed. */
  counts(): { frames: number; seated: number };
  ended(): boolean;
  /** Ends the session. Resolves when it has ended (at once if it already has). */
  end(): Promise<void>;
}

interface XRLike {
  requestSession(mode: string, init: unknown): Promise<unknown>;
}

const ask = async (read: () => XRLike | undefined): Promise<XRSession> => {
  // The getter as well as the call can throw. Run both BEFORE yielding the press; an async
  // function turns a synchronous refusal into the same rejection as a dismissed prompt.
  const xr = read();
  if (!xr) throw new Error("WebXR is no longer available.");
  return (await xr.requestSession(HEADSET_MODE, { requiredFeatures: [...headsetSessionInit.requiredFeatures], optionalFeatures: [...headsetSessionInit.optionalFeatures] })) as XRSession;
};

/** A failed start must not wait on another browser prompt or lose its own error to a failed end. */
const giveBack = async (session: XRSession) => {
  try {
    await session.end();
  } catch {
    // The device may already have closed the session.
  }
};

/** Ask in the press, before the game is ready. Until the renderer claims it, the press owns the
 * session, including a grant that arrives AFTER a failed start and one closed while sound loads. */
export const reserveHeadset = (read: () => XRLike | undefined) => {
  let ended = false;
  let released = false;
  let claimed = false;
  const closed = () => void (ended = true);
  const grant = ask(read).then((session) => {
    session.addEventListener("end", closed, { once: true });
    return session;
  });
  // A refusal can arrive well before the renderer is ready to claim the session.
  void grant.catch(() => {});
  return {
    async requestSession() {
      const session = await grant;
      if (ended || claimed || released) throw new Error("Headset session unavailable before the game started.");
      claimed = true;
      session.removeEventListener("end", closed);
      return session;
    },
    release() {
      if (claimed || released) return;
      released = true;
      void grant.then((session) => {
        session.removeEventListener("end", closed);
        if (!ended) void giveBack(session);
      }, () => {});
    },
  };
};

/** Asks for the session and gives it to the renderer. Must be called from the press itself (a browser asks for that). */
export const startHeadsetSession = async (o: {
  xr: XRLike; renderer: THREE.WebGLRenderer; config: ShowcaseConfig; onEnd: () => void;
  audioWake?: { live(): boolean; seated(): boolean; held(): boolean; retry(): void };
}): Promise<HeadsetSession> => {
  const { renderer, config } = o;
  const session = await ask(() => o.xr);
  const wasEnabled = renderer.xr.enabled;
  let bound = false;
  let ended = false;
  let closing = false;
  const wake = o.audioWake;
  const actions = wake ? new AbortController() : null;
  let previous: StereoSample | null = null;
  let active: XRFrame | null = null;
  const discardView = () => {
    previous = null;
    active = null;
  };
  let whenEnded: () => void = () => {};
  const hasEnded = new Promise<void>((resolve) => (whenEnded = resolve));
  const closed = () => {
    if (ended) return;
    ended = true;
    actions?.abort();
    discardView();
    whenEnded();
    // Only a session that actually started may stop the night and its sound.
    if (bound) o.onEnd();
  };
  let base: XRReferenceSpace;
  try {
    session.addEventListener("end", closed, { once: true });
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType(HEADSET_SPACE);
    await Promise.race([renderer.xr.setSession(session), hasEnded]);
    if (ended) throw new Error("Headset session ended during setup.");
    // The room uses an offset of the headset's own floor space.
    const space = renderer.xr.getReferenceSpace();
    if (!space) throw new Error("The headset did not give a floor space.");
    base = space;
    bound = true;
  } catch (error) {
    renderer.xr.enabled = wasEnabled;
    if (!ended) void giveBack(session);
    throw error;
  }
  if (wake && actions) {
    // Do not consume the action, change a hand, or defer beyond the gesture.
    // The flat document can be hidden while the immersive session is visible.
    const intent = (event: XRInputSourceEvent) => {
      try {
        if (closing || ended || !wake.live() || !event.isTrusted || event.currentTarget !== session ||
            !wake.seated() || wake.held() || session.visibilityState !== "visible" ||
            !renderer.xr.isPresenting || renderer.xr.getSession?.() !== session ||
            event.frame?.session !== session || !event.inputSource ||
            !Array.from(session.inputSources).includes(event.inputSource)) return;
        wake.retry();
      } catch {
        // An unavailable device or expired input event must not break play.
      }
    };
    const options = { passive: true, signal: actions.signal };
    session.addEventListener("select", intent, options);
    session.addEventListener("squeeze", intent, options);
  }
  let room: XRReferenceSpace | null = null;
  let seat: Pose | null = null;
  let latest: HeadsetFrame | null = null;
  let viewerGapSerial = 0;
  let selected: SourceSelection = { left: {}, right: {} };
  const gaps = { left: 0, right: 0 };
  // Joints win, but an independently sampled grip can bridge a modality
  // change. A newly added device has not supplied any pose yet.
  const select = (next: SourceSelection) => {
    for (const side of HAND_SIDES) {
      const before = selected[side], after = next[side];
      if ((before.joints || before.grip) && !after.joints && !after.grip) gaps[side]++;
    }
    selected = next;
  };
  let frames = 0;
  let seated = 0;
  // B8022 (b): "Set my seat again" asked for and not yet done. The press lasts one tick; a frame in which the
  // headset gives no head cannot place the seat, so the ask is kept and tried again on the next frame.
  let owed = false;
  const obscured = () => session.visibilityState === "hidden" || session.visibilityState === "visible-blurred";
  const visibility = { obscured: obscured(), pending: false };
  const blockWatch = () => {
    visibility.obscured = true;
    visibility.pending = true;
  };
  session.addEventListener("visibilitychange", () => {
    discardView();
    // Even a return event is not a fresh view of the watch.
    blockWatch();
  });
  session.addEventListener("inputsourceschange", event => {
    discardView();
    if (!event.removed?.length) return;
    const removed = new Set<unknown>(event.removed);
    const next: SourceSelection = { left: {}, right: {} };
    for (const side of HAND_SIDES) {
      const { joints, grip } = selected[side];
      if (joints && !removed.has(joints)) next[side].joints = joints;
      if (grip && !removed.has(grip)) next[side].grip = grip;
    }
    select(next);
  });
  base.addEventListener?.("reset", discardView);
  // Three reads getViewerPose(getReferenceSpace()) before the page callback.
  // Its current frame expires on return. Never pair a different room, session
  // or callback with the pose we sampled, even if the head didn't move.
  const inFrame = () => active !== null && !ended && !closing && !owed &&
    session.visibilityState === "visible" && active.session === session &&
    renderer.xr.isPresenting && renderer.xr.getFrame?.() === active &&
    renderer.xr.getReferenceSpace() === room;

  return {
    frame(given, again = false) {
      if (active || again) discardView(); // prior frame not confirmed, or recenter
      if (ended || closing || !given || typeof given !== "object") {
        discardView();
        return false;
      }
      const frame = given as XRHeadsetFrameLike;
      if ("session" in frame && (frame.session !== session || renderer.xr.getFrame?.() !== given)) {
        discardView();
        return false;
      }
      frames++;
      let fresh = false;
      if (again) owed = true;
      if (!room || owed) {
        const head = headFromXR(frame, base);
        if (!head) return false;
        owed = false;
        seat = seatFromHead(head, config);
        // The offset is the pose of the new space's origin in the base space: the room's origin, by the seat.
        room?.removeEventListener?.("reset", discardView);
        room = base.getOffsetReferenceSpace(new XRRigidTransform({ x: seat.p[0], y: seat.p[1], z: seat.p[2] }, { x: seat.q[0], y: seat.q[1], z: seat.q[2], w: seat.q[3] }));
        room.addEventListener?.("reset", discardView);
        renderer.xr.setReferenceSpace(room);
        seated++;
        fresh = true;
      }
      const chosen: SourceSelection = { left: {}, right: {} };
      latest = readHeadsetFrame(frame, Array.from(session.inputSources) as unknown as XRInputSourceLike[], room, chosen);
      frameSources.set(latest, chosen);
      if (obscured()) blockWatch();
      else if (session.visibilityState === "visible") {
        if (visibility.obscured) visibility.pending = true;
        visibility.obscured = false;
      }
      watchVisibility.set(latest, visibility);
      select(chosen);
      if (gaps.left || gaps.right) latest.handGapSerial = { ...gaps };
      // A callback can advance zero ticks. Keep the break across newer poses,
      // independently of whether the renderer had both eye projections.
      if (!fresh && latest.viewerUnavailable) viewerGapSerial++;
      if (viewerGapSerial) latest.viewerGapSerial = viewerGapSerial;
      active = given as XRFrame;
      if (fresh || !latest.stereo || !inFrame()) discardView();
      return !fresh;
    },
    stereoAt(sample, tick) {
      if (!inFrame()) {
        discardView();
        return null;
      }
      const current = latest?.stereo;
      if (!current || !previous || !Number.isSafeInteger(tick) || tick < 0 ||
          sample.tick !== tick || sample.head !== latest?.head || sample.xrHandoverAt !== undefined ||
          sample.desktopFovXDegrees !== undefined || sample.desktopFovYDegrees !== undefined ||
          !current.head.p.every((v, i) => v === sample.head.p[i]) ||
          !current.head.q.every((v, i) => v === sample.head.q[i])) return null;
      return { ...current, tick, previous };
    },
    drawn() {
      previous = inFrame() ? latest?.stereo ?? null : null;
      active = null;
    },
    discardView,
    latest: () => ended || closing ? null : latest,
    seat: () => seat,
    counts: () => ({ frames, seated }),
    ended: () => ended,
    end: async () => {
      closing = true;
      actions?.abort();
      discardView();
      if (!ended) await session.end().catch(() => {});
      await hasEnded;
    },
  };
};
