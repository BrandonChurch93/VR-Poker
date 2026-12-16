// B8405, B8413, B8429: the same leaving as tests/page.restart.test.ts, in a session of the WebXR emulator (iwer, Meta
// Quest 3 profile) in the workspace's headless browser. The session stays on through the farewell, the night is kept
// once at its end, only then the session ends; "Sit down" after that is a fresh night in a new session. A session
// lost in the middle of the farewell is not the night's end: the same night goes on. Every frame and every tick is
// stepped by the test (vrPokerEmulator.play); the bars are ticks and counts, the waits are on the page's state.
// THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page as BrowserPage } from "playwright-core";
import { STORAGE_KEY } from "../src/core/storage";
import { FAREWELL_CAP_TICKS, openVisitor, sessionOff, sitInSession, type Visitor } from "./page.session.helpers";

const SEED = 1987;
// Session loss is not pagehide. Compare the actual saved record, not just the
// number of calls to setItem, including when this test runs after another night.
const saved = (page: BrowserPage) => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);

// The emulator advances only when pumped. This lets the device end a session
// before its first frame, separately from ending it before the page can use it.
describe("losing the emulated session before its first frame", () => {
  const open = () => openVisitor("before the first session frame", SEED, { p: [0, 1.5, 0], q: [0, 0, 0, 1] });
  const sit = async (page: BrowserPage) => {
    await page.click("#sit");
    await page.waitForFunction(() => document.body.dataset.page === "seated" && (window as unknown as Visitor).vrPoker.seated(), null, { polling: 50 });
  };

  it("a session lost after entry but before placement returns to the same night at tick zero", async () => {
    const { page, close } = await open();
    try {
      await sit(page);
      const before = await page.evaluate(() => {
        const v = (window as unknown as Visitor).vrPoker;
        const h = v.headset.state();
        return { tick: v.state().tick, on: h.on, presenting: h.presenting, frames: h.frames, seat: h.seat };
      });
      expect(before).toEqual({ tick: 0, on: true, presenting: true, frames: 0, seat: null });
      await page.evaluate(() => (window as unknown as Visitor).vrPokerEmulator.quit());
      expect(await sessionOff(page, "before placement")).toMatchObject({
        page: "first", stopped: true, tick: 0, over: false, sets: 0, stored: null, sit: { shown: true, disabled: false },
      });
      expect(await sitInSession(page, "after interrupted entry")).toMatchObject({
        seed: SEED, tick: 0, nightNumber: 1, nightOver: false, sets: 0, stored: null, presenting: true,
      });
    } finally { await close(); }
  }, 300_000);

  it("a session ended before handoff still gives a playable table and working mouse hands on the page", async () => {
    const { page, close } = await open();
    try {
      await page.evaluate(() => {
        const xr = navigator.xr!;
        const ask = xr.requestSession.bind(xr);
        xr.requestSession = async (...args) => {
          xr.requestSession = ask;
          const session = await ask(...args);
          session.addEventListener("end", () => { document.body.dataset.testSessionEnded = "yes"; }, { once: true });
          await session.end();
          return session;
        };
      });
      await sit(page);
      expect(await page.getAttribute("body", "data-test-session-ended")).toBe("yes");
      const advance = (ticks: number) => page.evaluate(n => {
        const { vrPoker: v, __sets } = window as unknown as Visitor;
        const w = v.step(n);
        const h = v.headset.state();
        return { on: h.on, presenting: h.presenting, money: w.game.view?.totalDollars, night: w.game.view?.nightNumber,
          watch: w.ui.watchUp, help: w.ui.helpOpen, over: w.game.over, writes: __sets };
      }, ticks);
      expect(await advance(1)).toMatchObject({ on: false, presenting: false, money: 800, night: 1, help: false, over: false, writes: 0 });
      await page.keyboard.press("w");
      expect((await advance(100)).watch).toBe(true);
      await page.keyboard.press("h");
      expect(await advance(120)).toMatchObject({ help: true, money: 800, night: 1, over: false, writes: 0 });
      expect(await saved(page)).toBeNull();
    } finally { await close(); }
  }, 300_000);
});

/**
 * The drawing of the frames pumped so far is waited for: a WebGL2 fence on the page's own context, looked at
 * between the page's tasks every few milliseconds until it is signaled. The emulator's pump hands a frame on as
 * fast as the test calls it, and the software renderer behind it is slower: without a wait the frames of a whole
 * farewell stand in the browser's graphics process all at once. No tick and no frame is left out, and nothing is
 * read from the picture. A fence that is not signaled inside FENCE_LIMIT_MS fails the test in words.
 */
const FENCE_LIMIT_MS = 120_000;
const fence = async (page: BrowserPage, label: string) => {
  const r = await page.evaluate(async (limit) => {
    const gl = (document.querySelector("canvas") as HTMLCanvasElement | null)?.getContext("webgl2") as WebGL2RenderingContext | null;
    if (!gl || gl.isContextLost()) return { signaled: false, ms: 0, why: "no WebGL2 context to wait on" };
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return { signaled: false, ms: 0, why: "fenceSync gave no fence" };
    gl.flush();
    const t0 = performance.now();
    // A fence is never seen signaled in the task that made it: every look is in a task of its own.
    for (;;) {
      await new Promise<void>((done) => setTimeout(done, 4));
      const signaled = gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED;
      const ms = performance.now() - t0;
      if (signaled || ms > limit) {
        gl.deleteSync(sync);
        return { signaled, ms, why: signaled ? "" : `not signaled in ${Math.round(ms)} ms` };
      }
    }
  }, FENCE_LIMIT_MS);
  if (!r.signaled) throw new Error(`${label}: the drawing of the pumped frames was not waited out: ${r.why}`);
  return r.ms;
};

/** The ticks played in one call of the page before the drawing is waited for: the most frames playTo has in flight. */
const CHUNK_TICKS = 25;
/**
 * The window of the two whole farewells below, and of nothing else: 832 x 156, so each eye is drawn 416 x 156
 * (64,896 pixels an eye; at the helpers' 1280 x 720 an eye is 640 x 720). MEASURED in this workspace, Dec 16 2026,
 * software renderer, 30 session frames each: 3.2 s a frame at 1280 x 720, 0.71 s at 832 x 156. About 870 frames
 * stand in the first case. AT THE FULL SIZE THESE TWO CASES ARE NOT RUN: 870 frames at 3.2 s is about 2,800 s, a
 * sum and not a run, against the case's 900 s. The width stays above the page's phone width (820): a narrower
 * window has no "Sit down". The cases before the first frame above keep the helpers' full size.
 * THIS IS A TEST OF THE LOGIC: the bars are ticks and counts. It says nothing of the picture at any size, and
 * nothing of how fast a real headset draws.
 */
const FAREWELL_WINDOW = { width: 832, height: 156 };

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Plays on, one tick and one frame of the session at a time, to the first tick that `until` names (the leaving read
 * by the game, or the night's end) or to the cap. `early` counts the ticks of the farewell (the night left, not yet
 * over) on which the session was off, the player stood, the page was not the seated page, or the memory was written.
 * The ticks are played CHUNK_TICKS to a call, every tick and every frame of them, with the same counts carried
 * from call to call; between two calls the drawing is waited for (`fence`). `fences` and `fenceMs` say how often
 * and how long, `wallMs` how long the whole road took: measures, not bars.
 */
interface Road { from: number; to: number; nightOverAt: number; overAt: number; ticks: number; frames: number; lostTicks: number; early: number; setsBefore: number; setsAfter: number; onAtEnd: boolean; seatedAtEnd: boolean }
const playTo = async (page: BrowserPage, until: "nightOver" | "over", cap: number, extra = 0) => {
  const t0 = Date.now();
  let out: Road | null = null;
  let left = -1;
  let asked = 0;
  let fences = 0;
  let fenceMs = 0;
  let maxFenceMs = 0;
  const wait = async () => {
    const ms = await fence(page, `playTo ${until}, ${asked} ticks asked`);
    fences++;
    fenceMs += ms;
    maxFenceMs = Math.max(maxFenceMs, ms);
  };
  while (asked < cap && left !== 0) {
    const n = Math.min(CHUNK_TICKS, cap - asked);
    const r: { out: Road; left: number } = await page.evaluate(
      ([to, count, more, carried, leftIn]) => {
        const v = (window as any).vrPoker;
        const e = (window as any).vrPokerEmulator;
        const sets = () => (window as any).__sets as number;
        const out: Road = carried ?? { from: v.state().tick as number, to: -1, nightOverAt: -1, overAt: -1, ticks: 0, frames: 0, lostTicks: 0, early: 0, setsBefore: sets(), setsAfter: -1, onAtEnd: false, seatedAtEnd: false };
        let left = leftIn as number;
        for (let i = 0; i < (count as number) && left !== 0; i++) {
          const r = e.play(1);
          out.ticks += r.to - r.from;
          out.frames += r.frames;
          out.lostTicks += r.lostTicks;
          const w = v.state();
          const h = v.headset.state();
          if (out.nightOverAt < 0 && w.game.view?.nightOver) out.nightOverAt = w.tick;
          if (out.overAt < 0 && w.game.over) out.overAt = w.tick;
          if (w.game.view?.nightOver && !w.game.over && (!h.presenting || !v.seated() || document.body.dataset.page !== "seated" || sets() !== out.setsBefore)) out.early++;
          if (left > 0) left--;
          else if (to === "over" ? w.game.over : !!w.game.view?.nightOver) left = more as number;
          // Read in the same call as the last step: the session's next frame has not come yet.
          out.onAtEnd = h.presenting;
          out.seatedAtEnd = v.seated();
        }
        // Read in the same call as the last step of every call: the last call's are the road's.
        out.to = v.state().tick;
        out.setsAfter = sets();
        return { out, left };
      },
      [until, n, extra, out, left] as const,
    );
    out = r.out;
    left = r.left;
    asked += n;
    await wait();
  }
  if (!out) throw new Error(`playTo ${until}: no tick was asked for (cap ${cap})`);
  return { ...out, chunkTicks: CHUNK_TICKS, fences, fenceMs: Math.round(fenceMs), maxFenceMs: Math.round(maxFenceMs), wallMs: Date.now() - t0 };
};

describe("the night's end in a session of the WebXR emulator (Quest 3 profile; the emulator is not a headset): the logic only, each eye drawn 416 x 156, the picture not judged", () => {
  let page: BrowserPage;
  let consoleLines: string[] = [];
  let close: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    ({ page, consoleLines, close } = await openVisitor("the night's end in a session, setup", SEED, { p: [0, 1.5, 0], q: [0, 0, 0, 1] }, FAREWELL_WINDOW));
  }, 300_000);
  afterAll(async () => { await close?.(); });

  it("left by the watch: the session stays on through the farewell, the night is kept once at its end, then the session ends; Sit down again is a fresh night in a new session", async () => {
    const first = await sitInSession(page, "night 1");
    expect(first).toMatchObject({ seed: SEED, nightNumber: 1, nights: 0, over: false, nightOver: false, sets: 0, stored: null });
    const drawn = await page.evaluate(() => {
      const c = document.querySelector("canvas") as HTMLCanvasElement;
      return { window: [innerWidth, innerHeight], canvas: [c.width, c.height] };
    });
    console.log(`MEASURED the emulator, not a headset: the farewells are drawn in a window of ${drawn.window.join(" x ")}, the canvas ${drawn.canvas.join(" x ")}, each eye half its width`);
    expect(drawn.window).toEqual([FAREWELL_WINDOW.width, FAREWELL_WINDOW.height]);
    const warm = await page.evaluate(() => (window as any).vrPokerEmulator.play(40));
    expect(warm.frames).toBe(40);
    await fence(page, "night 1, the 40 warm frames");

    // The watch's leave. To the night's end: a frame of the session on every tick, and nothing early.
    await page.evaluate(() => (window as any).vrPoker.press("watch.leave"));
    const farewell = await playTo(page, "over", FAREWELL_CAP_TICKS);
    console.log(`MEASURED the emulator, not a headset: the farewell in a session: ${JSON.stringify(farewell)}`);
    expect(farewell.nightOverAt).toBeGreaterThan(farewell.from);
    expect(farewell.overAt).toBeGreaterThan(farewell.nightOverAt);
    expect(farewell.frames).toBe(farewell.ticks);
    expect(farewell.early).toBe(0);
    // Kept at the step that ended the night, once, with the session still on: its next frame ends it.
    expect(farewell.setsAfter - farewell.setsBefore).toBe(1);
    expect(farewell.onAtEnd).toBe(true);
    expect(farewell.seatedAtEnd).toBe(true);

    const ended = await sessionOff(page, "after the farewell");
    expect(ended.stopped).toBe(true);
    expect(ended.sit).toEqual({ shown: true, disabled: false });
    expect(ended).toMatchObject({ over: true, sets: 1, stored: 1 });

    // Sit down again: a fresh night (the same seed, named in the address), its count one more, in a new session.
    const second = await sitInSession(page, "night 2");
    expect(second).toMatchObject({ seed: SEED, nightNumber: 2, nights: 1, over: false, nightOver: false, sets: 1, stored: 1 });
    expect(second.tick).toBeLessThan(farewell.from);
    const more = await page.evaluate(() => (window as any).vrPokerEmulator.play(20));
    await fence(page, "night 2, its 20 frames");
    expect(more.frames).toBe(20);
    expect(more.to - more.from).toBe(20);
    expect(more.from).toBeLessThan(farewell.from);

    // Ended by the page's own code in the middle of the night: nothing is kept, and the night is not over.
    const p = page.evaluate(() => (window as any).vrPoker.headset.end().then(() => true));
    const midway = await sessionOff(page, "night 2 ended midway");
    expect(await p).toBe(true);
    expect(midway).toMatchObject({ over: false, sets: 1, stored: 1, stopped: true });
    expect(consoleLines.filter((line) => /^(error|pageerror|warning)/.test(line))).toEqual([]);
  }, 900_000);

  it("the session lost in the middle of the farewell is not the night's end: Sit down goes on with the same night, which is kept once when its farewell is said", async () => {
    const linesBefore = consoleLines.length;
    const sat = await sitInSession(page, "the night in progress");
    expect(sat.over).toBe(false);
    await page.evaluate(() => (window as any).vrPokerEmulator.play(20));
    await fence(page, "the night in progress, its 20 frames");
    const before = await saved(page);
    expect(sat.nightNumber).toBe(sat.nights + 1);
    await page.evaluate(() => (window as any).vrPoker.press("watch.leave"));
    // To the leaving and 5 ticks into the farewell.
    const left = await playTo(page, "nightOver", 600, 5);
    expect(left.nightOverAt).toBeGreaterThan(left.from);
    expect(left.overAt).toBe(-1);
    expect(left.early).toBe(0);
    expect(left.setsAfter).toBe(sat.sets);

    // The device ends the session, as the headset's own button does (the emulator ends it; no headset is pressed).
    const quit = page.evaluate(() => (window as any).vrPokerEmulator.quit().then(() => true));
    const lost = await sessionOff(page, "the session lost in the farewell");
    expect(await quit).toBe(true);
    // The result is settled in talk.memory as soon as nightOver is true.
    // Only the end of the farewell should commit it to storage in this session.
    const settled = { seed: sat.seed, nightNumber: sat.nightNumber, nights: sat.nights + 1, over: false, nightOver: true, sets: sat.sets, stored: sat.stored };
    expect(lost).toMatchObject({ ...settled, tick: left.to, stopped: true });
    expect(await saved(page)).toBe(before);
    expect(lost.sit).toEqual({ shown: true, disabled: false });

    // Sit down: the same night, from its tick, still in its farewell.
    const back = await sitInSession(page, "back in the farewell");
    expect(back).toMatchObject({ ...settled, tick: lost.tick });
    expect(await saved(page)).toBe(before);
    const rest = await playTo(page, "over", FAREWELL_CAP_TICKS);
    console.log(`MEASURED the emulator, not a headset: the rest of a farewell after the session was lost: ${JSON.stringify(rest)}`);
    expect(rest.from).toBe(lost.tick);
    expect(rest.overAt).toBeGreaterThan(rest.from);
    expect(rest.frames).toBe(rest.ticks);
    expect(rest.early).toBe(0);
    expect(rest.setsAfter - rest.setsBefore).toBe(1);
    const ended = await sessionOff(page, "after the rest of the farewell");
    expect(ended).toMatchObject({ over: true, nightNumber: sat.nightNumber, sets: sat.sets + 1, nights: sat.nights + 1, stored: sat.nights + 1, stopped: true });
    expect(consoleLines.slice(linesBefore).filter((line) => /^(error|pageerror|warning)/.test(line))).toEqual([]);
  }, 900_000);
});
