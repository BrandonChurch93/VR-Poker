// The headset session (kit/05-ARCHITECTURE.md, Modes; kit/08-BUILD-ORDER.md, Phase 2).
// First the logic, with no browser: the check, the seat, the hands' source. Then the page itself in the WebXR
// emulator (iwer, Meta Quest 3 profile) in the workspace's headless browser: a session starts from "Sit down",
// the room is placed under the emulated head, frames are drawn to both eyes, emulated tracked hands are read
// in room space, the session ends cleanly and the page shows "Sit down" again. Every frame is stepped by the test; nothing waits on wall time.
// THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { HEADSET_MODE, canHeadset, headsetHand, headsetSessionInit, headsetSource, intoRoom, noHeadsetHand, outOfRoom, readHeadsetFrame, seatEyes, seatFromHead, type HeadsetFrame } from "../src/core/headset";
import { stillInputs, type Pose, type Quat, type Vec3, type World } from "../src/core/world";
import { GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { JOINT } from "../src/hands/skeleton";

const yaw = (degrees: number): Quat => [0, Math.sin((degrees * Math.PI) / 360), 0, Math.cos((degrees * Math.PI) / 360)];
const pitch = (degrees: number): Quat => [Math.sin((degrees * Math.PI) / 360), 0, 0, Math.cos((degrees * Math.PI) / 360)];
const times = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const near = (a: readonly number[], b: readonly number[], digits = 6) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], digits));
/** 25 joints in a row along -z from a wrist, 7 numbers each: enough for the tracked-hand reader. */
const joints = (wrist: Vec3): number[] => {
  const out: number[] = [];
  Object.keys(JOINT).forEach((_name, i) => out.push(wrist[0] + (i % 5) * 0.01, wrist[1], wrist[2] - Math.floor(i / 5) * 0.02, 0, 0, 0, 1));
  return out;
};

describe("the headset session's logic (no browser)", () => {
  it("asks the browser whether it can, and takes no WebXR, a refusal or a failure as no", async () => {
    expect(await canHeadset(undefined)).toBe(false);
    expect(await canHeadset(null)).toBe(false);
    const asked: string[] = [];
    expect(await canHeadset({ isSessionSupported: async (mode) => (asked.push(mode), true) })).toBe(true);
    expect(asked).toEqual(["immersive-vr"]);
    expect(await canHeadset({ isSessionSupported: async () => false })).toBe(false);
    expect(await canHeadset({ isSessionSupported: async () => Promise.reject(new Error("SecurityError")) })).toBe(false);
    expect(HEADSET_MODE).toBe("immersive-vr");
    expect(headsetSessionInit).toEqual({ requiredFeatures: ["local-floor"], optionalFeatures: ["hand-tracking"] });
  });

  it("places the room so the felt is seat.eyeAboveTableM below the player's own eyes, whatever their height and facing", () => {
    for (const head of [
      { p: [0, 1.2, 0.9] as Vec3, q: yaw(0) },
      { p: [0.4, 1.55, -0.3] as Vec3, q: yaw(30) },
      { p: [-2, 1.02, 3] as Vec3, q: times(yaw(-135), pitch(-25)) },
      { p: [1, 1.9, 1] as Vec3, q: times(yaw(180), pitch(40)) },
    ]) {
      const seat = seatFromHead(head, config);
      // The room is turned about the upright axis only: its floor stays level.
      expect(seat.q[0]).toBe(0);
      expect(seat.q[2]).toBe(0);
      const inRoom = intoRoom(seat, head);
      // The head is at the seat's eyes: over the seat, and the felt is eyeAboveTableM under it.
      near(inRoom.p, seatEyes(config));
      expect(inRoom.p[1] - config.seat.tableHeightM).toBeCloseTo(config.seat.eyeAboveTableM, 9);
      // The felt's height in the headset's own floor space is the player's eyes less eyeAboveTableM.
      expect(outOfRoom(seat, { p: [0, config.seat.tableHeightM, 0], q: [0, 0, 0, 1] }).p[1]).toBeCloseTo(head.p[1] - config.seat.eyeAboveTableM, 9);
      // The way the head faces, flattened, is the way from the seat to Sal (the room's -z); a nod stays a nod.
      const fx = 2 * (inRoom.q[0] * inRoom.q[2] + inRoom.q[3] * inRoom.q[1]);
      expect(Math.abs(fx)).toBeLessThan(1e-9);
      // There and back is the same pose.
      const again = outOfRoom(seat, inRoom);
      near(again.p, head.p);
      expect(Math.abs(again.q[0] * head.q[0] + again.q[1] * head.q[1] + again.q[2] * head.q[2] + again.q[3] * head.q[3])).toBeCloseTo(1, 9);
    }
    // The seat's eyes are the capture's eyes: config seat.eyeHeightM over the seat.
    expect(seatEyes(config)).toEqual(stillInputs(0, config).head.p);
    // A head that looks straight down has no flat facing: the room keeps the space's own -z.
    expect(seatFromHead({ p: [0, 1.5, 0], q: pitch(-90) }, config).q[1]).toBeCloseTo(0, 6);
  });

  it("makes each hand the tracked hand where the headset gives joints, else the controller, else lost", () => {
    const first = stillInputs(0, config);
    const grip: Pose = { p: [0.2, 0.9, 0.5], q: [0, 0, 0, 1] };
    const tracked = headsetHand("right", { ...noHeadsetHand(), joints: joints([0.2, 0.8, 0.4]), grip }, first.hands.right);
    expect(tracked.tracked).toBe(true);
    expect(tracked.joints).toHaveLength(25 * 7);
    near(tracked.wrist.p, [0.2, 0.8, 0.4]);
    const held = headsetHand("right", { joints: null, grip, trigger: 0.75, squeeze: 1 }, first.hands.right);
    expect(held.tracked).toBe(true);
    expect(held.joints).toBeNull();
    expect(held.pinch).toBe(0.75);
    near(held.wrist.p, [grip.p[0] + GRIP_TO_WRIST[0], grip.p[1] + GRIP_TO_WRIST[1], grip.p[2] + GRIP_TO_WRIST[2]]);
    const lost = headsetHand("left", noHeadsetHand(), first.hands.left);
    expect(lost.tracked).toBe(false);
    expect(lost.wrist).toEqual(first.hands.left.wrist);

    // As a source: a tick between two frames gets the same frame again; a frame with no head keeps the last head.
    let frame: HeadsetFrame | null = null;
    const source = headsetSource(() => frame, first);
    const world = {} as World;
    expect(source.at(5, world).hands.left.tracked).toBe(false);
    expect(source.at(5, world).head).toEqual(first.head);
    frame = { head: { p: [0, 1.25, 0.85], q: [0, 0, 0, 1] }, left: { ...noHeadsetHand(), joints: joints([-0.2, 0.8, 0.4]) }, right: { joints: null, grip, trigger: 1, squeeze: 0 } };
    const a = source.at(6, world);
    expect(a.tick).toBe(6);
    expect(a.head.p).toEqual([0, 1.25, 0.85]);
    expect(source.kinds()).toEqual({ left: "tracked", right: "controller" });
    expect(source.name).toBe("tracked");
    expect(a.presses).toEqual([]);
    const b = source.at(7, world);
    expect({ ...b, tick: 6 }).toEqual(a);
    frame = { head: null, left: noHeadsetHand(), right: { joints: null, grip, trigger: 0, squeeze: 0 } };
    const c = source.at(8, world);
    expect(c.head.p).toEqual([0, 1.25, 0.85]);
    expect(c.hands.left.tracked).toBe(false);
    expect(source.name).toBe("controllers");
  });

  it("reads a session's frame: the viewer, each hand's 25 joints, each controller's grip, trigger and squeeze", () => {
    const pose = (p: Vec3) => ({ transform: { position: { x: p[0], y: p[1], z: p[2] }, orientation: { x: 0, y: 0, z: 0, w: 1 } } });
    const space = { name: "room" };
    const frame = {
      getViewerPose: (base: unknown) => (base === space ? pose([0, 1.2, 0.9]) : null),
      getJointPose: (joint: unknown, base: unknown) => (base === space ? pose([(joint as { i: number }).i * 0.01, 0.8, 0.4]) : null),
      getPose: (given: unknown, base: unknown) => (base === space && given === "grip" ? pose([0.3, 0.9, 0.5]) : null),
    };
    const hand = { get: (name: string) => ({ i: Object.keys(JOINT).indexOf(name) }) };
    const read = readHeadsetFrame(frame, [{ handedness: "left", hand }, { handedness: "right", gripSpace: "grip", gamepad: { buttons: [{ value: 0.5 }, { value: 1 }] } }, { handedness: "none", gripSpace: "grip" }], space);
    expect(read.head?.p).toEqual([0, 1.2, 0.9]);
    expect(read.left.joints).toHaveLength(25 * 7);
    expect(read.left.grip).toBeNull();
    expect(read.right.joints).toBeNull();
    expect(read.right.grip?.p).toEqual([0.3, 0.9, 0.5]);
    expect([read.right.trigger, read.right.squeeze]).toEqual([0.5, 1]);
  });
});

// ---- the page in the emulator ----
interface EmulatedPage {
  vrPoker: {
    ready: Promise<unknown>;
    seated(): boolean;
    state(): World;
    info(): { game: { standInSystems: string[] } | null; format: { width: number; height: number } };
    headset: { state(): { on: boolean; presenting: boolean; seat: Pose | null; frames: number; seated: number; hands: Record<string, string> | null; head: Pose | null }; still(): Promise<string>; end(): Promise<unknown> };
    press(name: string): number;
    step(ticks: number): World;
  };
  vrPokerEmulator: {
    what: string;
    profile: string;
    version: string;
    input(mode: string): void;
    quit(): Promise<void>;
    setHead(pose: Pose): void;
    pump(frames?: number): number;
    play(ticks: number, until?: string[]): { from: number; to: number; frames: number; happenings: string[]; read: string[]; lostTicks: number; maxWristErrorM: number; maxHeadErrorM: number; kinds: Record<string, number>; stopped: string };
  };
}
const w = () => window as unknown as EmulatedPage;

describe("the page's headset session in the WebXR emulator (Quest 3 profile; the emulator is not a headset)", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  let consoleLines: string[] = [];
  const keep = process.env.VRP_SHOTS === "1";
  /** VRP_HEADSET_HAND=1: the emulated hands go on until the ante is paid (about 1,820 frames; MEASURED 98 s alone on the cloud machine). */
  const wholeMove = process.env.VRP_HEADSET_HAND === "1";
  const head: Pose = { p: [0.4, 1.55, -0.3], q: yaw(30) };

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] } });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
    consoleLines = opened.consoleLines;
    await page.goto(`http://127.0.0.1:${port}/?xr=emulator&preset=hand.ante&seed=${config.seed}&tier=rough`, { waitUntil: "load" });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 120000 });
    // Frames happen only when the test steps them: the page's start is stepped until it is ready.
    for (let i = 0; i < 400; i++) {
      const ready = await page.evaluate(async () => {
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return await Promise.race([(window as unknown as EmulatedPage).vrPoker.ready.then(() => true), new Promise<boolean>((r) => queueMicrotask(() => queueMicrotask(() => r(false))))]);
      });
      if (ready) break;
    }
  }, 240000);
  afterAll(async () => {
    await browser?.close();
    await server?.close();
  });

  it("starts a session from Sit down, places the room under the emulated head, draws both eyes, reads emulated tracked hands, and ends cleanly", async () => {
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPokerEmulator.what)).toMatch(/not a headset/);
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPokerEmulator.profile)).toBe("Meta Quest 3");
    // The live night is played by hands: no stand-in system is in its list.
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.info().game?.standInSystems)).toEqual([]);
    const startTick = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.state().tick);
    // The emulated head: somewhere in the device's own floor space, 1.55 m up, turned 30 degrees to the left.
    await page.evaluate((h) => {
      const e = (window as unknown as EmulatedPage).vrPokerEmulator;
      e.input("hand");
      e.setHead(h);
      e.pump(2);
    }, head);
    expect(await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state().on)).toBe(false);
    await page.click("#sit");
    let state = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    for (let i = 0; i < 400 && !(state.seat && state.head && (await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.seated()))); i++) {
      state = await page.evaluate(async () => {
        await new Promise<void>((r) => queueMicrotask(r));
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return (window as unknown as EmulatedPage).vrPoker.headset.state();
      });
    }
    expect(state.on).toBe(true);
    expect(state.presenting).toBe(true);
    expect(state.seated).toBe(1);
    expect(await page.evaluate(() => document.body.dataset.page)).toBe("seated");
    // The seat is the one the logic gives for that head, and the head read back in room space is at the seat's eyes.
    const seat = seatFromHead(head, config);
    near(state.seat!.p, seat.p, 5);
    near(state.seat!.q, seat.q, 5);
    near(state.head!.p, seatEyes(config), 5);
    expect(state.head!.p[1] - config.seat.tableHeightM).toBeCloseTo(config.seat.eyeAboveTableM, 5);

    // The made-up player's scripted hands, through the emulated device: one frame of the session for each tick.
    const played = await page.evaluate((n) => (window as unknown as EmulatedPage).vrPokerEmulator.play(n), 40);
    expect(played.frames).toBe(40);
    expect(played.to - played.from).toBe(40);
    expect(played.kinds).toEqual({ tracked: 80 });
    expect(played.lostTicks).toBe(0);
    expect(played.maxHeadErrorM).toBeLessThan(1e-4);
    expect(played.maxWristErrorM).toBeLessThan(0.02);
    const after = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    expect(after.frames).toBeGreaterThanOrEqual(41);
    expect(after.hands).toEqual({ left: "tracked", right: "tracked" });
    const world = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.state());
    expect(world.tick).toBeGreaterThanOrEqual(startTick + 40);
    expect(world.hands.left.tracked && world.hands.right.tracked).toBe(true);

    // A frame of the session is drawn to both eyes: neither half of the picture is one flat colour.
    const png = await page.evaluate(async () => {
      const still = (window as unknown as EmulatedPage).vrPoker.headset.still();
      (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
      return await still;
    });
    if (keep) {
      mkdirSync("out/work", { recursive: true });
      writeFileSync("out/work/headset-emulator.png", Buffer.from(png.split(",")[1], "base64"));
    }
    const halves = await page.evaluate(async (address) => {
      const image = new Image();
      image.src = address;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const c = canvas.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(image, 0, 0);
      const colours = (x0: number, x1: number) => {
        const seen = new Set<number>();
        const data = c.getImageData(x0, 0, x1 - x0, image.height).data;
        for (let i = 0; i < data.length; i += 4 * 97) seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
        return seen.size;
      };
      return { width: image.width, left: colours(0, image.width / 2), right: colours(image.width / 2, image.width) };
    }, png);
    expect(halves.left).toBeGreaterThan(20);
    expect(halves.right).toBeGreaterThan(20);

    if (wholeMove) {
      // One move of a hand by the emulated hands: the ante is paid, read by the move reader off the stacks.
      const move = await page.evaluate(() => {
        const out = { happenings: [] as string[], read: [] as string[], frames: 0, lostTicks: 0, stopped: "" };
        for (let i = 0; i < 12 && !out.stopped; i++) {
          const r = (window as unknown as EmulatedPage).vrPokerEmulator.play(300, ["ante_paid"]);
          out.happenings.push(...r.happenings);
          out.read.push(...r.read);
          out.frames += r.frames;
          out.lostTicks += r.lostTicks;
          out.stopped = r.stopped;
        }
        return out;
      });
      expect(move.stopped).toBe("ante_paid");
      expect(move.read.some((r) => r.includes("push_stacks"))).toBe(true);
      expect(move.lostTicks).toBe(0);
      console.log(`the emulator, not a headset: ante paid by emulated tracked hands: ${JSON.stringify(move)}`);
    }

    // The session is ended from outside the page's code, as the headset's own button does (here the emulator
    // ends it; no headset is pressed): the player stands up, the ticks stop, the page's canvas is its own size
    // again, and the page is told (Page.onSessionEnd): it shows "Sit down" again.
    const settle = async (what: "quit" | "end") =>
      page.evaluate(async (how) => {
        const p = how === "quit" ? w2().vrPokerEmulator.quit() : w2().vrPoker.headset.end();
        for (let i = 0; i < 50; i++) {
          w2().vrPokerEmulator.pump(1);
          await new Promise<void>((r) => queueMicrotask(r));
        }
        await p;
        w2().vrPokerEmulator.pump(3);
        const tick = w2().vrPoker.state().tick;
        w2().vrPokerEmulator.pump(5);
        const view = document.getElementById("view") as HTMLCanvasElement;
        const sit = document.getElementById("sit") as HTMLButtonElement;
        const box = sit.getBoundingClientRect();
        return {
          state: w2().vrPoker.headset.state(),
          seated: w2().vrPoker.seated(),
          size: [view.width, view.height],
          stopped: w2().vrPoker.state().tick === tick,
          format: w2().vrPoker.info().format,
          page: document.body.dataset.page,
          sit: { shown: box.width > 0 && box.height > 0 && getComputedStyle(sit).visibility !== "hidden", disabled: sit.disabled, focused: document.activeElement === sit },
        };
        function w2() {
          return window as unknown as EmulatedPage;
        }
      }, what);
    const ended = await settle("quit");
    expect(ended.state.on).toBe(false);
    expect(ended.state.presenting).toBe(false);
    expect(ended.seated).toBe(false);
    expect(ended.stopped).toBe(true);
    expect(ended.size).toEqual([ended.format.width, ended.format.height]);
    expect(ended.page).toBe("first");
    expect(ended.sit).toEqual({ shown: true, disabled: false, focused: true });

    // "Sit down" again: a second session starts, the room is placed again, the night goes on from its tick.
    const tickBetween = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.state().tick);
    await page.click("#sit");
    let again = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    for (let i = 0; i < 400 && !(again.seat && again.head && (await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.seated()))); i++) {
      again = await page.evaluate(async () => {
        await new Promise<void>((r) => queueMicrotask(r));
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return (window as unknown as EmulatedPage).vrPoker.headset.state();
      });
    }
    expect(again.presenting).toBe(true);
    expect(again.seated).toBe(1);
    expect(await page.evaluate(() => document.body.dataset.page)).toBe("seated");
    const more = await page.evaluate(() => (window as unknown as EmulatedPage).vrPokerEmulator.play(5));
    expect(more.from).toBeGreaterThanOrEqual(tickBetween);
    expect(more.lostTicks).toBe(0);
    // And ended by the page's own code this time: the same end.
    const second = await settle("end");
    expect(second.state.presenting).toBe(false);
    expect(second.seated).toBe(false);
    expect(second.stopped).toBe(true);
    expect(second.page).toBe("first");
    // The page said nothing on the way: no error and no warning.
    expect(consoleLines.filter((line) => /^(error|pageerror|warning)/.test(line))).toEqual([]);
  }, 600000);
});
void w;
