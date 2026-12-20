// The page (kit/05-ARCHITECTURE.md, Tests, "The page"): a keyboard-only run, no WebGL, phone width,
// the failed starts, the frame-time readout and the probe's text end, in the workspace's own browser.
// Nothing here waits on wall time: the page's frame callback is a queue the test pumps with its own
// time stamps, and every check reads the page as it stands after a key or a call.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import { probeText, statsLine, summarise } from "../src/ui/page/meter";
import { checkLobbyStillCommit, LOBBY_STILL_FILE } from "../src/ui/page/still";
import { ui } from "../src/ui/tuning";

let server: ViteDevServer;
let base = "";
const open: Browser[] = [];

/** Stands in for src/main.ts: hands the page a Page whose calls the test can read. */
const fakeMain = (ready = "Promise.resolve()", answer = "{ seed: 1, nightNumber: 1 }", canHeadset = "false") => `
import { mountPage, showNoSound, showFailedStart, showGameFrame, noteFrame } from "/src/ui/index.ts";
const calls = [];
const world = { ui: { screen: "page" }, game: { over: false } };
window.fake = { calls, world, showNoSound, showFailedStart, showGameFrame, noteFrame };
mountPage({
  mode: "live",
  ready: ${ready},
  canHeadset: async () => ${canHeadset},
  sitDown: async (options) => { calls.push(["sitDown", options]); world.ui.screen = "seated"; world.game.over = false; return ${answer}; },
  standUp: () => { calls.push(["standUp"]); world.ui.screen = "page"; },
  onSessionEnd: (listener) => { window.fake.sessionEnd = listener; },
  world: () => world,
});`;
/** A start that throws before the Page is handed over, marked the way src/main.ts marks it. */
const brokenMain = `window.vrPoker = { failed: "broken" }; throw new Error("broken");`;

/** Runs before the page's own code: the frame callback becomes a queue, and every sound is counted. */
const before = () => {
  const queue: [number, FrameRequestCallback][] = [];
  let handle = 0;
  let stamp = 0;
  // The browser's own next drawn frame, kept for the one check that needs the browser to lay the page out again.
  (window as unknown as { realFrame(done: () => void): void }).realFrame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => {
    queue.push([++handle, callback]);
    return handle;
  };
  window.cancelAnimationFrame = (h) => {
    const i = queue.findIndex((entry) => entry[0] === h);
    if (i >= 0) queue.splice(i, 1);
  };
  const w = window as unknown as { pump(frames: number, stepMs: number): void; sounds: number };
  w.pump = (frames, stepMs) => {
    for (let n = 0; n < frames; n++) {
      stamp += stepMs;
      for (const [, callback] of queue.splice(0)) callback(stamp);
    }
  };
  w.sounds = 0;
  const count = () => void w.sounds++;
  for (const name of ["AudioContext", "webkitAudioContext", "Audio"]) {
    const Real = (window as unknown as Record<string, new (...a: unknown[]) => object>)[name];
    if (!Real) continue;
    (window as unknown as Record<string, unknown>)[name] = class extends Real {
      constructor(...a: unknown[]) {
        super(...a);
        count();
      }
    };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    count();
    return play.call(this);
  };
};
const noWebgl = () => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return /webgl/.test(kind) ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest);
  } as typeof real;
};

interface Opened {
  page: BrowserPage;
  consoleLines: string[];
}
const openPage = async (o: { query?: string; width?: number; height?: number; main?: string | null; init?: (() => void)[] } = {}): Promise<Opened> => {
  const { browser, page, consoleLines } = await launch({ width: o.width ?? config.formats.preview.width, height: o.height ?? config.formats.preview.height });
  open.push(browser);
  await page.addInitScript(before);
  for (const init of o.init ?? []) await page.addInitScript(init);
  const main = o.main === undefined ? fakeMain() : o.main;
  if (main !== null) await page.route("**/src/main.ts", (route: { fulfill(r: object): Promise<void> }) => route.fulfill({ contentType: "text/javascript", body: main }));
  await page.goto(`${base}/${o.query ?? ""}`, { waitUntil: "load" });
  return { page, consoleLines };
};

/** What the page shows now, read in one go. */
const read = (page: BrowserPage) =>
  page.evaluate(() => {
    const shown = (e: Element) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const box = (e: Element | null) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
    };
    const a = document.activeElement as HTMLElement | null;
    const focus = a ? getComputedStyle(a) : null;
    const controls = [...document.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")].filter(shown);
    const fake = (window as unknown as { fake?: { calls: unknown[] } }).fake;
    const pure: string[] = [];
    for (const e of [document.documentElement, ...document.querySelectorAll("body, body *")]) {
      if (e !== document.documentElement && !shown(e)) continue;
      // The picture's own container and its colour definitions paint nothing themselves.
      if (["svg", "defs", "radialGradient", "stop"].includes(e.tagName)) continue;
      const s = getComputedStyle(e);
      for (const name of ["color", "backgroundColor", "borderTopColor", "outlineColor", "fill", "stroke"] as const) {
        const v = s[name];
        if (/^rgb\((0, 0, 0|255, 255, 255)\)$/.test(v) && !(name.startsWith("border") && s.borderTopWidth === "0px") && !(name === "outlineColor" && s.outlineStyle === "none") && !((name === "fill" || name === "stroke") && !(e instanceof SVGElement)))
          pure.push(`${e.tagName.toLowerCase()}#${e.id} ${name} ${v}`);
      }
    }
    return {
      state: document.body.dataset.page ?? null,
      picture: document.body.dataset.picture ?? null,
      say: document.getElementById("say")?.textContent ?? null,
      sayShown: !!document.getElementById("say") && shown(document.getElementById("say")!),
      active: a?.id || a?.className || a?.tagName || null,
      activeInDialog: a?.closest("dialog")?.id ?? null,
      focusRing: focus ? { style: focus.outlineStyle, width: focus.outlineWidth, colour: focus.outlineColor } : null,
      controls: controls.map((c) => ({ id: c.id || c.className, name: (c.getAttribute("aria-label") ?? c.textContent ?? "").trim(), box: box(c) })),
      openDialogs: [...document.querySelectorAll("dialog[open]")].map((d) => d.id),
      stage: box(document.getElementById("stage")),
      sayBox: box(document.getElementById("say")),
      window: { width: window.innerWidth, height: window.innerHeight },
      still: {
        shown: !!document.getElementById("still") && shown(document.getElementById("still")!),
        imgSrc: document.querySelector("#still img")?.getAttribute("src") ?? null,
        svgCount: document.querySelectorAll("#still svg").length,
        name: document.getElementById("still")?.getAttribute("aria-label") ?? null,
      },
      standInNote: document.getElementById("stand-in-note") && shown(document.getElementById("stand-in-note")!) ? document.getElementById("stand-in-note")!.textContent : null,
      viewShown: !!document.getElementById("view") && shown(document.getElementById("view")!),
      noteShown: !!document.getElementById("note") && shown(document.getElementById("note")!),
      calls: fake ? JSON.parse(JSON.stringify(fake.calls)) : null,
      sounds: (window as unknown as { sounds: number }).sounds,
      pure,
      title: document.title,
      text: document.body.innerText,
    };
  });
const press = async (page: BrowserPage, ...keys: string[]) => {
  for (const key of keys) await page.keyboard.press(key);
};
const sentences = (text: string) => text.split(/(?<=\.)\s+/).filter((part) => part.trim().length > 0).length;

beforeAll(async () => {
  const port = await freePort();
  server = await createServer({ root: process.cwd(), logLevel: "silent", clearScreen: false, server: { host: "127.0.0.1", port, strictPort: true } });
  await server.listen();
  base = `http://127.0.0.1:${port}`;
}, 120000);
// B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
// (d3731cbf): the browsers still open and the server are closed inside the last case's own body and its own limit when the
// file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
// fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
// STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
// still closes here, under the hook's own limit.
// Each case owns its browser. In particular, don't leave a failed test's
// renderer or a simulated headset running during the next WebGL start.
const closeBrowsers = async () => {
  for (const browser of open.splice(0)) if (browser.isConnected()) await browser.close();
};
afterEach(closeBrowsers);
let closed = false;
const closeAll = async () => {
  if (closed) return;
  closed = true;
  await closeBrowsers();
  await server?.close();
};
afterAll(async () => {
  await closeAll();
});

describe("the page, by keyboard only", () => {
  it("shows the picture, one main button and two small ones under it, and nothing over the men", async () => {
    const { page, consoleLines } = await openPage();
    const p = await read(page);
    expect(consoleLines.filter((line) => /^(error|pageerror)/.test(line))).toEqual([]);
    expect(p.state).toBe("first");
    expect(p.title).toBe(copy.title);
    expect(p.still.shown).toBe(true);
    expect(p.still.name).toBe(copy.page.pictureName);
    // B2821 (1): Lobby shows the built game frame <img>, never the old stand-in SVG men.
    expect(p.picture).toBe("still");
    expect(p.still.imgSrc).toBe(LOBBY_STILL_FILE);
    expect(p.still.svgCount).toBe(0);
    expect(p.standInNote).toBeNull();
    expect(p.viewShown).toBe(false);
    expect(p.controls.map((c) => c.id)).toEqual(["sit", "how-open", "credits-open"]);
    expect(p.controls.map((c) => c.name)).toEqual([copy.page.sitDownName, copy.page.howToPlay, copy.page.credits]);
    expect(copy.page.sitDownName.startsWith(copy.page.sitDown)).toBe(true);
    // Nothing covers the men: every control sits under the picture, and the small ones under the main one.
    for (const c of p.controls) expect(c.box!.y0).toBeGreaterThanOrEqual(p.stage!.y1);
    expect(p.controls[1].box!.y0).toBeGreaterThanOrEqual(p.controls[0].box!.y1);
    expect(p.controls[2].box!.y0).toBeGreaterThanOrEqual(p.controls[0].box!.y1);
    expect(p.controls[0].box!.y1 - p.controls[0].box!.y0).toBeGreaterThan(p.controls[1].box!.y1 - p.controls[1].box!.y0);
    expect(p.stage!.y1 - p.stage!.y0).toBeGreaterThan(config.formats.preview.height * 0.7);
    expect(p.pure).toEqual([]);
    expect(p.sounds).toBe(0);
    await page.context().browser()!.close();
  }, 120000);

  it("reaches every control with Tab, shows focus on each, opens and closes How to play and Credits, and sits down", async () => {
    const { page } = await openPage();
    const ring = (p: Awaited<ReturnType<typeof read>>) => {
      expect(p.focusRing!.style).toBe("solid");
      expect(parseFloat(p.focusRing!.width)).toBeGreaterThanOrEqual(2);
    };
    await press(page, "Tab");
    let p = await read(page);
    expect(p.active).toBe("sit");
    ring(p);
    await press(page, "Tab");
    p = await read(page);
    expect(p.active).toBe("how-open");
    ring(p);

    // How to play: Enter opens it, focus goes inside, the mouse-hand keys are listed, Escape closes it.
    await press(page, "Enter");
    p = await read(page);
    expect(p.openDialogs).toEqual(["how-to"]);
    expect(p.activeInDialog).toBe("how-to");
    ring(p);
    expect(p.pure).toEqual([]);
    const poker = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("#poker-keys dt")].map(dt => [dt.textContent, dt.nextElementSibling?.textContent])));
    expect(Object.keys(poker)).toEqual(["A", "Space", "B", "X", "1 to 5, then D", "S", "Y"]);
    expect(poker.X).toMatch(/Fold during betting/);
    expect(poker["1 to 5, then D"]).toMatch(/unmark.*keeps all five/);
    expect(await page.locator("#how-to").textContent()).toContain("backquote");
    const keys = await page.evaluate(() => [...document.querySelectorAll("#mouse-keys dt")].map((dt) => [dt.textContent, dt.nextElementSibling?.textContent]));
    expect(keys).toEqual(copy.howTo.mouseKeys.map((row) => [...row]));
    const controls = Object.fromEntries(keys);
    expect(controls["Move the mouse"]).toMatch(/browser tabs.*keeps your grip.*Press and hold again/);
    expect(controls["Tab or Q"]).toMatch(/hold the fan.*release the button.*one at a time/);
    expect(controls["F"]).toMatch(/once to see your cards.*again to show/);
    const help = await page.locator("#how-to").textContent();
    expect(help).toContain("with both hands empty, press W to raise your watch.");
    expect(help).toContain("Press H or click the watch face to open Help. Press H or click again to close it.");
    expect(help).toContain("In a headset, touch the watch on your left wrist.");
    expect(controls.W).toMatch(/W, then H.*click the raised watch face/);
    expect(controls.H).toContain("W then H with both hands empty");
    expect(help).toMatch(/name of your hand.*hands from best to worst/);
    expect(help).toContain("To open, push 1 stack ($10) past the line before the draw or 2 stacks ($20) after the draw. You can push one stack at a time.");
    expect(help).toMatch(/match what you owe.*add one more bet before the call settles/);
    expect(help).toMatch(/trigger to pinch.*squeeze the grip to make a fist.*either button to hold the house card in your left or right hand/);
    expect(help).toMatch(/other hand open.*Tap a category.*item tile.*Buy with your index finger.*Lift your finger between taps/);
    expect(help).toMatch(/lighter, camera or hairspray.*hold the grip with the trigger up.*settles in your hand.*keep holding the grip and pull the trigger/);
    expect(help).toMatch(/tracked hands.*last three fingers.*pinch your thumb and index finger/);
    expect(help).toContain("If the browser refuses the session, play on the page with a mouse.");
    expect(controls["Roll the dice"]).toMatch(/open felt.*press T.*button first/);
    expect(controls["Open a beer"]).toMatch(/open case.*opener.*cap pops/);
    expect(controls["Light a cigar"]).toMatch(/cutter.*press T.*lighter.*press F/);
    expect(controls["Crack the roll of quarters"]).toMatch(/padded rail.*press T/);
    expect(controls["Drop a quarter or peanut into a glass"]).toMatch(/loose quarter.*peanut.*upright glass within reach.*release the mouse button.*No T/);
    expect(await page.evaluate(() => document.querySelector("#how-to")!.getAttribute("aria-labelledby") && document.getElementById(document.querySelector("#how-to")!.getAttribute("aria-labelledby")!)!.textContent)).toBe(copy.howTo.title);
    // Tab stays inside the open card.
    await press(page, "Tab", "Tab");
    expect((await read(page)).activeInDialog === "how-to" || (await read(page)).active === "BODY").toBe(true);
    await press(page, "Escape");
    p = await read(page);
    expect(p.openDialogs).toEqual([]);
    expect(p.active).toBe("how-open");

    // Credits: Space opens it, its Close button closes it with Enter.
    await press(page, "Tab");
    p = await read(page);
    expect(p.active).toBe("credits-open");
    ring(p);
    await press(page, "Space");
    p = await read(page);
    expect(p.openDialogs).toEqual(["credits-box"]);
    expect(p.active).toBe("close");
    for (const line of copy.credits.lines) expect(p.text).toContain(line);
    await press(page, "Enter");
    p = await read(page);
    expect(p.openDialogs).toEqual([]);
    expect(p.active).toBe("credits-open");

    // Silent until Sit down; then the press itself starts the night.
    expect(p.sounds).toBe(0);
    expect(p.calls).toEqual([]);
    await press(page, "Shift+Tab", "Shift+Tab");
    expect((await read(page)).active).toBe("sit");
    await press(page, "Enter");
    p = await read(page);
    expect(p.calls).toEqual([["sitDown", { headset: false }]]);
    expect(p.state).toBe("seated");
    expect(p.controls).toEqual([]);
    expect(p.viewShown).toBe(true);
    expect(p.still.shown).toBe(false);
    // The page itself made no sound: sound is the sound engine's, after the press.
    expect(p.sounds).toBe(0);

    // B8405: the player left the table (ui.screen "over") and the farewell is still being said (game.over false):
    // the page stays seated, so the ticks run on to the night's end.
    await page.evaluate(() => {
      (window as unknown as { fake: { world: { ui: { screen: string } } } }).fake.world.ui.screen = "over";
      (window as unknown as { pump(n: number, ms: number): void }).pump(3, 16);
    });
    p = await read(page);
    expect(p.calls).toEqual([["sitDown", { headset: false }]]);
    expect(p.state).toBe("seated");

    // The night ends (game.over): back to the page, the chair is offered again, focus on the main button.
    await page.evaluate(() => {
      (window as unknown as { fake: { world: { game: { over: boolean } } } }).fake.world.game.over = true;
      (window as unknown as { pump(n: number, ms: number): void }).pump(1, 16);
    });
    p = await read(page);
    expect(p.calls).toEqual([["sitDown", { headset: false }], ["standUp"]]);
    expect(p.state).toBe("first");
    expect(p.say).toBe(copy.page.over);
    expect(p.active).toBe("sit");

    // Seated again, and the engine says a headset session ended (Page.onSessionEnd; the page's own frames do
    // not run while a session draws): back to the page with no frame stepped, "Sit down" usable again.
    await page.click("#sit");
    await page.evaluate(() => (window as unknown as { pump(n: number, ms: number): void }).pump(1, 16));
    expect((await read(page)).state).toBe("seated");
    await page.evaluate(() => (window as unknown as { fake: { sessionEnd(): void } }).fake.sessionEnd());
    p = await read(page);
    expect(p.calls.slice(2)).toEqual([["sitDown", { headset: false }], ["standUp"]]);
    expect(p.state).toBe("first");
    expect(p.say).toBe("");
    expect(p.active).toBe("sit");
    expect(p.controls.map((c) => c.id)).toContain("sit");
    // Told again while not seated: nothing happens.
    await page.evaluate(() => (window as unknown as { fake: { sessionEnd(): void } }).fake.sessionEnd());
    expect((await read(page)).calls).toHaveLength(4);
    await page.context().browser()!.close();
  }, 120000);


  it.each([
    ["desktop", false, false, false],
    ["headset", true, false, true],
    ["headset without permission", true, true, false],
  ] as const)("an unanswered headset check never consumes the %s press or starts a second check", async (_where, inHeadset, denied, expected) => {
    const init: (() => void)[] = [];
    if (inHeadset) init.push(() => {
      Object.defineProperty(navigator, "userAgent", { value: "OculusBrowser Quest" });
    });
    if (denied) init.push(() => {
      Object.defineProperty(document, "featurePolicy", { value: { allowsFeature: () => false } });
    });
    const main = fakeMain(undefined, undefined, 'new Promise(resolve => { calls.push(["probe"]); window.fake.answer = resolve; })');
    const { page } = await openPage({ main, init });
    try {
      // Read synchronously on the click stack, not after a microtask or a frame.
      const calls = await page.evaluate(() => {
        const button = document.querySelector<HTMLButtonElement>("#sit")!;
        button.click();
        button.click();
        return (window as unknown as { fake: { calls: unknown[] } }).fake.calls.slice();
      });
      expect(calls).toEqual([["probe"], ["sitDown", { headset: expected }]]);
      expect((await read(page)).state).toBe("seated");
      // A late answer is for a future press. It cannot move this player to a different session.
      await page.evaluate(() => (window as unknown as { fake: { answer(can: boolean): void } }).fake.answer(true));
      expect((await read(page)).calls).toEqual(calls);
      await page.evaluate(() => (window as unknown as { fake: { sessionEnd(): void } }).fake.sessionEnd());
      await page.click("#sit");
      expect((await read(page)).calls).toEqual([...calls, ["standUp"], ["sitDown", { headset: !denied }]]);
    } finally {
      await page.context().browser()!.close();
    }
  }, 120000);

  it("a failed start stays failed if the press answers late", async () => {
    const main = fakeMain(undefined, "new Promise(resolve => { window.fake.finish = resolve; })");
    const { page } = await openPage({ main });
    try {
      await page.click("#sit");
      expect((await read(page)).state).toBe("sitting");
      await page.evaluate(() => {
        const fake = (window as unknown as { fake: { showFailedStart(): void; finish(value: object): void } }).fake;
        fake.showFailedStart();
        fake.finish({ seed: 1, nightNumber: 1 });
      });
      const p = await read(page);
      expect(p.state).toBe("failedStart");
      expect(p.calls).toEqual([["sitDown", { headset: false }], ["standUp"]]);
    } finally {
      await page.context().browser()!.close();
    }
  }, 120000);

  // B8022 (b), Dec 15, 2026: a headset session that was asked for and not given. src/main.ts answers sitDown
  // with sessionRefused, and the seated page then keeps its one sentence (copy.seated.noSession) where it can
  // be read: inside the window, under the picture, nothing to press beside it. With no such field in the
  // answer the seated page shows no sentence, as before.
  it("after a refused headset session the seated page shows the sentence that the game plays on the page; with no refusal it shows none", async () => {
    const refused = await openPage({ main: fakeMain(undefined, "{ seed: 1, nightNumber: 1, sessionRefused: true }") });
    await refused.page.click("#sit");
    let p = await read(refused.page);
    expect(p.calls).toEqual([["sitDown", { headset: false }]]);
    expect(p.state).toBe("seated");
    expect(p.say).toBe(copy.seated.noSession);
    expect(p.sayShown).toBe(true);
    expect(p.controls).toEqual([]);
    expect(p.viewShown).toBe(true);
    // Where it is: wholly inside the window, and not over the picture.
    expect(p.sayBox!.x0).toBeGreaterThanOrEqual(0);
    expect(p.sayBox!.x1).toBeLessThanOrEqual(p.window.width);
    expect(p.sayBox!.y1).toBeLessThanOrEqual(p.window.height);
    expect(p.sayBox!.y0).toBeGreaterThanOrEqual(p.stage!.y1);
    await refused.page.context().browser()!.close();

    const given = await openPage({ main: fakeMain(undefined, "{ seed: 1, nightNumber: 1, sessionRefused: false }") });
    await given.page.click("#sit");
    p = await read(given.page);
    expect(p.state).toBe("seated");
    expect(p.say).toBe("");
    expect(p.sayShown).toBe(false);
    expect(p.controls).toEqual([]);
  }, 120000);

  it("swaps the stand-in still for the game's frame when the game says it has drawn the first view", async () => {
    const { page } = await openPage();
    await page.evaluate(() => (window as unknown as { fake: { showGameFrame(): void } }).fake.showGameFrame());
    const p = await read(page);
    expect(p.picture).toBe("game");
    expect(p.viewShown).toBe(true);
    expect(p.still.shown).toBe(false);
    expect(p.standInNote).toBe(null);
    expect(p.still.svgCount).toBe(0);
    for (const c of p.controls) expect(c.box!.y0).toBeGreaterThanOrEqual(p.stage!.y1);
    await page.context().browser()!.close();
  }, 120000);
});

describe("the page where the game cannot be played", () => {
  // Unlike an unsupported browser, an interrupted start is recoverable.
  // Only the retry control may show. It must really reload the same visit,
  // not sit the user down or leave a second listener on the restored page.
  const recoverStart = async (page: BrowserPage) => {
    const before = await read(page);
    expect(before.state).toBe("failedStart");
    expect(before.still.shown).toBe(true);
    expect(before.sayShown).toBe(true);
    expect(before.say).toBe(copy.page.failedStart);
    expect(sentences(before.say!)).toBe(1);
    expect(before.controls.map(({ id, name }) => [id, name])).toEqual([["retry", copy.page.retry]]);
    expect(before.controls[0].box!.y0).toBeGreaterThanOrEqual(before.stage!.y1);
    expect(before.noteShown).toBe(false);
    expect(before.text.replace(copy.title, "").replace(copy.page.standInNote, "").trim().split(/\n+/))
      .toEqual([copy.page.failedStart, copy.page.retry]);
    expect(before.pure).toEqual([]);
    expect(before.sounds).toBe(0);
    const address = page.url();
    let loads = 0;
    await page.route("**/src/main.ts", route => {
      loads++;
      return route.fulfill({ contentType: "text/javascript", body: fakeMain() });
    });
    await press(page, "Tab");
    const focused = await read(page);
    expect(focused.active).toBe("retry");
    expect(focused.focusRing!.style).toBe("solid");
    expect(parseFloat(focused.focusRing!.width)).toBeGreaterThanOrEqual(2);
    await Promise.all([page.waitForEvent("load"), press(page, "Enter")]);
    expect(page.url()).toBe(address);
    expect(loads).toBe(1);
    const lobby = await read(page);
    expect(lobby.state).toBe("first");
    expect(lobby.calls).toEqual([]);
    expect(lobby.controls.map(c => c.id)).toEqual(["sit", "how-open", "credits-open"]);
    expect(lobby.sounds).toBe(0);
    await page.locator("#sit").press("Enter");
    const seated = await read(page);
    expect(seated.state).toBe("seated");
    expect(seated.calls).toEqual([["sitDown", { headset: false }]]);
  };

  const onlyThePictureAndOneSentence = (p: Awaited<ReturnType<typeof read>>, sentence: string) => {
    expect(p.still.shown).toBe(true);
    expect(p.say).toBe(sentence);
    expect(p.sayShown).toBe(true);
    expect(sentences(sentence)).toBe(1);
    // Nothing that looks playable: no button, link or field is shown.
    expect(p.controls).toEqual([]);
    expect(p.noteShown).toBe(false);
    expect(p.text.replace(copy.title, "").replace(copy.page.standInNote, "").trim()).toBe(sentence);
    expect(p.pure).toEqual([]);
    expect(p.sounds).toBe(0);
  };

  it("on a phone: the picture and one sentence, and nothing that looks playable", async () => {
    const { page } = await openPage({ width: 390, height: 844 });
    let p = await read(page);
    expect(p.state).toBe("phone");
    onlyThePictureAndOneSentence(p, copy.page.phone);
    expect(copy.page.phone).toMatch(/headset/);
    expect(copy.page.phone).toMatch(/desktop/);
    await press(page, "Tab", "Enter");
    p = await read(page);
    expect(p.state).toBe("phone");
    expect(p.calls).toEqual([]);
    // The same page made wide is the first view again; at the width in the tuning it is still a phone's.
    // The browser tells a page its width changed when it next draws; the check waits for that drawn frame, not for a time.
    const laidOut = () => page.evaluate(() => new Promise<void>((done) => (window as unknown as { realFrame(f: () => void): void }).realFrame(() => (window as unknown as { realFrame(f: () => void): void }).realFrame(() => done()))));
    await page.setViewportSize({ width: ui.page.phoneMaxWidthPx, height: 844 });
    await laidOut();
    expect((await read(page)).state).toBe("phone");
    await page.setViewportSize({ width: ui.page.phoneMaxWidthPx + 1, height: 844 });
    await laidOut();
    expect((await read(page)).state).toBe("first");
    await page.context().browser()!.close();
  }, 120000);

  it("B8044 (7): a headset's browser in a window as narrow as a phone's gets the first view, not the phone's picture: its name wins over the width", async () => {
    // The name is one of the tuning's; the page reads it from navigator.userAgent before its own code runs.
    expect(ui.page.headsetBrowsers).toContain("OculusBrowser");
    const headsetName = () => {
      Object.defineProperty(Navigator.prototype, "userAgent", { get: () => "Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/33.0 Chrome/124.0 VR Safari/537.36" });
    };
    const { page } = await openPage({ width: 390, height: 844, init: [headsetName] });
    expect(await page.evaluate(() => navigator.userAgent)).toMatch(/OculusBrowser/);
    expect(await page.evaluate((w) => matchMedia(`(max-width: ${w}px)`).matches, ui.page.phoneMaxWidthPx)).toBe(true);
    expect((await read(page)).state).toBe("first");
    await page.context().browser()!.close();
    // The control: the same window with no headset's name is a phone's (and the row above reads it whole).
    const plain = await openPage({ width: 390, height: 844 });
    expect((await read(plain.page)).state).toBe("phone");
    await plain.page.context().browser()!.close();
  }, 120000);

  it.each(["resolve", "reject"])("a narrow detour cannot bypass the seat download: %s", async (outcome) => {
    const main = fakeMain().replace('mode: "live",', `mode: "live",
      buttonReady: new Promise((resolve, reject) => { window.completeSeat = { resolve, reject }; }),`);
    const { page } = await openPage({ main });
    const sit = page.locator("#sit");
    expect(await sit.isDisabled()).toBe(true);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 760 });
      await page.waitForFunction(want => document.body.dataset.page === want, width < 500 ? "phone" : "first", { polling: 50 });
      expect(await sit.isDisabled()).toBe(true);
    }
    expect(await sit.getAttribute("aria-busy")).toBe("true");
    expect(await page.locator("#load-label").isVisible()).toBe(true);
    await page.evaluate(kind => (window as unknown as { completeSeat: Record<string, () => void> }).completeSeat[kind]!(), outcome);
    await page.waitForFunction(() => document.getElementById("sit")?.getAttribute("aria-busy") === "false", null, { polling: 50 });
    const p = await read(page);
    expect(p.calls).toEqual([]);
    expect(p.state).toBe(outcome === "resolve" ? "first" : "failedStart");
    expect(await sit.isEnabled()).toBe(outcome === "resolve");
    if (outcome === "reject") await recoverStart(page);
    await page.context().browser()!.close();
  }, 120000);

  it("with no WebGL, with the game's own start code: the picture and one sentence", async () => {
    const { page } = await openPage({ main: null, init: [noWebgl] });
    const p = await read(page);
    expect(p.state).toBe("noWebgl");
    onlyThePictureAndOneSentence(p, copy.page.noWebgl);
    await page.context().browser()!.close();
  }, 120000);

  it("after a start that throws, and after a load that fails: the picture, one sentence and a working retry", async () => {
    const thrown = await openPage({ main: brokenMain, query: "?seed=5" });
    await recoverStart(thrown.page);
    await thrown.page.context().browser()!.close();

    const rejected = await openPage({ main: fakeMain(`Promise.reject(new Error("no"))`) });
    await recoverStart(rejected.page);
    await rejected.page.context().browser()!.close();
  }, 120000);

  it("when the browser cannot decode the game's sound: the picture and one sentence naming the browsers the game is made for", async () => {
    const { page } = await openPage();
    await page.evaluate(() => (window as unknown as { fake: { showNoSound(): void } }).fake.showNoSound());
    const p = await read(page);
    expect(p.state).toBe("noSound");
    onlyThePictureAndOneSentence(p, copy.page.noSound);
    for (const name of ["Chrome", "Edge", "Meta Quest"]) expect(copy.page.noSound).toContain(name);
    // Seated when it happens: the player is stood up first.
    const seated = await openPage();
    await press(seated.page, "Tab", "Enter");
    expect((await read(seated.page)).state).toBe("seated");
    await seated.page.evaluate(() => (window as unknown as { fake: { showNoSound(): void } }).fake.showNoSound());
    const q = await read(seated.page);
    expect(q.state).toBe("noSound");
    expect(q.calls).toEqual([["sitDown", { headset: false }], ["standUp"]]);
    await page.context().browser()!.close();
    await seated.page.context().browser()!.close();
  }, 120000);

  it("in capture mode the page stays the bare picture", async () => {
    const { page } = await openPage({ query: "?mode=capture" });
    const p = await read(page);
    expect(p.state).toBe(null);
    expect(p.controls).toEqual([]);
    expect(p.viewShown).toBe(true);
    expect(await page.evaluate(() => document.getElementById("panel") === null && document.getElementById("still") === null)).toBe(true);
    await page.context().browser()!.close();
  }, 120000);
});

describe("the frame-time readout and the probe", () => {
  it("?stats=1 writes the frame time from the frames it is given, and is not there without it", async () => {
    const { page } = await openPage({ query: "?stats=1&tier=rough" });
    expect(await page.evaluate(() => document.getElementById("stats")!.textContent)).toBe(copy.stats.waiting);
    await page.evaluate((frames) => (window as unknown as { pump(n: number, ms: number): void }).pump(frames, 12.5), ui.stats.every * 2);
    expect(await page.evaluate(() => document.getElementById("stats")!.textContent)).toBe(copy.stats.line("12.5", "12.5", "80.0", "rough"));
    expect(await page.evaluate(() => document.getElementById("stats")!.getAttribute("aria-label"))).toBe(copy.stats.name);
    const plain = await openPage();
    expect(await plain.page.evaluate(() => document.getElementById("stats"))).toBe(null);
    await page.context().browser()!.close();
    await plain.page.context().browser()!.close();
  }, 120000);

  // B8022 (b), Dec 15, 2026: the mark of where the frames were measured. The press asks for a headset session
  // (the browser said it can give one); the session is refused and the game plays on the page: the probe's
  // text then says the frames are the page's. With the session given it says a headset session.
  it("?mode=probe after a refused headset session says the frames were measured on the page, not in a headset session", async () => {
    const where = async (answer: string) => {
      const { page } = await openPage({ query: "?mode=probe&tier=rough", main: fakeMain(undefined, answer, "true") });
      await press(page, "Tab", "Enter");
      const p = await read(page);
      expect(p.calls).toEqual([["sitDown", { headset: true }]]);
      expect(p.state).toBe("seated");
      await page.evaluate((frames) => (window as unknown as { pump(n: number, ms: number): void }).pump(frames, 12.5), ui.probe.settle + ui.probe.frames + 1);
      expect(await page.evaluate(() => document.getElementById("probe-say")!.textContent)).toBe(copy.probe.done);
      const text = await page.evaluate(() => (document.getElementById("probe-text") as HTMLTextAreaElement).value);
      await page.context().browser()!.close();
      return text.split("\n").filter((line) => line.startsWith(`${copy.probe.rowWhere}: `));
    };
    expect(await where("{ seed: 1, nightNumber: 1, sessionRefused: true }")).toEqual([`${copy.probe.rowWhere}: ${copy.probe.onPage}`]);
    expect(await where("{ seed: 1, nightNumber: 1, sessionRefused: false }")).toEqual([`${copy.probe.rowWhere}: ${copy.probe.inHeadset}`]);
  }, 120000);

  it("?mode=probe ends in text to copy, reached by keyboard, and says the emulator is not a headset", async () => {
    const { page } = await openPage({ query: "?mode=probe&xr=emulator&tier=rough" });
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
    await press(page, "Tab", "Enter");
    expect((await read(page)).state).toBe("seated");
    expect(await page.evaluate(() => document.getElementById("probe-say")!.textContent)).toBe(copy.probe.running);
    expect((await read(page)).controls).toEqual([]);
    await page.evaluate((frames) => (window as unknown as { pump(n: number, ms: number): void }).pump(frames, 12.5), ui.probe.settle + ui.probe.frames + 1);
    const text = await page.evaluate(() => (document.getElementById("probe-text") as HTMLTextAreaElement).value);
    expect(await page.evaluate(() => document.getElementById("probe-say")!.textContent)).toBe(copy.probe.done);
    expect(text.split("\n")[0]).toBe(copy.probe.title);
    expect(text).toContain(`${copy.probe.rowWhere}: ${copy.probe.emulator}`);
    expect(copy.probe.emulator).toMatch(/not a headset/);
    expect(text).toContain(`${copy.probe.rowFrames}: ${ui.probe.frames}`);
    expect(text).toContain(`${copy.probe.rowMean}: 12.5 ms (80.0 ${copy.probe.perSecond})`);
    expect(text).toContain(`${copy.probe.rowTier}: rough`);
    // The workspace draws in software, and the text says so rather than pass for a graphics card.
    expect(text).toContain(copy.probe.software);
    await press(page, "Tab");
    expect((await read(page)).active).toBe("probe-text");
    await press(page, "Tab");
    const p = await read(page);
    expect(p.active).toBe("probe-copy");
    expect(p.focusRing!.style).toBe("solid");
    await press(page, "Enter");
    await page.evaluate(() => Promise.resolve());
    const label = await page.evaluate(() => document.getElementById("probe-copy")!.textContent);
    expect([copy.probe.copied, copy.probe.notCopied]).toContain(label);
    await page.context().browser()!.close();
  }, 120000);

  it("the summary and the texts are pure functions of the frame stamps", () => {
    const stamps = [0, 10, 20, 30, 50];
    const s = summarise(stamps)!;
    expect(s.frames).toBe(4);
    expect(s.meanMs).toBe(12.5);
    expect(s.worstMs).toBe(20);
    expect(s.medianMs).toBe(10);
    expect(summarise([5])).toBe(null);
    expect(statsLine(null, "rough")).toBe(copy.stats.waiting);
    const facts = { commit: "abc", tier: "rough", width: 1280, height: 720, renderer: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))", userAgent: "test", emulator: false, inHeadset: true, summary: s, settleFrames: 30 };
    const text = probeText(facts);
    expect(text).toBe(probeText({ ...facts }));
    expect(text).toContain(copy.probe.inHeadset);
    expect(text).toContain(copy.probe.software);
    expect(probeText({ ...facts, renderer: "ANGLE (NVIDIA, GeForce)", emulator: true })).not.toContain(copy.probe.software);
    expect(probeText({ ...facts, emulator: true })).toContain(copy.probe.emulator);
    expect(probeText({ ...facts, summary: null })).toContain(copy.probe.noFrames);
  });

  it("B2821 (1): lobby still commit check fails when the still's commit differs from the page's", () => {
    const same = checkLobbyStillCommit("e188c066f1e78e5c983b2e9f7b2afa5820ce1ea9", {
      commit: "e188c066f1e78e5c983b2e9f7b2afa5820ce1ea9",
      file: "lobby-still.png",
      sha256: "abc",
    });
    expect(same.ok).toBe(true);
    const shortMatch = checkLobbyStillCommit("e188c066f1e78e5c983b2e9f7b2afa5820ce1ea9", { commit: "e188c066f" });
    expect(shortMatch.ok).toBe(true);
    const diff = checkLobbyStillCommit("e188c066f1e78e5c983b2e9f7b2afa5820ce1ea9", {
      commit: "0000000000000000000000000000000000000000",
      file: "lobby-still.png",
      sha256: "abc",
    });
    expect(diff.ok).toBe(false);
    expect(checkLobbyStillCommit("e188c066f", null).ok).toBe(false);
    expect(checkLobbyStillCommit("e188c066f", {}).ok).toBe(false);
  });

  it("B2353 (2): on a live night, frozen tick 0 draws once before Sit down and again only on resize; stats and probe draw as before", async () => {
    const countWebglDraws = () => {
      const w = window as unknown as { __drawnFrames: number; __frameHadDraw: boolean };
      w.__drawnFrames = 0;
      w.__frameHadDraw = false;
      const proto = WebGL2RenderingContext.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
      for (const fn of ["drawElements", "drawArrays"]) {
        const orig = proto[fn];
        proto[fn] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
          w.__frameHadDraw = true;
          return orig.apply(this, args);
        };
      }
    };
    const pumpCount = async (page: BrowserPage, frames: number) =>
      page.evaluate((n) => {
        const w = window as unknown as { pump(c: number, stepMs: number): void; __frameHadDraw: boolean; __drawnFrames: number };
        for (let i = 0; i < n; i++) {
          w.__frameHadDraw = false;
          w.pump(1, 16);
          if (w.__frameHadDraw) w.__drawnFrames++;
        }
        return w.__drawnFrames;
      }, frames);

    const waitReady = async (page: BrowserPage) => {
      await page.waitForFunction(
        () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
        undefined,
        { polling: 50, timeout: 60_000 },
      );
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
    };

    // 1. Live night: frame 0 draws once across 5 pumped animation frames, then once more after a resize.
    const live = await openPage({ main: null, query: "?seed=1987", init: [countWebglDraws] });
    try {
      await waitReady(live.page);
      const beforeResize = await pumpCount(live.page, 5);
      expect(beforeResize).toBe(1);

      await live.page.evaluate(() => (window as unknown as { vrPoker: { setFormat(w: number, h: number): void } }).vrPoker.setFormat(960, 540));
      const afterResize = await pumpCount(live.page, 3);
      expect(afterResize).toBe(2);
    } finally {
      await live.page.context().browser()!.close();
    }

    // 2. ?stats=1 and ?mode=probe keep drawing continuously on every pumped frame as before.
    for (const query of ["?seed=1987&stats=1", "?seed=1987&mode=probe"]) {
      const continuous = await openPage({ main: null, query, init: [countWebglDraws] });
      try {
        await waitReady(continuous.page);
        const drawn = await pumpCount(continuous.page, 3);
        expect(drawn).toBe(3);
      } finally {
        await continuous.page.context().browser()!.close();
      }
    }
  }, 120000);

  it("B2353 (2): Sit down button becomes enabled on the rough tier in headless Chromium within bound", async () => {
    // Bound set from five fresh loads of the committed build with headroom for a busy machine (B2353 (2)).
    const BUTTON_ENABLED_BOUND_MS = 35_000;
    const { browser, page } = await launch({ width: 1280, height: 720, frameLimit: true });
    open.push(browser);
    try {
      await page.goto(`${base}/?seed=1987`, { waitUntil: "domcontentloaded", timeout: 60_000 });
      const t0 = Date.now();
      await page.waitForFunction(
        () => {
          const btn = document.querySelector("#sit") as HTMLButtonElement | null;
          return !!btn && !btn.disabled && document.body.dataset.picture === "game";
        },
        undefined,
        { timeout: BUTTON_ENABLED_BOUND_MS },
      );
      const elapsedMs = Date.now() - t0;
      expect(elapsedMs).toBeLessThan(BUTTON_ENABLED_BOUND_MS);
    } finally {
      await browser.close();
    }
  }, 60000);

  it("B2633 (2) Road 2: WebGL context lost before the first loop tick holds and enables Sit down on restore, or ends busy with a note if the hold timer expires", async () => {
    const waitReady = async (page: BrowserPage) => {
      await page.waitForFunction(
        () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
        undefined,
        { polling: 50, timeout: 60_000 },
      );
      await page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
    };
    const loseOrRestore = (page: BrowserPage, kind: "lose" | "restore") =>
      page.evaluate(async (how) => {
        const canvas = document.getElementById("view") as HTMLCanvasElement;
        const gl = canvas.getContext("webgl2") as WebGL2RenderingContext;
        const keep = window as unknown as { __lose?: WEBGL_lose_context | null };
        const ext = (keep.__lose ??= gl.getExtension("WEBGL_lose_context"))!;
        const done = new Promise<void>((r) => canvas.addEventListener(how === "lose" ? "webglcontextlost" : "webglcontextrestored", () => r(), { once: true }));
        if (how === "lose") ext.loseContext();
        else ext.restoreContext();
        await done;
        return gl.isContextLost();
      }, kind);

    // 2a. Lost before first loop tick, then restored: holds while lost, draws frame 0 on restore, enables Sit down.
    const restored = await openPage({ main: null, query: "?seed=1987" });
    try {
      await waitReady(restored.page);
      expect(await loseOrRestore(restored.page, "lose")).toBe(true);
      await restored.page.evaluate(() => (window as unknown as { pump(n: number, ms: number): void }).pump(2, 16));
      const whileLost = await restored.page.evaluate(() => ({
        picture: document.body.dataset.picture,
        lost: (window as unknown as { vrPoker: { contextHold: { state(): { lost: boolean } } } }).vrPoker.contextHold.state().lost,
        disabled: (document.querySelector("#sit") as HTMLButtonElement | null)?.disabled,
      }));
      expect(whileLost).toEqual({ picture: "still", lost: true, disabled: true });

      expect(await loseOrRestore(restored.page, "restore")).toBe(false);
      await restored.page.evaluate(() => (window as unknown as { pump(n: number, ms: number): void }).pump(1, 16));
      await restored.page.waitForFunction(
        () => {
          const btn = document.querySelector("#sit") as HTMLButtonElement | null;
          return !!btn && !btn.disabled && btn.getAttribute("aria-busy") === "false" && document.body.dataset.picture === "game";
        },
        undefined,
        { polling: 50, timeout: 35_000 },
      );
    } finally {
      await restored.page.context().browser()!.close();
    }

    // 2b. Lost before first loop tick and hold timer expires without restore: never stays busy with no word.
    const unrecovered = await openPage({ main: null, query: "?seed=1987" });
    try {
      await waitReady(unrecovered.page);
      expect(await loseOrRestore(unrecovered.page, "lose")).toBe(true);
      await unrecovered.page.evaluate(() => (window as unknown as { pump(n: number, ms: number): void }).pump(1, 16));
      await unrecovered.page.evaluate(() => (window as unknown as { vrPoker: { contextHold: { fire(): void } } }).vrPoker.contextHold.fire());
      const afterExpire = await unrecovered.page.evaluate(() => {
        const sit = document.querySelector("#sit") as HTMLButtonElement | null;
        const controls = document.querySelector("#controls") as HTMLElement | null;
        const say = document.querySelector("#say")?.textContent ?? "";
        const note = document.querySelector("#note")?.textContent ?? "";
        return { page: document.body.dataset.page, ariaBusy: sit?.getAttribute("aria-busy"), controlsHidden: controls?.hidden, say, note };
      });
      expect(afterExpire.page).toBe("failedStart");
      expect(afterExpire.ariaBusy).toBe("false");
      expect(afterExpire.controlsHidden).toBe(true);
      expect(afterExpire.say).toBe(copy.page.failedStart);
      expect(afterExpire.note).toBe(copy.page.failedStart);
    } finally {
      await unrecovered.page.context().browser()!.close();
    }
  }, 120000);

  it("B2633 (2) Road 3: an uncaught throw at the first draw is caught, notes the failure under the picture, ends busy, and still logs to console", async () => {
    const throwOnFirstDraw = () => {
      const proto = WebGL2RenderingContext.prototype;
      let tripped = false;
      for (const fn of ["drawElements", "drawArrays"] as const) {
        const orig = proto[fn] as (...args: unknown[]) => unknown;
        proto[fn] = function (this: WebGL2RenderingContext, ...args: unknown[]) {
          if (!tripped) {
            tripped = true;
            throw new Error("simulated first-draw fault");
          }
          return orig.apply(this, args);
        };
      }
    };
    const opened = await openPage({ main: null, query: "?seed=1987", init: [throwOnFirstDraw] });
    try {
      await opened.page.waitForFunction(
        () => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready),
        undefined,
        { polling: 50, timeout: 60_000 },
      );
      await opened.page.evaluate(() => (window as unknown as { vrPoker: { ready: Promise<unknown> } }).vrPoker.ready);
      await opened.page.evaluate(() => (window as unknown as { pump(n: number, ms: number): void }).pump(1, 16));
      const after = await opened.page.evaluate(() => {
        const sit = document.querySelector("#sit") as HTMLButtonElement | null;
        const controls = document.querySelector("#controls") as HTMLElement | null;
        const say = document.querySelector("#say")?.textContent ?? "";
        const note = document.querySelector("#note")?.textContent ?? "";
        return { page: document.body.dataset.page, ariaBusy: sit?.getAttribute("aria-busy"), controlsHidden: controls?.hidden, say, note };
      });
      expect(opened.consoleLines.some((l) => l.includes("simulated first-draw fault"))).toBe(true);
      expect(after.page).toBe("failedStart");
      expect(after.ariaBusy).toBe("false");
      expect(after.controlsHidden).toBe(true);
      expect(after.say).toBe(copy.page.failedStart);
      expect(after.note).toBe(copy.page.failedStart);
    } finally {
      await opened.page.context().browser()!.close();
      // The last case: the close is inside this body and this case's limit (B4241 (1)).
      await closeAll();
    }
  }, 120000);
});
