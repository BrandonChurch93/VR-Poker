// Brought into the game's OWN page (?xr=emulator) by tools/emulator/seat.mjs, for kit/09-QA-GAUNTLET.md, row 14:
// "'Sit down' starts an immersive session; the table sits `seat.eyeAboveTableM` below the eyes; a scripted hand
// plays a whole hand with tracked-hand input and again with controllers".
//
// The page's own emulator door (src/capture/emulated.ts, window.vrPokerEmulator) plays the scripted hands as
// tracked hands. This file adds the "again with controllers", in the same way and through the same door: each
// tick the script's head and hands (room space) are put on the device in the device's own floor space, each
// hand as the controller it would hold (controllers-map.ts); one frame of the session is stepped (the page
// reads the grips, triggers and squeezes back out of the session's frame and draws both eyes); then the engine
// steps that one tick. It also remembers what the page asked the browser for when "Sit down" was pressed.
// Nothing of the game is changed. THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { config } from "../../src/core/config";
import { outOfRoom } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import type { HandInput, HandSide, Pose, World } from "../../src/core/world";
import { playerHands, tablePort, type PlayerHands } from "../../src/hands";
import { dist, qAngle } from "../../src/hands/math";
import { emulatedController, gripOffset, setForGrip } from "./controllers-map";

interface PageDoor {
  step(ticks?: number): unknown;
  headset: { state(): { seat: Pose | null; head: Pose | null; hands?: Record<HandSide, string> } };
}
interface EmulatorDoor {
  input(mode: "hand" | "controller"): void;
  setHead(pose: Pose): void;
  setController(side: HandSide, grip: Pose, trigger: number, squeeze: number): void;
  pump(frames?: number): number;
}
const page = () => (window as unknown as { vrPoker: PageDoor }).vrPoker;
const door = () => (window as unknown as { vrPokerEmulator: EmulatorDoor }).vrPokerEmulator;

// What the page asks the browser for when "Sit down" is pressed, and the session it is given.
let session: XRSession | null = null;
let asked: { mode: string; requiredFeatures: string[]; optionalFeatures: string[] } | null = null;
const xr = (navigator as unknown as { xr: { requestSession(mode: string, init?: { requiredFeatures?: string[]; optionalFeatures?: string[] }): Promise<XRSession> } }).xr;
const ask = xr.requestSession.bind(xr);
xr.requestSession = async (mode, init) => {
  asked = { mode, requiredFeatures: [...(init?.requiredFeatures ?? [])], optionalFeatures: [...(init?.optionalFeatures ?? [])] };
  return (session = await ask(mode, init));
};

const SIDES = ["left", "right"] as const;
let floor: XRReferenceSpace | null = null;
let offsets: Record<HandSide, Pose> | null = null;

/** The grips of both controllers in the device's own floor space, read from one frame of the session. */
const grips = async (): Promise<Record<HandSide, { grip: Pose | null; trigger: number; squeeze: number }>> => {
  if (!session) throw new Error("No session: press Sit down first.");
  floor ??= await session.requestReferenceSpace("local-floor");
  return new Promise((done) => {
    session!.requestAnimationFrame((_time, frame) => {
      const out = { left: { grip: null as Pose | null, trigger: 0, squeeze: 0 }, right: { grip: null as Pose | null, trigger: 0, squeeze: 0 } };
      for (const source of Array.from(frame.session.inputSources)) {
        if (source.handedness !== "left" && source.handedness !== "right") continue;
        const pose = source.gripSpace ? frame.getPose(source.gripSpace, floor!) : null;
        if (!pose) continue;
        const { position: p, orientation: q } = pose.transform;
        out[source.handedness] = { grip: { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] }, trigger: source.gamepad?.buttons[0]?.value ?? 0, squeeze: source.gamepad?.buttons[1]?.value ?? 0 };
      }
      done(out);
    });
    door().pump(1);
  });
};

/**
 * The device sets a controller by the origin of its pointing ray (tools/emulator/README.md, trap 9): where the
 * grip is from the pose that is set is measured once for each side from a frame of the session, and the
 * measure is checked on a second, turned pose.
 */
const calibrate = async () => {
  door().input("controller");
  const first: Record<HandSide, Pose> = { left: { p: [-0.25, 1.0, -0.35], q: [0, 0, 0, 1] }, right: { p: [0.25, 1.0, -0.35], q: [0, 0, 0, 1] } };
  for (const side of SIDES) door().setController(side, first[side], 0, 0);
  door().pump(1);
  const a = await grips();
  const found = {} as Record<HandSide, Pose>;
  for (const side of SIDES) {
    if (!a[side].grip) throw new Error(`The emulator gave no grip for the ${side} controller.`);
    found[side] = gripOffset(first[side], a[side].grip!);
  }
  const second: Record<HandSide, Pose> = { left: { p: [-0.1, 0.85, -0.3], q: [0.2705981, 0.6532815, -0.2705981, 0.6532815] }, right: { p: [0.14, 0.9, -0.42], q: [0.3535534, -0.3535534, 0.1464466, 0.8535534] } };
  for (const side of SIDES) door().setController(side, setForGrip(second[side], found[side]), 0.5, 0.25);
  door().pump(1);
  const b = await grips();
  offsets = found;
  const out = {} as Record<HandSide, unknown>;
  for (const side of SIDES) out[side] = { gripFromSetPose: found[side], checkGripErrorM: b[side].grip ? dist(b[side].grip!.p, second[side].p) : null, checkGripTurnRad: b[side].grip ? qAngle(b[side].grip!.q, second[side].q) : null, triggerSet: 0.5, triggerRead: b[side].trigger, squeezeSet: 0.25, squeezeRead: b[side].squeeze };
  return out;
};

let script: PlayerHands | null = null;
let scriptSeed = -1;

/**
 * As `vrPokerEmulator.play` (src/capture/emulated.ts), with controllers: plays up to `ticks` ticks of the
 * made-up player's scripted hands through the emulated device's two controllers, one frame of the session for
 * each tick, and stops early at the first happening of a kind in `until`.
 */
const playControllers = (ticks: number, until: string[] = []) => {
  if (!offsets) throw new Error("calibrate() first.");
  const vr = page();
  const seat = vr.headset.state().seat;
  if (!seat) throw new Error("No seat: the session has not placed the room yet.");
  // From here the tool steps every tick itself: the page's clock no longer follows the frames' own times.
  let world = vr.step(0) as World;
  if (!script || scriptSeed !== world.seed) {
    // His own decisions, from the night's seed, as the night's own made-up player would make them.
    script = playerHands(config, tablePort, createRandom(world.seed), { fingersOnly: true });
    scriptSeed = world.seed;
  }
  const out = { from: world.tick, to: world.tick, frames: 0, happenings: [] as string[], read: [] as string[], lostTicks: 0, maxWristErrorM: 0, maxHeadErrorM: 0, kinds: {} as Record<string, number>, stopped: "" };
  for (let i = 0; i < ticks && !out.stopped; i++) {
    const want = script.at(world.tick, world);
    door().setHead(outOfRoom(seat, want.head));
    const wrists = {} as Record<HandSide, HandInput["wrist"]>;
    for (const side of SIDES) {
      const c = emulatedController(want.hands[side]);
      wrists[side] = want.hands[side].wrist;
      door().setController(side, setForGrip(outOfRoom(seat, c.grip), offsets[side]), c.trigger, c.squeeze);
    }
    out.frames += door().pump(1) > 0 ? 1 : 0;
    world = vr.step(1) as World;
    const t = world.tick - 1;
    const state = vr.headset.state();
    if (state.head) out.maxHeadErrorM = Math.max(out.maxHeadErrorM, dist(state.head.p, want.head.p));
    for (const side of SIDES) {
      const kind = state.hands?.[side] ?? "none";
      out.kinds[kind] = (out.kinds[kind] ?? 0) + 1;
      if (kind !== "controller") out.lostTicks++;
      else out.maxWristErrorM = Math.max(out.maxWristErrorM, dist(world.hands[side].wrist.p, wrists[side].p));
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
};

const api = {
  /** What the page asked the browser for at "Sit down", and what kind of session it was given. */
  asked: () => (asked ? { ...asked, given: !!session, visibility: session?.visibilityState ?? null, blend: session?.environmentBlendMode ?? null } : null),
  calibrate,
  playControllers,
};
(window as unknown as { emuSeat: typeof api }).emuSeat = api;
export default api;
