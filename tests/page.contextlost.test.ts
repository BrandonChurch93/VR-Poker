// A LOST WEBGL CONTEXT (the manager's call M45; ruling B154), at the real page at a desktop with mouse hands,
// in the workspace's headless browser (a desktop browser drawing in software, NOT a headset): the night holds
// while the context is lost and goes on at the restore; a loss that lasts the hold's whole time ends the
// sitting by the road a session's end takes (the page shows "Sit down" again); and "Sit down" after such an
// end goes on with the same night. The context is taken away with the browser's own WEBGL_lose_context.
// The timer's end is fired by the test itself (vrPoker.contextHold.fire()): nothing waits five seconds.
// What a real headset does when it takes the context away stays UNKNOWN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

interface Read {
  tick: number;
  seed: number;
  hand: number;
  stacks: Record<string, number>;
  pot: number;
  page: string | undefined;
  seated: boolean;
  /** Where the hand stands: its stage, the round being played and whose turn it is. */
  stage: string;
  round: string | null;
  turn: string | null;
  /** The page's own clock, in milliseconds. */
  now: number;
  hold: { lost: boolean; waiting: boolean; losses: number; restores: number; ends: number; afterMs: number };
}

describe("a lost WebGL context at the desktop page with mouse hands (M45)", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  let port = 0;
  const errors: string[] = [];
  const consoleErrors: string[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const read = (): Promise<Read> =>
    page.evaluate(() => {
      const v = (window as any).vrPoker;
      const w = v.state();
      const view = w.game.view;
      const stacks: Record<string, number> = {};
      for (const seat of Object.keys(view.seats)) stacks[seat] = view.seats[seat].stacks;
      return { tick: w.tick, seed: w.seed, hand: view.handNumber, stacks, pot: view.potStacks, page: document.body.dataset.page, seated: v.seated(), stage: view.stage, round: view.round, turn: view.turn, now: performance.now(), hold: v.contextHold.state() };
    });
  /** Lets the page draw that many frames of its own (the browser's frames; live play follows them). */
  const frames = (n: number) =>
    page.evaluate(async (k) => {
      for (let i = 0; i < k; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
    }, n);
  /** Takes the context away, or gives it back, and returns once the canvas has said so. */
  const context = (what: "lose" | "restore") =>
    page.evaluate(async (how) => {
      const canvas = document.getElementById("view") as HTMLCanvasElement;
      const gl = canvas.getContext("webgl2") as WebGL2RenderingContext;
      const ext = ((window as any).__lose ??= gl.getExtension("WEBGL_lose_context")) as WEBGL_lose_context;
      const said = new Promise<void>((r) => canvas.addEventListener(how === "lose" ? "webglcontextlost" : "webglcontextrestored", () => r(), { once: true }));
      if (how === "lose") ext.loseContext();
      else ext.restoreContext();
      await said;
      return gl.isContextLost();
    }, what);
  /** How many different colours the picture on the canvas has (a blank picture has one). */
  const colours = () =>
    page.evaluate(() => {
      const view = document.getElementById("view") as HTMLCanvasElement;
      const copy = document.createElement("canvas");
      copy.width = view.width;
      copy.height = view.height;
      const c = copy.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(view, 0, 0);
      const data = c.getImageData(0, 0, copy.width, copy.height).data;
      const seen = new Set<number>();
      for (let i = 0; i < data.length; i += 4 * 97) seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
      return seen.size;
    });

  beforeAll(async () => {
    port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
    page.setDefaultTimeout(90_000);
    page.on("pageerror", (e: Error) => errors.push(String(e)));
    page.on("console", (m: { type(): string; text(): string }) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    // The canvas is 640 x 360 in the 1280 x 720 window (the address's w and h; the lead's ruling B373, Dec 4, 2026):
    // this file judges no look, and in this browser a frame is drawn in software, so its cost follows the
    // canvas (MEASURED on the whole-game join 11940994: one frame 2.57 s at 1280 x 720, 1.01 s at 640 x 360).
    // The window stays 1280 x 720: under 820 px wide the page is the phone's page and nobody sits down.
    await page.goto(`http://127.0.0.1:${port}/?seed=2&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => (window as any).vrPoker?.ready);
    await page.evaluate(() => (window as any).vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
  }, 120_000);
  // B4183 (2b), a TEST change: the browser and the server are closed inside the last case's own body and its own
  // limit when the file is read whole; this hook then has nothing left to close. No limit is changed. Why: in a
  // read of the whole page group (Dec 8, 2026, the page builder's machine, software drawing) the three cases
  // passed and the file failed on this hook ("Hook timed out in 10000ms"); read alone the hook had passed. A
  // read that leaves the last case out still closes here, under the hook's own 10 s.
  let closed = false;
  const closeAll = async () => {
    if (closed) return;
    closed = true;
    await browser?.close();
    await server?.close();
  };
  afterAll(async () => {
    await closeAll();
  });

  it("holds the night while the context is lost, and goes on at the restore", async () => {
    await frames(20);
    const a = await read();
    await frames(20);
    const b = await read();
    // Live play at the desktop: the night follows the page's own frames.
    expect(b.tick).toBeGreaterThan(a.tick);
    expect(b.page).toBe("seated");
    const coloursBefore = await colours();

    expect(await context("lose")).toBe(true);
    const c = await read();
    expect(c.hold).toEqual({ lost: true, waiting: true, losses: 1, restores: 0, ends: 0, afterMs: 5000 });
    await frames(30);
    const d = await read();
    // The hold: thirty frames of the page, and not one tick.
    expect(d.tick).toBe(c.tick);
    expect(d.page).toBe("seated");
    expect(d.seated).toBe(true);
    // A press and a move of the mouse are dropped while it is lost: nothing is done unseen.
    const dropped = await page.evaluate(() => {
      const v = (window as any).vrPoker;
      const n = v.press("watch.help");
      return { same: v.press("watch.help") === n, mouse: v.mouse({ type: "move", x: 0, y: 0 }) };
    });
    expect(dropped).toEqual({ same: true, mouse: false });

    // One task between the loss and the restore, as the browser asks.
    await page.evaluate(() => new Promise<void>((r) => setTimeout(r, 0)));
    expect(await context("restore")).toBe(false);
    const e = await read();
    expect(e.hold).toEqual({ lost: false, waiting: false, losses: 1, restores: 1, ends: 0, afterMs: 5000 });
    await frames(30);
    const f = await read();
    expect(f.tick).toBeGreaterThan(e.tick);
    // The time the context was away is not caught up: the night goes on by the page's own clock from the
    // restore (60 ticks a second), never with the time it was away on top. (This browser draws in software,
    // so a frame is longer than a sixtieth of a second: the count is by the clock, not by the frames.)
    const byTheClock = Math.ceil(((f.now - e.now) * 60) / 1000);
    expect(f.tick - e.tick).toBeLessThanOrEqual(byTheClock + 2);
    // And no faster than live play was before the loss (the same count of ticks a frame, two frames of slack).
    const aFrameBefore = (b.tick - a.tick) / 20;
    expect(f.tick - e.tick).toBeLessThanOrEqual(Math.ceil(aFrameBefore * 30) + Math.ceil(aFrameBefore * 2));
    const away = Math.floor(((e.now - c.now) * 60) / 1000);
    expect(away).toBeGreaterThan(2);
    expect(f.page).toBe("seated");
    expect([f.seed, f.hand]).toEqual([c.seed, c.hand]);
    const coloursAfter = await colours();
    expect(coloursAfter).toBeGreaterThan(20);
    expect(errors).toEqual([]);
    console.log(
      `A lost context at the desktop page, MEASURED (headless Chromium in software, seed 2; not a headset): lost at tick ${c.tick}; 30 frames later tick ${d.tick}; restored; 30 frames later tick ${f.tick} (${f.tick - e.tick} ticks in ${Math.round(f.now - e.now)} ms of the page's clock, ${byTheClock} by the clock; it was away for ${Math.round(e.now - c.now)} ms, ${away} ticks' worth, none of them made up; before the loss ${b.tick - a.tick} ticks in 20 frames). In this browser a frame is longer than the ticks the page gives a frame, so this run does NOT show by itself that the time away is dropped: that is held by the loop's code (it forgets its last frame's time while the context is lost) and is UNKNOWN on a fast machine and on a headset. ` +
        `Colours counted in the picture: ${coloursBefore} before the loss, ${coloursAfter} after the restore. Page errors: ${errors.length}. Errors on the console: ${consoleErrors.length}${consoleErrors.length ? ` (the first: ${consoleErrors[0].slice(0, 160)})` : ""}.`,
    );
  }, 240_000);

  it("a loss that lasts the whole time ends the sitting as a session's end does; 'Sit down' then goes on with the same night", async () => {
    await frames(10);
    expect(await context("lose")).toBe(true);
    const before = await read();
    expect(before.hold.waiting).toBe(true);
    // The timer's time is up (fired by the test; on the page it is the window's own timer of 5000 ms).
    expect(await page.evaluate(() => (window as any).vrPoker.contextHold.fire())).toBe(true);
    await frames(10);
    const ended = await read();
    expect(ended.hold.ends).toBe(before.hold.ends + 1);
    expect(ended.hold.lost).toBe(true);
    expect(ended.seated).toBe(false);
    expect(ended.page).toBe("first");
    expect(ended.tick).toBe(before.tick);
    const sit = await page.evaluate(() => {
      const b = document.getElementById("sit") as HTMLButtonElement;
      const box = b.getBoundingClientRect();
      return { shown: box.width > 0 && box.height > 0 && getComputedStyle(b).visibility !== "hidden", disabled: b.disabled };
    });
    expect(sit).toEqual({ shown: true, disabled: false });

    // "Sit down" on a context still lost: the player sits, the night still holds, and the count starts again.
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
    await frames(10);
    const satLost = await read();
    expect(satLost.hold.waiting).toBe(true);
    expect(satLost.tick).toBe(before.tick);
    expect(await page.evaluate(() => (window as any).vrPoker.contextHold.fire())).toBe(true);
    await frames(10);
    const endedAgain = await read();
    expect(endedAgain.page).toBe("first");
    expect(endedAgain.seated).toBe(false);
    expect(endedAgain.hold.ends).toBe(before.hold.ends + 2);

    // The context comes back while the player stands: the night does not go on by itself.
    await page.evaluate(() => new Promise<void>((r) => setTimeout(r, 0)));
    expect(await context("restore")).toBe(false);
    await frames(20);
    const stood = await read();
    expect(stood.tick).toBe(before.tick);
    expect(stood.page).toBe("first");

    // "Sit down": the same night goes on. The three reads: seed, hand number, stacks, before and after.
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
    const sat = await read();
    expect(sat.page).toBe("seated");
    expect(sat.seed).toBe(before.seed);
    expect(sat.hand).toBe(before.hand);
    await frames(30);
    const on = await read();
    expect(on.tick).toBeGreaterThan(before.tick);
    expect(on.seed).toBe(before.seed);
    expect(on.hand).toBeGreaterThanOrEqual(before.hand);
    // Nothing was given back or taken at the end: the stacks on the table and in the pot together are what they were.
    const sum = (r: Read) => Object.values(r.stacks).reduce((a, b) => a + b, 0) + r.pot;
    expect(sat.stacks).toEqual(before.stacks);
    expect(sat.pot).toBe(before.pot);
    expect(sum(on)).toBe(sum(before));
    expect(errors).toEqual([]);
    console.log(
      `"Sit down" after an end by a lost context, MEASURED at the desktop page (headless Chromium in software; not a headset): the night GOES ON. ` +
        `Before the end: seed ${before.seed}, hand ${before.hand}, tick ${before.tick}, stacks ${JSON.stringify(before.stacks)}, pot ${before.pot}. ` +
        `After "Sit down": seed ${sat.seed}, hand ${sat.hand}, tick ${sat.tick}, stacks ${JSON.stringify(sat.stacks)}, pot ${sat.pot}; 30 frames later tick ${on.tick}, hand ${on.hand}, stacks ${JSON.stringify(on.stacks)}, pot ${on.pot}. ` +
        `Ends by the hold: ${on.hold.ends}. Page errors: ${errors.length}. Errors on the console: ${consoleErrors.length}.`,
    );
  }, 240_000);

  it("keyup and blur during the hold cancel partial wrist actions without playing an unseen move", async () => {
    // Let the player wait at his first decision. After step(), only this test advances ticks.
    const start = await page.evaluate(() => {
      const v = (window as any).vrPoker;
      let w = v.step(1);
      for (let i = 0; i < 7200 && w.game.pending?.actor !== "You"; i++) w = v.step(1);
      return { actor: w.game.pending?.actor, money: w.game.view.totalDollars, saved: localStorage.getItem("vr-poker.memory") };
    });
    expect(start.actor).toBe("You");
    const step = (ticks: number) => page.evaluate(n => {
      const v = (window as any).vrPoker;
      const presses: string[] = [];
      let purchases = 0;
      let w = v.state();
      for (let i = 0; i < n; i++) {
        w = v.step(1);
        presses.push(...w.hands.presses);
        purchases += w.shop.spends.length + w.shop.orders.length + w.shop.bought.length;
      }
      return { presses, purchases, help: w.ui.helpOpen, hold: w.ui.hold?.item ?? null, over: w.game.view.nightOver,
        money: w.game.view.totalDollars, saved: localStorage.getItem("vr-poker.memory"), head: w.hands.head.p, grip: w.hands.right.holds };
    }, ticks);
    const unchanged = { presses: [], purchases: 0, over: false, money: start.money, saved: start.saved };
    await page.keyboard.press("w");
    await step(100);
    await page.keyboard.press("h");
    expect((await step(120)).help).toBe(true);
    for (const [key, item] of [["l", "leave"], ["r", "setSeat"]] as const) {
      await page.keyboard.down(key);
      const partial = await page.evaluate(() => {
        const v = (window as any).vrPoker;
        for (let i = 0; i < 150 && !v.state().ui.hold; i++) v.step(1);
        return v.step(10).ui.hold?.item;
      });
      expect(partial).toBe(item);
      expect(await context("lose")).toBe(true);
      const frozen = await read();
      if (key === "r") await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      await page.keyboard.up(key);
      expect(await page.evaluate(() => {
        const v = (window as any).vrPoker;
        return [{ type: "key", code: "KeyL", down: true }, { type: "down" }, { type: "up" }, { type: "move", x: 0, y: 0 }].map(e => v.mouse(e));
      })).toEqual([false, false, false, false]);
      expect(await read()).toMatchObject({ tick: frozen.tick, stacks: frozen.stacks, pot: frozen.pot });
      expect(await context("restore")).toBe(false);
      const after = await step(150);
      console.log("MEASURED interrupted " + item, frozen.tick, after);
      expect(after).toMatchObject({ ...unchanged, hold: null, help: true });
    }
    // A blur while leaning with a bottle in hand releases the lean, not the bottle.
    await page.keyboard.press("w");
    const home = await step(100);
    const point = () => page.evaluate(() => {
      const v = (window as any).vrPoker;
      const bottle = v.state().things.list.find((t: { id: string }) => t.id === "whiskey_bottle");
      const [x, y] = v.mouseAt(bottle.p);
      v.mouse({ type: "move", x, y });
    });
    await point();
    await step(30);
    await page.keyboard.down("e");
    await step(60);
    await point();
    await step(30);
    await page.evaluate(() => (window as any).vrPoker.mouse({ type: "down" }));
    const leaning = await step(100);
    expect(leaning.head).not.toEqual(home.head);
    expect(leaning.grip).toBe("whiskey_bottle");
    expect(await context("lose")).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await page.keyboard.up("e");
    expect(await page.evaluate(() => {
      const v = (window as any).vrPoker;
      const queued = v.press("shop.buy:peanuts");
      return { up: v.mouse({ type: "up" }), dropped: v.press("shop.buy:peanuts") === queued };
    })).toEqual({ up: false, dropped: true });
    expect(await context("restore")).toBe(false);
    expect(await step(120)).toMatchObject({ ...unchanged, head: home.head, grip: leaning.grip });
    expect(errors).toEqual([]);
  }, 120_000);

  // M45's point 5 for the case the tests above do not run: the loss falls in the middle of a hand, with
  // money in the pot. The page is opened again on the preset `hand.before-draw`: the made-up player plays the
  // night from tick 0, without drawing, to the tick the betting before the draw opens in the first hand; from
  // there the hands are the visitor's and the men play on by themselves. No test waits some thousands of live
  // ticks for that hand (kit/05, Tests: nothing waits on wall time).
  it("a loss in the middle of a hand, with money in the pot: the sitting ends, and 'Sit down' goes on with the same hand", async () => {
    try {
    await page.goto(`http://127.0.0.1:${port}/?seed=2&preset=hand.before-draw&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => (window as any).vrPoker?.ready);
    await page.evaluate(() => (window as any).vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
    // A hand above 0 and a pot above 0, before the loss.
    await page.waitForFunction(() => {
      const view = (window as any).vrPoker.state().game.view;
      return view.handNumber >= 1 && view.potStacks > 0;
    });
    await frames(10);
    const live = await read();
    await frames(10);
    expect((await read()).tick).toBeGreaterThan(live.tick);

    expect(await context("lose")).toBe(true);
    const before = await read();
    expect(before.hand).toBeGreaterThanOrEqual(1);
    expect(before.pot).toBeGreaterThan(0);
    expect(before.hold).toEqual({ lost: true, waiting: true, losses: 1, restores: 0, ends: 0, afterMs: 5000 });
    // The hold, in the middle of the hand: ten frames of the page and not one tick, nothing moved.
    await frames(10);
    const held = await read();
    expect(held.tick).toBe(before.tick);
    expect(held.stacks).toEqual(before.stacks);
    expect(held.pot).toBe(before.pot);

    // The timer's time is up (fired by the test): the sitting ends by the road a session's end takes.
    expect(await page.evaluate(() => (window as any).vrPoker.contextHold.fire())).toBe(true);
    await frames(10);
    const ended = await read();
    expect(ended.hold.ends).toBe(1);
    expect(ended.seated).toBe(false);
    expect(ended.page).toBe("first");
    expect(ended.tick).toBe(before.tick);
    expect([ended.seed, ended.hand, ended.stage, ended.round, ended.turn]).toEqual([before.seed, before.hand, before.stage, before.round, before.turn]);
    expect(ended.stacks).toEqual(before.stacks);
    expect(ended.pot).toBe(before.pot);

    // The context comes back while the player stands: the hand does not go on by itself.
    await page.evaluate(() => new Promise<void>((r) => setTimeout(r, 0)));
    expect(await context("restore")).toBe(false);
    await frames(20);
    const stood = await read();
    expect(stood.tick).toBe(before.tick);
    expect(stood.page).toBe("first");
    expect(stood.stacks).toEqual(before.stacks);
    expect(stood.pot).toBe(before.pot);

    // "Sit down": the same night and the same hand go on. The three reads (seed, hand number, stacks), with
    // the pot and the tick, before and after.
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
    const sat = await read();
    expect(sat.page).toBe("seated");
    expect(sat.seed).toBe(before.seed);
    expect(sat.hand).toBe(before.hand);
    // Nothing starts again: the tick is never under the tick of the loss.
    expect(sat.tick).toBeGreaterThanOrEqual(before.tick);
    await frames(30);
    const on = await read();
    expect(on.tick).toBeGreaterThan(before.tick);
    expect(on.seed).toBe(before.seed);
    expect(on.hand).toBe(before.hand);
    // Nothing was given back or taken at the end: what stands before the seats and in the pot together is what it was.
    const sum = (r: Read) => Object.values(r.stacks).reduce((a, b) => a + b, 0) + r.pot;
    expect(sum(sat)).toBe(sum(before));
    expect(sum(on)).toBe(sum(before));
    expect(on.pot).toBeGreaterThanOrEqual(before.pot);
    expect(errors).toEqual([]);
    const where = (r: Read) => `seed ${r.seed}, hand ${r.hand}, tick ${r.tick}, ${r.stage}${r.round ? ` (${r.round})` : ""}, turn ${r.turn ?? "nobody's"}, stacks ${JSON.stringify(r.stacks)}, pot ${r.pot}`;
    console.log(
      `"Sit down" after an end by a lost context IN THE MIDDLE OF A HAND, MEASURED at the desktop page (headless Chromium in software; not a headset): the night GOES ON, in the same hand. ` +
        `Before the end: ${where(before)}. Ended, standing: ${where(ended)}. ` +
        `After "Sit down": ${where(sat)}; 30 frames later: ${where(on)}. ` +
        `Stacks and pot together: ${sum(before)} before, ${sum(sat)} after "Sit down", ${sum(on)} 30 frames later. ` +
        `Ends by the hold: ${on.hold.ends}. Page errors: ${errors.length}. Errors on the console: ${consoleErrors.length}.`,
    );
    } finally {
      // The last case: the close is inside this body and this case's limit (B4183 (2b)); the lines above are
      // left at their own indent so that the change reads as these few lines.
      await closeAll();
    }
  }, 240_000);
});
