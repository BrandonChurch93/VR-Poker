// B8405, B8413, B8429: the same leaving as tests/page.restart.test.ts, in a session of the WebXR emulator (iwer, Meta
// Quest 3 profile) in the workspace's headless browser. The session stays on through the farewell, the night is kept
// once at its end, only then the session ends; "Sit down" after that is a fresh night in a new session. A session
// lost in the middle of the farewell is not the night's end: the same night goes on. Every frame and every tick is
// stepped by the test (vrPokerEmulator.play); the bars are ticks and counts, the waits are on the page's state.
// THE EMULATOR IS NOT A HEADSET: what a real Quest 3 does stays UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Page as BrowserPage } from "playwright-core";
import { STORAGE_KEY } from "../src/core/storage";
import { FAREWELL_CAP_TICKS, openVisitor, sessionOff, sitInSession } from "./page.session.helpers";

const SEED = 1987;
// Session loss is not pagehide. Compare the actual saved record, not just the
// number of calls to setItem, including when this test runs after another night.
const saved = (page: BrowserPage) => page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Plays on, one tick and one frame of the session at a time, to the first tick that `until` names (the leaving read
 * by the game, or the night's end) or to the cap. `early` counts the ticks of the farewell (the night left, not yet
 * over) on which the session was off, the player stood, the page was not the seated page, or the memory was written.
 */
const playTo = (page: BrowserPage, until: "nightOver" | "over", cap: number, extra = 0) =>
  page.evaluate(
    ([to, n, more]) => {
      const v = (window as any).vrPoker;
      const e = (window as any).vrPokerEmulator;
      const sets = () => (window as any).__sets as number;
      const out = { from: v.state().tick as number, to: -1, nightOverAt: -1, overAt: -1, ticks: 0, frames: 0, lostTicks: 0, early: 0, setsBefore: sets(), setsAfter: -1, onAtEnd: false, seatedAtEnd: false };
      let left = -1;
      for (let i = 0; i < (n as number) && left !== 0; i++) {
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
      out.to = v.state().tick;
      out.setsAfter = sets();
      return out;
    },
    [until, cap, extra] as const,
  );

describe("the night's end in a session of the WebXR emulator (Quest 3 profile; the emulator is not a headset)", () => {
  let page: BrowserPage;
  let consoleLines: string[] = [];
  let close: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    ({ page, consoleLines, close } = await openVisitor("the night's end in a session, setup", SEED, { p: [0, 1.5, 0], q: [0, 0, 0, 1] }));
  }, 300_000);
  afterAll(async () => { await close?.(); });

  it("left by the watch: the session stays on through the farewell, the night is kept once at its end, then the session ends; Sit down again is a fresh night in a new session", async () => {
    const first = await sitInSession(page, "night 1");
    expect(first).toMatchObject({ seed: SEED, nightNumber: 1, nights: 0, over: false, nightOver: false, sets: 0, stored: null });
    const warm = await page.evaluate(() => (window as any).vrPokerEmulator.play(40));
    expect(warm.frames).toBe(40);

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
