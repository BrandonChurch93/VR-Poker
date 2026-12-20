// The real page at a desktop, in the workspace's headless browser (a desktop browser, not a headset): after
// "Sit down" the view rests on room.v1's line, the player's own cards lie low in the picture, and a real
// press there takes them. The page's note sits under the picture and covers nothing of it (kit/05,
// Conventions; the lead's ruling B86, point 2, as amended): before, it lay over the player's cards
// (MEASURED: rows 614 to 710 of 720 over cards at rows 670 to 720). Ticks are stepped by the test; nothing
// waits on wall time.
import { once } from "node:events";
import { createServer as httpServer } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Frame, Page as BrowserPage } from "playwright-core";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import type { FrameInterface } from "../src/capture/api";
import type { Visitor } from "./page.session.helpers";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
interface Read {
  tick: number;
  actor: string | null;
  what: string | null;
  holds: [string | null, string | null];
}
describe("the seated page at a desktop", () => {
  let server: ViteDevServer;
  let browser: Browser;
  let page: BrowserPage;
  const errors: string[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const read = (): Promise<Read> =>
    page.evaluate(() => {
      const w = (window as any).vrPoker.state();
      const p = w.game.pending;
      return { tick: w.tick, actor: p ? p.actor : null, what: p ? p.what : null, holds: [w.hands.left.holds, w.hands.right.holds] };
    });
  const step = (n: number) => page.evaluate((k) => void (window as any).vrPoker.step(k), n);
  // Steps the night 30 ticks at a time, at most 400 times, until the game waits on the player for `what`.
  // One trip to the page: the wait is then the game's steps alone, not the frames the page draws between
  // two trips. (MEASURED Dec 2, 2026, alone on 4 cores, with a trip for every 30 ticks: this file took 51 s
  // on main and 155 s with the room's look pass of agent/world 8cbfbbd merged, and it timed out at 240 s in
  // the lead's whole run on 2 cores. The steps and what is asked of them are the same as before.)
  const until = (what: string): Promise<Read> =>
    page.evaluate((want) => {
      const v = (window as any).vrPoker;
      const look = () => {
        const w = v.state();
        const p = w.game.pending;
        return { tick: w.tick, actor: p ? p.actor : null, what: p ? p.what : null, holds: [w.hands.left.holds, w.hands.right.holds] as [string | null, string | null] };
      };
      let s = look();
      for (let i = 0; i < 400 && !(s.actor === "You" && s.what === want); i++) {
        v.step(30);
        s = look();
      }
      return s;
    }, what);

  beforeAll(async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser;
    page = opened.page;
    page.setDefaultTimeout(90_000);
    page.on("pageerror", (e: Error) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/?seed=2`, { waitUntil: "load" });
    await page.waitForFunction(() => (window as any).vrPoker?.ready);
    await page.evaluate(() => (window as any).vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => (window as any).vrPoker.seated());
  }, 120_000);
  // B4241 (1), a TEST change, the same as tests/page.contextlost's (fc4f7f78) and tests/page.soundlist's
  // (d3731cbf): the browser and the server are closed inside the last case's own body and its own limit when the
  // file is read whole; this hook then has nothing left to close. No limit is changed. Why: files of this shape
  // fell on "Hook timed out in 10000ms" in whole reads of the page group (Dec 8, 2026, the third reader's,
  // STATED by the lead); this file has not been seen to fall that way. A read that leaves the last case out
  // still closes here, under the hook's own limit.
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

  it("rests on room.v1's line, and a press on the player's own cards takes them; the note is not over them", async () => {
    await until("ante");
    await page.keyboard.press("a");
    const turn = await until("turn");
    expect(turn.what).toBe("turn");
    // Given as text, so that the page's own import of the table's module runs in the page as it is written.
    const at = (await page.evaluate(`(async () => {
      const table = await import("/src/scenes/table/index.ts");
      const v = window.vrPoker;
      const w = v.state();
      const [x, y, z, qw] = w.hands.head.q;
      const down = (Math.atan2(2 * (y * z - qw * x), Math.hypot(2 * (x * z + qw * y), 1 - 2 * (x * x + y * y))) * 180) / Math.PI;
      const row = table.cardsAt(w.things, "row", "You");
      const scr = v.mouseAt(row[0].p);
      const box = document.getElementById("view").getBoundingClientRect();
      const px = [box.left + ((scr[0] + 1) / 2) * box.width, box.top + ((1 - scr[1]) / 2) * box.height];
      const note = document.getElementById("note").getBoundingClientRect();
      return { down, cards: row.length, scr, px, underNote: px[0] >= note.left && px[0] <= note.right && px[1] >= note.top && px[1] <= note.bottom };
    })()`)) as { down: number; cards: number; scr: [number, number]; px: [number, number]; underNote: boolean };
    /* eslint-enable @typescript-eslint/no-explicit-any */
    expect(at.down).toBeCloseTo(10.1, 1);
    expect(at.cards).toBe(5);
    // the middle of the first card is in the picture, low, and the note does not lie over it
    expect(at.scr[1]).toBeGreaterThan(-1);
    expect(at.scr[1]).toBeLessThan(-0.7);
    expect(at.underNote).toBe(false);
    await page.mouse.move(at.px[0], at.px[1]);
    await step(20);
    expect((await read()).holds).toEqual([null, null]);
    await page.mouse.down();
    await step(300);
    expect((await read()).holds).toEqual([null, "fan.You"]);
    await page.mouse.up();
    await step(60);
    expect(errors).toEqual([]);
  }, 240_000);

  // B2821 (2): By default on the player's seated page, builder's text is hidden and the picture fills
  // the window's width at 16:9 down to 1,280 px wide. Pressing ` toggles the builder's note open under
  // the picture, where it overlaps neither the cards' box nor a man's head box and takes no pointer.
  it("B2821 (2): player page hides builder's text and fills width at 16:9; ` toggles the note cleanly under the picture", async () => {
    try {
    for (const [width, height] of [
      [821, 720],
      [864, 640],
      [1280, 720],
      [1670, 940],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      await step(2);
      const def = await page.evaluate(() => {
        const view = document.getElementById("view")!.getBoundingClientRect();
        const note = document.getElementById("note")!;
        const nr = note.getBoundingClientRect();
        return { viewW: view.width, viewH: view.height, noteHidden: note.hidden, noteH: nr.height };
      });
      const at = `${width}x${height}`;
      expect(def.noteHidden, `builder's text hidden by default at ${at}`).toBe(true);
      expect(def.noteH, `note takes 0 height by default at ${at}`).toBe(0);
      expect(def.viewW, `picture fills window width at ${at}`).toBeGreaterThanOrEqual(width - 2);
      expect(def.viewW / def.viewH, `16:9 aspect at ${at}`).toBeCloseTo(16 / 9, 2);
    }
    // Toggle the builder's note open with ` and verify it sits cleanly under the picture.
    await page.keyboard.press("Backquote");
    for (const [width, height] of [
      [821, 720],
      [864, 640],
      [1280, 720],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      await step(2);
      const got = (await page.evaluate(`(async () => {
        const men = await import("/src/scenes/sal/puppet/api.ts");
        const table = await import("/src/scenes/table/index.ts");
        const v = window.vrPoker;
        const w = v.state();
        const view = document.getElementById("view").getBoundingClientRect();
        const px = (p) => { const s = v.mouseAt(p); return s ? [view.left + ((s[0] + 1) / 2) * view.width, view.top + ((1 - s[1]) / 2) * view.height] : null; };
        // The box of some points of the room, cut to the picture; null when nothing of it is in the picture.
        const boxOf = (points) => {
          const seen = points.map(px).filter(Boolean);
          if (!seen.length) return null;
          const box = { left: Math.max(view.left, Math.min(...seen.map((p) => p[0]))), right: Math.min(view.right, Math.max(...seen.map((p) => p[0]))), top: Math.max(view.top, Math.min(...seen.map((p) => p[1]))), bottom: Math.min(view.bottom, Math.max(...seen.map((p) => p[1]))) };
          return box.left < box.right && box.top < box.bottom ? box : null;
        };
        const turn = (q, a) => { const [x, y, z, s] = q; const tx = 2 * (y * a[2] - z * a[1]), ty = 2 * (z * a[0] - x * a[2]), tz = 2 * (x * a[1] - y * a[0]); return [a[0] + s * tx + (y * tz - z * ty), a[1] + s * ty + (z * tx - x * tz), a[2] + s * tz + (x * ty - y * tx)]; };
        const heads = {};
        for (const man of men.MEN) {
          const b = men.headBox(w, man);
          const corners = [];
          for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) corners.push([x, y, z]);
          heads[man] = boxOf(corners);
        }
        // A card lies flat, 0.0605 m across and 0.087 m long (src/scenes/table/layout.ts).
        const corners = [];
        const row = table.cardsAt(w.things, "row", "You");
        for (const card of row) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const o = turn(card.q, [sx * 0.03025, 0, sz * 0.0435]); corners.push([card.p[0] + o[0], card.p[1] + o[1], card.p[2] + o[2]]); }
        const el = document.getElementById("note");
        const n = el.getBoundingClientRect();
        const plain = (r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
        return { note: plain(n), words: el.textContent, pointer: getComputedStyle(el).pointerEvents, view: plain(view), cards: boxOf(corners), cardCount: row.length, heads };
      })()`)) as { note: Box; words: string; pointer: string; view: Box; cards: Box | null; cardCount: number; heads: Record<string, Box | null> };
      const over = (a: Box, b: Box | null) => b !== null && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const at = `${width}x${height}`;
      // The note is shown, with its words, inside the window.
      expect(got.words.length, at).toBeGreaterThan(40);
      expect(got.note.bottom - got.note.top, at).toBeGreaterThan(10);
      expect(got.note.bottom, at).toBeLessThanOrEqual(height);
      // The boxes it must not cover are there to be covered.
      expect(got.cardCount, at).toBe(5);
      expect(got.cards, at).not.toBeNull();
      for (const man of ["Sal", "Vince", "Donnie"]) expect(got.heads[man], `${man} at ${at}`).not.toBeNull();
      expect(over(got.note, got.cards), `the note over the cards at ${at}`).toBe(false);
      for (const man of ["Sal", "Vince", "Donnie"]) expect(over(got.note, got.heads[man]), `the note over ${man}'s head box at ${at}`).toBe(false);
      // It covers nothing of the picture at all: it starts at or under the picture's lower edge.
      expect(got.note.top, at).toBeGreaterThanOrEqual(got.view.bottom - 0.5);
      // The pointer goes through it (5e557e4).
      expect(got.pointer, at).toBe("none");
      // Reproduce the visitor's longer tick 5942 note without editing the game or advancing the deal.
      // At 864px the previous fixed height hid "offered." and the note could not take a scroll.
      const draw = [
        copy.seated.stillBeingBuilt,
        "Hand 1, draw | pot $100 | you $170 | Qs Qd 7c 6h 2d | Sal: draw | Sal: Pinch the cards you don't want and slide 'em to me,",
        copy.seated.keys,
      ].join("\n");
      const wrap = await page.evaluate((text) => {
        const note = document.getElementById("note")!;
        const canvas = document.getElementById("view")!;
        const original = note.textContent;
        const height = () => canvas.getBoundingClientRect().height;
        const before = height();
        note.textContent = text;
        const during = height();
        const overflow = note.scrollHeight - note.clientHeight;
        note.textContent = original;
        return { before, during, after: height(), overflow };
      }, draw);
      expect(wrap.overflow, `all keys visible during the draw at ${at}`).toBe(0);
      expect(wrap.during, at).toBe(wrap.before);
      expect(wrap.after, at).toBe(wrap.before);
      expect((got.view.right - got.view.left) / wrap.during, at).toBeCloseTo(16 / 9, 2);
      console.log(`${at}: the picture ${Math.round(got.view.right - got.view.left)}x${Math.round(got.view.bottom - got.view.top)}, rows ${Math.round(got.view.top)} to ${Math.round(got.view.bottom)}; the note rows ${Math.round(got.note.top)} to ${Math.round(got.note.bottom)}; the cards rows ${Math.round(got.cards!.top)} to ${Math.round(got.cards!.bottom)}`);
    }
    // Toggle back off.
    await page.keyboard.press("Backquote");
    expect(await page.evaluate(() => document.getElementById("note")!.hidden)).toBe(true);
    expect(errors).toEqual([]);
    } finally {
      // The last case: the close is inside this body and this case's limit (B4241 (1)); the
      // lines above are left at their own indent so that the change reads as these few lines.
      await closeAll();
    }
  }, 240_000);
});

// Chromium headless reports real window blur when another tab comes forward,
// but can keep visibilityState "visible".
type Desktop = Visitor & { vrPoker: Pick<FrameInterface, "mouseAt" | "ready"> };

it("W and H belong to the seated visitor before the first tick, never to the lobby or an editor", async () => {
  const port = await freePort();
  const server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
  const opened = await launch({ width: 1280, height: 720 });
  const page: BrowserPage = opened.page;
  try {
    await page.goto(`http://127.0.0.1:${port}/?seed=2&w=384&h=216`);
    await page.waitForFunction(() => (window as unknown as Desktop).vrPoker?.ready);
    await page.evaluate(async () => {
      const v = (window as unknown as Desktop).vrPoker;
      await v.ready;
      v.step(0); // Hold the real interval between Sit down and the first simulation tick.
      window.addEventListener("keydown", e => {
        if (e.isTrusted) document.body.dataset.lastKey = e.code + ":" + e.defaultPrevented;
      });
    });
    const press = async (letter: string) => {
      await page.keyboard.press(letter);
      return page.evaluate(() => document.body.dataset.lastKey);
    };
    expect(await press("w")).toBe("KeyW:false");
    await page.click("#sit");
    await page.waitForFunction(() => document.body.dataset.page === "seated");
    expect(await page.evaluate(() => (window as unknown as Desktop).vrPoker.state().tick)).toBe(0);
    expect(await press("w")).toBe("KeyW:true");
    expect(await press("h")).toBe("KeyH:true");
    expect(await page.evaluate(() => {
      const w = (window as unknown as Desktop).vrPoker.step(160);
      return [w.ui.watchUp, w.ui.helpOpen];
    })).toEqual([true, true]);
    await page.evaluate(() => {
      const editor = document.createElement("div");
      editor.contentEditable = "true";
      document.body.append(editor);
      editor.focus();
    });
    expect(await press("h")).toBe("KeyH:false");
    expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("h");
    expect(await page.evaluate(() => (window as unknown as Desktop).vrPoker.step(120).ui.helpOpen)).toBe(true);
  } finally {
    await opened.close();
    await server.close();
  }
}, 180_000);

async function seatedInWrapper(run: (page: BrowserPage, game: Frame) => Promise<void>, seed = 2) {
  const port = await freePort();
  const server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
  const opened = await launch({ width: 1280, height: 768, frameLimit: true });
  const page: BrowserPage = opened.page;
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(String(e)));
  // Separate loopback ports: no access to the game from the enclosing page.
  const wrapper = httpServer((_req, res) => {
    res.setHeader("Content-Type", "text/html");
    res.end(`<!doctype html><body style="margin:0"><header style="height:48px">VR Poker</header>
      <iframe name="game" style="border:none;display:block" width="1280" height="720"
        src="http://127.0.0.1:${port}/?seed=${seed}&tier=rough&w=384&h=216"></iframe>`);
  });
  try {
    wrapper.listen(0, "127.0.0.1");
    await once(wrapper, "listening");
    const address = wrapper.address();
    if (!address || typeof address === "string") throw new Error("No wrapper port");
    await page.goto(`http://127.0.0.1:${address.port}/`);
    const game = page.frame({ name: "game" })!;
    await game.waitForFunction(() => (window as unknown as Desktop).vrPoker?.ready);
    await game.evaluate(async () => {
      const v = (window as unknown as Desktop).vrPoker;
      await v.ready;
      v.step(0);
    });
    await game.click("#sit");
    await game.waitForFunction(() => (window as unknown as Desktop).vrPoker.seated());
    await run(page, game);
    expect(errors).toEqual([]);
  } finally {
    wrapper.close();
    await opened.close();
    await server.close();
  }
}

it("one seated click after a wrapper blur returns the keyboard to the game without playing the ante", async () => {
  await seatedInWrapper(async (page, game) => {
    const before = await game.evaluate(() => {
      const v = (window as unknown as Desktop).vrPoker;
      const data = document.body.dataset;
      window.addEventListener("blur", e => { if (e.isTrusted) data.blur = "yes"; });
      window.addEventListener("click", e => {
        if (e.isTrusted && e.target === document.getElementById("view")) data.clicks = (data.clicks ?? "") + "x";
      });
      window.addEventListener("keydown", e => {
        if (e.isTrusted && e.code === "KeyW") data.keys = (data.keys ?? "") + "w";
      });
      for (let i = 0; i < 400; i++) {
        const w = v.step(30);
        const p = w.game.pending;
        if (p?.actor === "You" && p.what === "ante") {
          const a = w.game.view!;
          return { focused: document.hasFocus(), watch: w.ui.watchUp, cash: a.seats.You.dollars, pot: a.potDollars };
        }
      }
      throw new Error("Did not reach player's ante");
    });
    expect(before).toMatchObject({ focused: true, watch: false });
    const box = (await game.locator("#view").boundingBox())!;
    // No frame-targeted clicks or keys from here on: test the browser's own routing.
    await page.mouse.click(100, 24);
    expect(await game.evaluate(() => [document.body.dataset.blur, document.hasFocus()])).toEqual(["yes", false]);
    await page.mouse.click(box.x + 8, box.y + 8);
    const frameActive = await page.evaluate(() => document.activeElement === document.querySelector("iframe"));
    const focus = await game.evaluate(() => [document.hasFocus(), document.activeElement?.id, document.body.dataset.clicks]);
    for (const keys of ["w", "ww"]) {
      await page.keyboard.press("w");
      const result = await game.evaluate(({ cash, pot }) => {
        const v = (window as unknown as Desktop).vrPoker;
        let w = v.state();
        for (let i = 0; i < 160; i++) {
          w = v.step(1);
          const a = w.game.view!;
          if (a.seats.You.dollars !== cash || a.potDollars !== pot || w.game.pending?.actor !== "You" ||
              w.game.pending.what !== "ante" || w.hands.left.holds || w.hands.right.holds || w.ui.helpOpen ||
              w.shop!.spends.length || w.shop!.orders.length || w.shop!.bought.length) {
            throw new Error("Unexpected play at tick " + w.tick);
          }
        }
        return { keys: document.body.dataset.keys, watch: w.ui.watchUp };
      }, before);
      expect({ frameActive, focus, ...result }).toEqual({ frameActive: true, focus: [true, "view", "x"], keys, watch: keys === "w" });
    }
  });
}, 180_000);

it("a late up cannot ante; a fresh drag pays once, and a tossed card comes back playable before trading another", async () => {
  await seatedInWrapper(async (page, game) => {
    const other = await page.context().newPage();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false });
    await page.bringToFront();
    const box = (await game.locator("#view").boundingBox())!;
    // Only the top-level mouse and keyboard play. Project the current tabletop into the iframe.
    const aim = async (target: string | [number, number]) => {
      const { x, y, id } = await game.evaluate(({ target, felt }) => {
        const v = (window as unknown as Desktop).vrPoker;
        const w = v.state();
        const thing = target === "pile" ? w.things.list
          .filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
          .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0] : w.things.list.find(t => t.id === target);
        const [x, y] = v.mouseAt(typeof target !== "string" ? [target[0], felt, target[1]] :
          target === "Vince" ? w.men.Vince.headDrawn!.p : thing!.p)!;
        return { x, y, id: thing?.id };
      }, { target, felt: config.seat.tableHeightM });
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
      await page.mouse.move(box.x + (1 + x) * box.width / 2, box.y + (1 - y) * box.height / 2, { steps: 5 });
      return id;
    };

    // Keep one observer in the frame: inspect every tick, including transient actions between prompts.
    // Numbers are gesture durations or quiet windows, never an absolute tick in this deal.
    type Wait = number | "ante" | "turn" | "draw" | "returned" | "rejoined";
    const observer = await game.evaluateHandle(() => {
      const v = (window as unknown as Desktop).vrPoker;
      const inputs: string[] = [], payments: number[] = [], swaps: number[] = [], moves: string[] = [];
      const pushes: number[] = [], discards: (readonly number[])[] = [];
      const thrown = new Set<string>();
      window.addEventListener("blur", e => { if (e.isTrusted) inputs.push("blur"); });
      for (const kind of ["pointerdown", "pointerup", "keydown", "keyup"] as const) {
        window.addEventListener(kind, e => {
          if (e.isTrusted && e.target === document.getElementById("view"))
            inputs.push("code" in e ? kind + ":" + e.code : kind);
        });
      }
      const face = (c: { rank: number; suit: string }) => c.rank + ":" + c.suit;
      let atAnte = false;
      return (wait: Wait) => {
        const limit = typeof wait === "number" ? wait : 6000;
        for (let i = 1; i <= limit; i++) {
          const w = v.step(1);
          const a = w.game.view!, p = w.game.pending;
          const bad = (why: string) => { throw new Error(why + " at tick " + w.tick + " waiting for " + wait); };
          const pack = w.things.list.filter(t => t.kind === "card");
          const cardFace = (t: typeof pack[number]) => face({ rank: Number(t.data.rank), suit: String(t.data.suit) });
          if (pack.length !== 52 || new Set(pack.map(t => t.id)).size !== 52 || new Set(pack.map(cardFace)).size !== 52)
            bad("Broken deck");
          if (Object.values(a.seats).reduce((sum, seat) => sum + seat.dollars, a.potDollars) !== 800 ||
              a.totalDollars !== 800 || w.shop!.spends.length || w.shop!.orders.length || w.shop!.bought.length)
            bad("Money or shop");
          for (const e of w.game.happenings) {
            if (e.kind === "roll_broken" || e.kind === "move_refused" || e.kind === "money_spent" || e.kind === "stacks_returned") bad(e.kind);
            if (e.kind === "ante_paid" && e.seat === "You") payments.push(e.dollars);
            if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
            if (e.kind === "move" && e.seat === "You") moves.push(e.move);
          }
          for (const flight of w.things.cardThrows ?? []) thrown.add(flight.id);
          for (const move of w.hands.moves) {
            if (move.do === "push_stacks") pushes.push(move.stacks);
            if (move.do === "cards_past_line") discards.push(move.cards);
          }
          const prompt = p?.actor === "You" ? p.what : null;
          if (prompt === "ante") atAnte = true;
          if (atAnte && (a.seats.You.dollars !== (payments.length ? 190 : 200) || a.potDollars !== (payments.length ? 40 : 30) ||
              w.ui.watchUp || w.ui.helpOpen || w.hands.presses.length)) bad("Unexpected action");
          const mine = pack.filter(t => t.data.seat === "You" && t.data.spot !== "deck" && t.data.spot !== "discards")
            .sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
          const fan = mine.filter(t => t.heldBy === "right" && t.data.spot === "fan").length;
          const returned = mine.find(t => thrown.has(t.id) && t.where === "table" && !t.heldBy && t.asleep &&
            !t.data.path && !t.data.faceUp && t.data.spot === "row");
          if (wait === i || wait === prompt || (wait === "returned" && returned) || (wait === "rejoined" && fan === 5)) {
            return { prompt, stage: a.stage, inputs, payments, moves, swaps, thrown: [...thrown], returned: returned?.id, fan,
              focus: document.hasFocus(), pushes, discards, holds: [w.hands.left.holds, w.hands.right.holds],
              ids: mine.map(t => t.id), faces: mine.map(cardFace), dealt: a.seats.You.cards.map(face) };
          }
        }
        throw new Error("Did not reach " + wait);
      };
    });
    const step = (wait: Wait) => observer.evaluate((advance, arg) => advance(arg), wait);
    await step("ante");
    const stack = await aim("pile");
    await step(20);
    await page.mouse.down();
    await step(110);
    await aim([0, 0.1]);
    await step(135);
    await page.keyboard.down("w");
    const held = { holds: [stack, null], prompt: "ante", payments: [], moves: [], swaps: [], pushes: [], discards: [] };
    const down = ["pointerdown", "keydown:KeyW"];
    expect(await step(8)).toMatchObject({ ...held, focus: true, inputs: down });
    await other.bringToFront();
    expect(await page.evaluate(() => document.hasFocus())).toBe(false);
    expect(await step(100)).toMatchObject({ ...held, focus: false, inputs: [...down, "blur"] });
    await page.bringToFront();
    await page.mouse.up();
    await page.keyboard.up("w");
    await page.mouse.move(850, 400);
    const late = [...down, "blur", "pointerup", "keyup:KeyW"];
    expect(await step(250)).toMatchObject({ ...held, focus: true, inputs: late });
    await aim("pile");
    await page.mouse.down();
    await step(85);
    await aim([0, 0.1]);
    expect(await step(135)).toMatchObject(held);
    await page.mouse.up();
    const paid = { payments: [10], pushes: [1] };
    expect(await step("turn")).toMatchObject({ ...paid, inputs: [...late, "pointerdown", "pointerup"], moves: [], holds: [null, null] });

    // Tilt down at the empty wall to see the near edge, then check and inspect the fan.
    await page.mouse.move(576, box.y + 18);
    await page.mouse.down();
    await step(2);
    await page.mouse.move(576, box.y + 94, { steps: 6 });
    await step(35);
    await page.mouse.up();
    await step(20);
    await page.keyboard.press("Space");
    const { ids, faces, dealt } = await step("draw");
    expect(ids).toHaveLength(5);
    expect(faces).toEqual(dealt);
    const same = { ...paid, ids, faces, dealt, prompt: "draw", moves: ["check"], swaps: [], discards: [] };
    const take = async (id: string, single = true) => {
      await aim(id);
      await step(32);
      await page.mouse.down();
      expect(await step(110)).toMatchObject({ ...same, holds: [single ? id : null, "fan.You"] });
    };
    await take(ids[2], false);
    await page.keyboard.press("f");
    await step(70);
    await page.keyboard.press("Tab");
    await step(6);
    await page.mouse.up();
    await step(12);
    await take(ids[2]);
    await aim("Vince");
    await step(55);
    await page.keyboard.press("Shift+t");
    await page.mouse.up();
    expect(await step("returned")).toMatchObject({ ...same, thrown: [ids[2]], returned: ids[2], fan: 4 });
    await take(ids[2]);
    await aim(ids[1]);
    await step(55);
    await page.mouse.up();
    expect(await step("rejoined")).toMatchObject({ ...same, holds: [null, "fan.You"] });
    await take(ids[1]);
    await aim([-0.07, 0.085]);
    await step(60);
    await page.mouse.up();
    await aim([-0.25, 0.38]);
    const after = await step("turn");
    expect(after).toMatchObject({ ...paid, stage: "after_draw", swaps: [1], discards: [[1]], moves: ["check"] });
    expect(ids).not.toContain(after.ids[1]);
    expect(faces).not.toContain(after.faces[1]);
    expect(after.ids).toEqual([ids[0], after.ids[1], ...ids.slice(2)]);
    expect(after.faces).toEqual([faces[0], after.faces[1], ...faces.slice(2)]);
    expect(after.faces).toEqual(after.dealt);
  });
}, 240_000);

async function keysNight(choice: "stake" | "timeout" | "leave" | "interrupted" | "mouse release" | "Y while held") {
  const postCommit = choice === "mouse release" || choice === "Y while held";
  const tiedDeal = choice === "stake" || choice === "Y while held";
  type Wait = number | "leave" | "staked";
  await seatedInWrapper(async (page, game) => {
    const navigations: string[] = [];
    page.on("framenavigated", frame => navigations.push(frame.url()));
    // Opening the spare tab can itself blur the game. Only observe the later, deliberate switch.
    const other = choice === "interrupted" || postCommit ? await page.context().newPage() : null;
    if (other) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false });
      await page.bringToFront();
    }
    const observe = await game.evaluateHandle(() => {
      const v = (window as unknown as Desktop).vrPoker;
      let blurred = false, keys = 0, stakes = 0, ties = 0, losses = 0;
      let kept = 0, left = 0, watchLeave = 0, paidAgain = 0;
      let won = 0, lateUp = false;
      let releases = 0, stakeMoves = 0;
      const payouts: (readonly string[])[] = [];
      const contributions: [string, number][] = [];
      window.addEventListener("pointerup", e => {
        if (e.isTrusted && e.target === document.getElementById("view")) {
          releases++;
          if (blurred) lateUp = true;
        }
      });
      window.addEventListener("blur", e => { if (e.isTrusted) blurred = true; });
      window.addEventListener("keydown", e => { if (e.isTrusted && e.code === "KeyY") keys++; });
      return (quiet: Wait) => {
        const previous = v.state().game.stepNumber;
        for (let i = 1; i <= 8000; i++) {
          const w = v.step(1), a = w.game.view!, p = w.game.pending;
          const deck = w.things.list.filter(t => t.kind === "card");
          const rings = w.things.list.filter(t => t.kind === "keys");
          if (rings.length !== 1 || w.hands.autoplay || !v.seated() || deck.length !== 52 || new Set(deck.map(t => t.id)).size !== 52 ||
              new Set(deck.map(t => t.data.rank + ":" + t.data.suit)).size !== 52 ||
              Object.values(a.seats).reduce((sum, seat) => sum + seat.dollars, a.potDollars) !== 800 || a.totalDollars !== 800)
            throw Error("Lost live seat, cards or money at " + w.tick);
          for (const e of w.game.happenings) {
            if (e.kind === "keys_staked") stakes++;
            if (e.kind === "keys_hand_tied") ties++;
            if (e.kind === "keys_lost") losses++;
            if (e.kind === "keys_won") won += e.dollars;
            if (e.kind === "keys_matched") contributions.push([e.man, e.dollars]);
            if (stakes && e.kind === "pot_pushed") payouts.push(e.to);
            if (e.kind === "keys_kept") kept++;
            if (e.kind === "player_left") left++;
            if (a.nightNumber === 2 && e.kind === "ante_paid" && e.seat === "You") paidAgain++;
            if (e.kind === "move_refused") throw Error("Refused move at " + w.tick);
          }
          if (w.hands.presses.includes("watch.leave")) watchLeave++;
          for (const move of w.hands.moves) if (move.do === "stake_keys") stakeMoves++;
          const stop = quiet === "staked" ? stakes > 0 : quiet === "leave" ? a.nightOver :
            quiet ? i === quiet : p?.actor === "You" && w.game.stepNumber !== previous;
          if (w.game.over || stop) {
            return { prompt: p?.what, night: a.nightNumber, hand: a.handNumber, cash: a.seats.You.dollars, pot: a.potDollars,
              hasKeys: a.player.hasKeys, over: w.game.over, reason: a.nightEndReason, nights: w.talk.memory.nightsPlayed,
              tick: w.tick, matches: contributions.length, kept, left, watchLeave, paidAgain, watch: w.ui.watchUp, help: w.ui.helpOpen,
              releases, stakeMoves, contributions, payouts, cards: a.seats.You.cards,
              ring: [rings[0].id, rings[0].owner, rings[0].where, rings[0].heldBy], grips: [w.hands.left.holds, w.hands.right.holds],
              focused: document.hasFocus(), blurred, keys, stakes, ties, losses, won, lateUp, at: rings[0].p };
          }
        }
        throw Error("No next decision or farewell");
      };
    });
    const next = (quiet: Wait = 0) => observe.evaluate((step, n) => step(n), quiet);
    // Deals from page.bust, with ordinary page controls and no imposed result.
    const prompt = { a: "ante", b: "turn", d: "draw", s: "show" };
    const hands = tiedDeal ? ["abdbbs", "abbdbbs", "ads"] : ["abbdbbs", "abbdbbs"];
    for (const [i, hand] of hands.entries()) {
      for (const key of hand) {
        const at = await next();
        expect(at).toMatchObject({ hand: i + 1, prompt: prompt[key as keyof typeof prompt] });
        if (key === "a") expect(at.cash).toBe((tiedDeal ? [200, 110, 10] : [200, 100])[i]);
        await page.keyboard.press(key);
      }
    }
    const offer = { prompt: "stake_keys", cash: 0, hasKeys: true, stakes: 0, keys: 0 };
    const start = await next();
    expect(start).toMatchObject(offer);
    const home = { ring: ["keys", "You", "table", null], grips: [null, null], hasKeys: true };
    const deadline = start.tick + config.game.keysHoldSeconds * config.clock.tickHz;
    if (other) {
      const box = (await game.locator("#view").boundingBox())!;
      const aim = async (p: typeof start.at) => {
        const [x, y] = await game.evaluate(p => (window as unknown as Desktop).vrPoker.mouseAt(p)!, p);
        await page.mouse.move(box.x + (1 + x) * box.width / 2, box.y + (1 - y) * box.height / 2, { steps: 5 });
      };
      await aim(start.at);
      await next(20);
      await page.mouse.down();
      expect((await next(92)).grips).toEqual(["keys", null]);
      await aim([0, config.seat.tableHeightM, 0.1]);
      const held = { ...offer, grips: ["keys", null], matches: 0, pot: 0 };
      const carried = await next(135);
      expect(carried).toMatchObject({ ...held, focused: true, blurred: false, lateUp: false });
      expect(Math.hypot(carried.at[0], carried.at[2])).toBeLessThan(0.16);
      if (postCommit) {
        // Stop on the actual stake tick, not on a delay measured from the gesture.
        const byKey = choice === "Y while held";
        if (byKey) await page.keyboard.press("y");
        else await page.mouse.up();
        const committed = { prompt: "match_keys", stakes: 1, stakeMoves: 1, matches: 0, pot: 0, hasKeys: false,
          keys: byKey ? 1 : 0, releases: byKey ? 0 : 1 };
        expect(await next("staked")).toMatchObject({ ...committed, focused: true, blurred: false, lateUp: false });
        await other.bringToFront();
        expect(await next(12)).toMatchObject({ ...committed, blurred: true, focused: false });
        await page.bringToFront();
        if (byKey) await page.mouse.up();
        await page.keyboard.press("y");
        const once = { night: 1, hand: start.hand, stakes: 1, stakeMoves: 1, releases: 1, lateUp: byKey,
          contributions: [["Donnie", 50], ["Vince", 50], ["Sal", 50]] };
        const draw = { ...once, prompt: "draw", pot: 150, cash: 0, payouts: [], grips: [null, null], hasKeys: false };
        const first = await next();
        expect(first).toMatchObject({ ...draw, focused: true, keys: committed.keys + 1 });
        await page.keyboard.press("y");
        expect(await next(90)).toMatchObject({ ...draw, keys: committed.keys + 2, cards: first.cards });
        const show = async () => {
          await page.keyboard.press("d");
          expect((await next()).prompt).toBe("show");
          await page.keyboard.press("s");
        };
        await show();
        if (tiedDeal) {
          const redeal = await next();
          expect(redeal).toMatchObject({ ...draw, ties: 1 });
          expect(redeal.cards).not.toEqual(first.cards);
          await show();
        }
        const result = await next();
        expect(result).toMatchObject({ ...once, hand: 4, payouts: [[tiedDeal ? "Sal" : "You"]] });
        if (tiedDeal) expect(result).toMatchObject({ over: true, losses: 1, reason: "lost_keys_hand", cash: 0 });
        else expect(result).toMatchObject({ ...home, prompt: "ante", won: 150, cash: 150 });
        expect(navigations).toEqual([]);
        return;
      }
      // Before commitment the same late release must not stake the ring.
      await other.bringToFront();
      expect(await next(100)).toMatchObject({ ...held, blurred: true, focused: false });
      await page.bringToFront();
      await page.mouse.up();
      await page.mouse.move(box.x + 8, box.y + 8);
      expect(await next(240)).toMatchObject({ ...held, focused: true, lateUp: true, at: carried.at });
      await page.keyboard.press("y");
      const once = { night: 1, nights: 0, keys: 1, stakes: 1, matches: 3 };
      expect(await next()).toMatchObject({ ...once, prompt: "draw", cash: 0, pot: 150, hasKeys: false, grips: [null, null] });
      await page.keyboard.press("d");
      expect((await next()).prompt).toBe("show");
      await page.keyboard.press("s");
      expect(await next()).toMatchObject({ ...once, ...home, prompt: "ante", hand: 4, won: 150, cash: 150, at: start.at });
      await page.keyboard.press("a");
      expect(await next()).toMatchObject({ ...once, ...home, prompt: "turn", hand: 4, cash: 140 });
      expect(navigations).toEqual([]);
      return;
    }
    if (choice === "timeout") {
      await page.mouse.click(100, 24);
      const half = Math.floor((deadline - start.tick) / 2);
      expect(await next(half)).toMatchObject({ ...offer, blurred: true, focused: false });
      expect(await page.evaluate(() => document.hasFocus() && document.activeElement === document.body)).toBe(true);
      await page.evaluate(() => window.addEventListener("keydown", e => {
        if (e.isTrusted && e.code === "KeyY") document.body.dataset.outsideY = "yes";
      }, { once: true }));
      await page.keyboard.press("y");
      expect(await page.evaluate(() => document.body.dataset.outsideY)).toBe("yes");
      expect(await next(deadline - start.tick - half - 1)).toMatchObject({ ...offer, tick: deadline - 1, kept: 0, focused: false });
      expect(await next(1)).toMatchObject({ ...home, tick: deadline, kept: 1, reason: "kept_keys", over: false });
    } else if (choice === "leave") {
      await page.keyboard.press("w");
      expect(await next(160)).toMatchObject({ ...offer, watch: true });
      await page.keyboard.press("h");
      expect(await next(160)).toMatchObject({ ...offer, help: true });
      await page.keyboard.down("l");
      const leave = await next("leave");
      await page.keyboard.up("l");
      expect(leave.tick).toBeLessThan(deadline);
      expect(leave).toMatchObject({ ...home, reason: "left", watchLeave: 1, left: 1, over: false });
    } else {
      const box = (await game.locator("#view").boundingBox())!;
      await page.mouse.click(100, 24);
      await page.keyboard.press("y");
      expect(await next(180)).toMatchObject({ ...offer, blurred: true, focused: false });
      await page.mouse.click(box.x + 8, box.y + 8);
      expect(await next(15)).toMatchObject({ ...offer, focused: true });
      await page.keyboard.press("y");
      for (const ties of [0, 1]) {
        expect(await next()).toMatchObject({ prompt: "draw", hasKeys: false, stakes: 1, keys: 1, pot: 150, ties });
        await page.keyboard.press("d");
        expect((await next()).prompt).toBe("show");
        await page.keyboard.press("s");
      }
    }
    const end = await next();
    if (tiedDeal) {
      expect(end).toMatchObject({ over: true, reason: "lost_keys_hand", stakes: 1, losses: 1, cash: 0, nights: 1 });
    } else {
      const leaving = choice === "leave";
      expect(end).toMatchObject({ ...home, over: true, reason: leaving ? "left" : "kept_keys", cash: 0, nights: 1,
        stakes: 0, matches: 0, losses: 0, keys: 0, kept: leaving ? 0 : 1, left: leaving ? 1 : 0, watchLeave: leaving ? 1 : 0 });
    }
    await game.waitForFunction(() => document.body.dataset.page === "first" && !(window as unknown as Desktop).vrPoker.seated());
    await game.evaluate(() => void (window as unknown as Desktop).vrPoker.step(0));
    const sit = (await game.locator("#sit").boundingBox())!;
    await page.mouse.click(sit.x + sit.width / 2, sit.y + sit.height / 2);
    await game.waitForFunction(() => (window as unknown as Desktop).vrPoker.seated());
    expect(await next()).toMatchObject({ ...home, night: 2, hand: 1, prompt: "ante", cash: 200, nights: 1, watch: false, help: false });
    await page.keyboard.press("a");
    expect(await next()).toMatchObject({ prompt: "turn", cash: 190, stakes: tiedDeal ? 1 : 0, paidAgain: 1 });
    expect(navigations).toEqual([]);
  }, tiedDeal ? 38139 : choice === "interrupted" || postCommit ? 96 : 5);
}

it("Y outside the keys offer cannot stake; one click back lets Y stake once, then Sit down starts a fresh night",
  () => keysNight("stake"), 300_000);
it("the keys offer runs its full clock despite Y in the wrapper, then keeps the keys", () => keysNight("timeout"), 300_000);
it("wrist Leave during the keys offer ends early without a stake or a timeout", () => keysNight("leave"), 300_000);
it("tabbing away with the ring over the line needs a fresh stake; a win restores the keys that night", () => keysNight("interrupted"), 300_000);
it.each(["mouse release", "Y while held"] as const)("blur after staking by %s: repeated Y cannot re-stake, skip a draw or split the pot",
  choice => keysNight(choice), 300_000);

it("tab away holding money: the stack stays on this side until a fresh drag; a real up still puts it down", async () => {
  const port = await freePort();
  const server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false });
  await server.listen();
  const opened = await launch({ width: 1280, height: 720 });
  const page: BrowserPage = opened.page;
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(String(e)));
  try {
    const other = await page.context().newPage();
    const cdp = await page.context().newCDPSession(page);
    await page.goto(`http://127.0.0.1:${port}/?seed=2&w=384&h=216`);
    await page.waitForFunction(() => (window as unknown as Desktop).vrPoker?.ready);
    await cdp.send("Emulation.setFocusEmulationEnabled", { enabled: false });
    await page.bringToFront();
    await page.click("#sit");
    await page.waitForFunction(() => (window as unknown as Desktop).vrPoker.seated());
    const until = (what: string) => page.evaluate(want => {
      const v = (window as unknown as Desktop).vrPoker;
      for (let i = 0; i < 400; i++) {
        const pending = v.step(30).game.pending;
        if (pending?.actor === "You" && pending.what === want) return;
      }
      throw new Error("Did not reach player's " + want);
    }, what);
    await until("ante");
    await page.keyboard.press("a");
    await until("turn");
    const at = await page.evaluate(() => {
      const v = (window as unknown as Desktop).vrPoker;
      const stack = v.state().things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
        .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0]!;
      const [x, y] = v.mouseAt(stack.p)!;
      const box = document.getElementById("view")!.getBoundingClientRect();
      window.addEventListener("blur", e => { if (e.isTrusted) document.body.dataset.blurred = "yes"; });
      window.addEventListener("pointerdown", e => { document.body.dataset.pointer = String(e.pointerId); });
      return { id: stack.id, x: box.left + (x + 1) * box.width / 2, y: box.top + (1 - y) * box.height / 2 };
    });
    const step = (ticks: number) => page.evaluate(({ id, ticks }) => {
      const v = (window as unknown as Desktop).vrPoker;
      let w = v.state();
      let transactions = 0;
      for (let i = 0; i < ticks; i++) {
        w = v.step(1);
        transactions += w.shop!.spends.length + w.shop!.orders.length + w.shop!.bought.length;
      }
      return { grips: [w.hands.left.holds, w.hands.right.holds], position: w.things.list.find(t => t.id === id)!.p,
        actor: w.game.pending?.actor, pot: w.game.view!.potStacks, money: w.game.view!.totalDollars, transactions,
        saved: localStorage.getItem("vr-poker.memory") };
    }, { id: at.id, ticks });
    await page.mouse.move(at.x, at.y);
    await step(30);
    await page.mouse.down();
    const held = await step(140);
    expect(held).toMatchObject({ grips: [at.id, null], actor: "You", pot: 4, money: 800, transactions: 0, saved: null });
    await other.bringToFront();
    await page.waitForFunction(() => document.body.dataset.blurred === "yes", null, { polling: 50, timeout: 5000 });
    await page.bringToFront();
    // Even if a late up *does* arrive here it is not a lay-down.
    await page.mouse.up();
    await page.mouse.move(640, 310);
    expect(await step(300)).toEqual(held);
    // Separately exercise each fallback without any blur. Inject only
    // the missing event; use the real browser for the down and late up.
    for (const type of ["pointercancel", "lostpointercapture", "pointermove"]) {
      await page.mouse.move(at.x, at.y);
      await page.mouse.down();
      const before = await step(60);
      await page.evaluate(type => {
        document.getElementById("view")!.dispatchEvent(new PointerEvent(type, {
          pointerId: Number(document.body.dataset.pointer), buttons: 0, clientX: 640, clientY: 310,
        }));
      }, type);
      await page.mouse.up();
      await page.mouse.move(640, 310);
      expect(await step(150), type).toEqual(before);
    }
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x + 35, at.y);
    const carried = await step(120);
    expect(carried.grips).toEqual(held.grips);
    expect(carried.position).not.toEqual(held.position);
    // Release is a real play. W/H can wait for its fingers, but that request must
    // not outlive the tab losing focus just because the pointer is already up.
    const releaseAndAsk = async (switchTab: boolean) => {
      await page.evaluate(() => { delete document.body.dataset.blurred; });
      await page.mouse.up();
      await page.keyboard.press("w");
      await page.keyboard.press("h");
      if (switchTab) {
        await other.bringToFront();
        await page.waitForFunction(() => document.body.dataset.blurred === "yes", null, { polling: 50, timeout: 5000 });
        await page.bringToFront();
      }
      const after = await step(180);
      expect(after).toMatchObject({ grips: [null, null], actor: "You", pot: 4, money: 800, transactions: 0, saved: null });
      expect(await page.evaluate(() => {
        const w = (window as unknown as Desktop).vrPoker.state();
        return [w.ui.watchUp, w.ui.helpOpen];
      })).toEqual([!switchTab, !switchTab]);
    };
    await releaseAndAsk(true);
    // Without a second blur the same two keys, sent in the release tick, work
    // on the first try. Normal loss of pointer capture must not cancel them.
    const again = await page.evaluate(id => {
      const v = (window as unknown as Desktop).vrPoker;
      const [x, y] = v.mouseAt(v.state().things.list.find(t => t.id === id)!.p)!;
      const box = document.getElementById("view")!.getBoundingClientRect();
      return { x: box.left + (x + 1) * box.width / 2, y: box.top + (1 - y) * box.height / 2 };
    }, at.id);
    await page.mouse.move(again.x, again.y);
    await step(40);
    await page.mouse.down();
    expect((await step(100)).grips).toEqual(held.grips);
    await releaseAndAsk(false);
    expect(errors).toEqual([]);
  } finally {
    await opened.close();
    await server.close();
  }
}, 240_000);
