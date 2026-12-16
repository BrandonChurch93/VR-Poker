// No API watch commands. Two sets of joint poses go through the real input
// reader. Pump an XR frame on device changes, then sample every engine tick
// between frames. The every-frame farewell is covered by page.restart-session.
import { expect, it } from "vitest";
import type { Page } from "playwright-core";
import { clockNumbers, config } from "../src/core/config";
import { outOfRoom, seatEyes } from "../src/core/headset";
import type { Pose } from "../src/core/world";
import { pressPose, watchPose, type HandPose } from "../src/hands/poses";
import { handsTuning } from "../src/hands/tuning";
import type { WatchItem } from "../src/hands/watch";
import { FAREWELL_CAP_TICKS, openVisitor, sessionOff, sitInSession, type Visitor } from "./page.session.helpers";

const seed = 1987;
const hold = Math.round(clockNumbers().tickHz * handsTuning.watchHoldSeconds);
const headAt = (height: number): Pose => ({ p: [0, height, 0], q: [-0.08, 0, 0, Math.sqrt(1 - 0.08 ** 2)] });
const readXR = (page: Page) => page.evaluate(() => (window as unknown as Visitor).vrPoker.headset.state());

async function touch(page: Page, item: WatchItem, down: boolean, n: number, head?: Pose) {
  const seat = (await readXR(page)).seat;
  if (!seat) throw new Error("The emulated device has no seated room");
  const hand = (p: HandPose) => ({ wrist: outOfRoom(seat, p), curl: p.curl, pinch: p.pinch });
  const left = watchPose(config, seatEyes(config));
  const right = pressPose(config, left, item, down ? 0 : 0.075);
  const result = await page.evaluate(({ left, right, head, n, hold }) => {
    const visitor = window as unknown as Visitor;
    const { vrPokerEmulator: e, vrPoker: v } = visitor;
    if (head) e.setHead(head);
    e.setHand("left", left);
    e.setHand("right", right);
    e.pump(1);
    const presses: [number, ...string[]][] = [];
    for (let i = 0; i < n; i++) {
      // The next real frame, not a second command, must do the pending recenter.
      if (i === hold + 1 && head) e.pump(1);
      const w = v.step(1);
      if (w.hands.presses.length) presses.push([i, ...w.hands.presses]);
    }
    const w = v.state(), h = v.headset.state();
    return {
      presses, seats: h.seated, hands: h.hands, up: w.hands.more.watch.up,
      contact: w.hands.more.watch.touching, help: w.ui.helpOpen, progress: w.ui.hold?.item ?? null,
      leaving: !!w.game.view?.nightOver, over: w.game.over, sets: visitor.__sets,
    };
  }, { left: hand(left), right: hand(right), head, n, hold });
  expect(result.hands).toEqual({ left: "tracked", right: "tracked" });
  expect(result.sets).toBe(0);
  expect(result.over).toBe(false);
  expect(result.contact).toBe(down && !result.leaving ? item : null);
  return result;
}

it("wrist touch in a live XR session: cancel, recenter once, leave, save once and return with the same history (emulator only)", async () => {
  const { page, consoleLines, close } = await openVisitor("wrist by touch", seed, headAt(1.5));
  try {
    expect(await sitInSession(page, "first seat")).toMatchObject({ seed, nights: 0, sets: 0, stored: null });
    const start = await page.evaluate(() => {
      const { vrPoker: v, vrPokerEmulator: e } = window as unknown as Visitor;
      const w = v.step(1940);
      e.pump(1);
      return { tick: w.tick, total: w.game.view?.totalDollars };
    });
    const placed = await readXR(page);
    expect(placed.seated).toBe(1);
    expect(placed.field?.fovYDegrees).toBeCloseTo(90, 3);
    expect(placed.field!.fovXDegrees).toBeGreaterThan(45);
    expect(placed.field!.fovXDegrees).toBeLessThan(90);
    expect(placed.field!.minDepthM).toBeGreaterThan(0);
    expect(start.total).toBe(800);

    expect(await touch(page, "watch", false, 3)).toMatchObject({ up: true, presses: [] });
    expect(await touch(page, "watch", true, 4)).toMatchObject({ help: true, presses: [[0, "watch.help"]] });
    expect(await touch(page, "watch", false, 22)).toMatchObject({ help: true, presses: [] });
    expect(await touch(page, "seat", true, hold - 1)).toMatchObject({ progress: "setSeat", presses: [] });
    expect(await touch(page, "seat", false, 5)).toMatchObject({ progress: null, seats: 1, presses: [] });
    expect(await touch(page, "seat", true, hold + 5, headAt(1.535))).toMatchObject({ seats: 2, presses: [[hold, "watch.seat"]] });
    expect(await touch(page, "seat", false, 4)).toMatchObject({ progress: null, seats: 2, presses: [] });
    const moved = await readXR(page);
    expect(moved.seat!.p[1] - placed.seat!.p[1]).toBeCloseTo(0.035, 4);
    expect(await touch(page, "leave", true, hold - 12)).toMatchObject({ progress: "leave", presses: [], leaving: false });
    expect(await touch(page, "leave", false, 5)).toMatchObject({ progress: null, presses: [], leaving: false, help: true });
    expect(await touch(page, "leave", true, hold + 2)).toMatchObject({
      progress: null, presses: [[hold, "watch.leave"]], leaving: true, help: false,
    });

    const farewell = await page.evaluate(cap => {
      const visitor = window as unknown as Visitor, v = visitor.vrPoker;
      const first = v.state().tick;
      let early = 0;
      for (let i = 0; i < cap; i++) {
        const w = v.state();
        if (w.game.over) return {
          ticks: w.tick - first, early, sets: visitor.__sets, seated: v.seated(), presenting: v.headset.state().presenting,
        };
        if (!w.game.view?.nightOver || !v.seated() || !v.headset.state().presenting ||
            document.body.dataset.page !== "seated" || visitor.__sets !== 0) early++;
        if (i === 0 || i === 320) visitor.vrPokerEmulator.pump(1);
        v.step(1);
      }
      throw new Error("The farewell never ended");
    }, FAREWELL_CAP_TICKS);
    expect(farewell.ticks).toBeGreaterThan(0);
    expect(farewell).toMatchObject({ early: 0, sets: 1, seated: true, presenting: true });
    expect(await sessionOff(page, "after leaving by touch")).toMatchObject({
      stopped: true, sets: 1, stored: 1, over: true, sit: { shown: true, disabled: false },
    });
    expect((await readXR(page)).field).toBeNull();
    const again = await sitInSession(page, "second seat");
    expect(again).toMatchObject({ seed, nights: 1, stored: 1, sets: 1, over: false, nightOver: false });
    expect(again.tick).toBeLessThan(start.tick);
    const fresh = await page.evaluate(() => {
      const visitor = window as unknown as Visitor;
      visitor.vrPokerEmulator.pump(1);
      const w = visitor.vrPoker.step(2);
      return { total: w.game.view?.totalDollars, progress: w.ui.hold, help: w.ui.helpOpen,
        seats: visitor.vrPoker.headset.state().seated, sets: visitor.__sets, presses: w.hands.presses };
    });
    expect(fresh).toEqual({ total: start.total, progress: null, help: false, seats: 1, sets: 1, presses: [] });
    expect(consoleLines.filter(l => /^(error|pageerror|warning)/.test(l))).toEqual([]);
    console.log("MEASURED emulator (not a headset):", { farewell, again, fresh });
  } finally {
    await close();
  }
}, 900_000);
