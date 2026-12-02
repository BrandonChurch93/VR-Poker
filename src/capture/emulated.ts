// The game's page in the WebXR emulator (tools/emulator: iwer, Meta Quest 3 profile), for tests only.
// Reached only by a dynamic import from src/main.ts when the address says ?xr=emulator; a visitor's page
// never fetches it. It installs the emulator before the page asks whether a headset is there, and gives a
// script (tools and tests in the headless browser) the emulated device: the head, both tracked hands, both
// controllers, and the frame pump, so the script decides when a frame happens.
//
// play(ticks) plays the made-up player's scripted hands THROUGH the emulated device: each tick the script's
// head and hands (room space) are put on the device in the device's own floor space, by the seat the session
// placed; one frame of the session is stepped (the page reads the head and the 25 joints of each hand back
// out of the session's frame, in room space, and draws both eyes); then the engine steps that one tick.
//
// THE EMULATOR IS NOT A HEADSET. What a real Quest 3 does stays UNKNOWN.
import { config } from "../core/config";
import { outOfRoom } from "../core/headset";
import { createRandom } from "../core/random";
import type { HandInput, HandSide, Pose, World } from "../core/world";
import { playerHands, tablePort, type PlayerHands } from "../hands";
import { EMULATED_FINGERS, emulatedHand } from "../../tools/emulator/hands-map";
import { installEmulator, type Emulator } from "../../tools/emulator/xr-emulator";
import type { FrameInterface } from "./api";

const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const installEmulated = () => {
  const emulator: Emulator = installEmulator();
  const device = emulator.device;
  const page = () => (window as unknown as { vrPoker: FrameInterface }).vrPoker;
  let script: PlayerHands | null = null;
  let scriptSeed = -1;

  /** The head, in the device's own floor space. */
  const setHead = (pose: Pose) => {
    device.position.set(pose.p[0], pose.p[1], pose.p[2]);
    device.quaternion.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
  };
  /** One tracked hand, in the device's own floor space. */
  const setHand = (side: HandSide, hand: Pick<HandInput, "wrist" | "pinch" | "curl">) => {
    const d = device.hands[side]!;
    const e = emulatedHand(hand);
    if (d.poseId !== e.pose) d.poseId = e.pose;
    for (const finger of EMULATED_FINGERS) d.setFingerPose(finger, e.toward, e.fingers[finger]);
    d.updatePinchValue(e.pinch);
    d.setPin({ anchor: "wrist", target: e.wrist as never, wristRotation: e.rotation as never });
  };
  /** One controller's grip, trigger and squeeze, in the device's own floor space. */
  const setController = (side: HandSide, grip: Pose, trigger: number, squeeze: number) => {
    const c = device.controllers[side]!;
    c.position.set(grip.p[0], grip.p[1], grip.p[2]);
    c.quaternion.set(grip.q[0], grip.q[1], grip.q[2], grip.q[3]);
    c.updateButtonValue("trigger", trigger);
    c.updateButtonValue("squeeze", squeeze);
  };

  // The session the page asks for is remembered here, so a test can end it from OUTSIDE the page's own code,
  // as the headset's own button does (the emulator's stand-in for that button; no headset is pressed).
  let session: { end(): Promise<void> } | null = null;
  const xr = (navigator as unknown as { xr: { requestSession(mode: string, init?: unknown): Promise<{ end(): Promise<void> }> } }).xr;
  const ask = xr.requestSession.bind(xr);
  xr.requestSession = async (mode, init) => (session = await ask(mode, init));

  const api = {
    /** Ends the session as the device does, not the page: what the headset's own button does. */
    quit: (): Promise<void> => (session ? session.end() : Promise.resolve()),
    what: "the WebXR emulator (iwer), not a headset",
    profile: emulator.profile,
    version: emulator.version,
    /** "hand": the device gives tracked hands; "controller": it gives controllers. */
    input: (mode: "hand" | "controller") => void (device.primaryInputMode = mode),
    setHead,
    setHand,
    setController,
    /**
     * For a test that takes the WebGL context away (the manager's call M45; tools/emulator/README.md): the
     * pump's hold on a lost context (no frame is handed on while it is lost, and nothing is thrown), the way
     * that hands the page's own frame on to the lost context, and the pump's record of both.
     */
    expectLoss: (on = true) => emulator.pump.expectLoss(on),
    handOnLost: (on = true) => emulator.pump.handOnLost(on),
    held: () => emulator.pump.held(),
    /** Steps that many frames of the browser and of the session. */
    pump: (frames = 1) => {
      let ran = 0;
      for (let i = 0; i < frames; i++) ran += emulator.pump.step();
      return ran;
    },
    /**
     * Plays up to `ticks` ticks of the made-up player's scripted hands through the emulated device, one frame
     * of the session for each tick, and stops early at the first happening of a kind in `until`.
     */
    play: (ticks: number, until: string[] = []) => {
      const vr = page();
      const seat = vr.headset.state().seat;
      if (!seat) throw new Error("No seat: the session has not placed the room yet.");
      // From here the test steps every tick itself: the page's clock no longer follows the frames' own times.
      let world = vr.step(0) as World;
      if (!script || scriptSeed !== world.seed) {
        // His own decisions, from the night's seed, as the night's own made-up player would make them.
        script = playerHands(config, tablePort, createRandom(world.seed), { fingersOnly: true });
        scriptSeed = world.seed;
      }
      const out = { from: world.tick, to: world.tick, frames: 0, happenings: [] as string[], read: [] as string[], lostTicks: 0, maxWristErrorM: 0, maxHeadErrorM: 0, kinds: {} as Record<string, number>, stopped: "" };
      for (let i = 0; i < ticks && !out.stopped; i++) {
        const asked = script.at(world.tick, world);
        setHead(outOfRoom(seat, asked.head));
        for (const side of ["left", "right"] as const) setHand(side, { ...asked.hands[side], wrist: outOfRoom(seat, asked.hands[side].wrist) });
        out.frames += emulator.pump.step() > 0 ? 1 : 0;
        world = vr.step(1) as World;
        const t = world.tick - 1;
        const state = vr.headset.state();
        if (state.head) out.maxHeadErrorM = Math.max(out.maxHeadErrorM, dist(state.head.p, asked.head.p));
        for (const side of ["left", "right"] as const) {
          const kind = state.hands?.[side] ?? "none";
          out.kinds[kind] = (out.kinds[kind] ?? 0) + 1;
          if (kind !== "tracked") out.lostTicks++;
          else out.maxWristErrorM = Math.max(out.maxWristErrorM, dist(world.hands[side].wrist.p, asked.hands[side].wrist.p));
        }
        for (const move of world.hands.moves) out.read.push(`${t}:${JSON.stringify(move)}`);
        for (const e of world.game.happenings) {
          const seatOf = (e as { seat?: string }).seat;
          const mine = seatOf === undefined || seatOf === "You";
          if (e.kind === "hand_ended" || ((e.kind === "move" || e.kind === "move_refused" || e.kind === "ante_paid" || e.kind === "cards_swapped") && mine))
            out.happenings.push(`${t}:${e.kind}${e.kind === "move" ? ":" + e.move : e.kind === "move_refused" ? ":" + e.reason : ""}`);
          if (until.includes(e.kind) && mine) out.stopped = e.kind;
        }
      }
      out.to = world.tick;
      return out;
    },
  };
  (window as unknown as { vrPokerEmulator: typeof api }).vrPokerEmulator = api;
  return api;
};
