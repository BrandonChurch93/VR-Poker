// The whole-game join's own row (kit/notes/whole_game_join.md; the lead's ruling B1488 (3), Dec 6, 2026): the
// page's console over the seat's first frames holds no shader error, on the plain page on both tiers and in the
// emulated headset.
//
// Why it stands: on 45b59091 the cards' fragment shader did not compile ("'uHeldCardFillYou' : redefinition",
// then "useProgram: program not valid" on every frame after it) and no row of the join's own read the console;
// tests/engine.headset.test.ts fell on it, 3 of 7 rows, in the packer's whole test and on the joiner's machine.
// A shader that does not compile draws nothing with its material, and the page still runs.
// tests/room.shaders.test.ts (the light's builder's) already compiles and links the room's programs on the plain
// page; this row reads what the page itself says while it draws from the seat, with every unit's materials in
// the frame, and reads it in the emulated headset too, where no other row of the join's stood.
//
// What is read: every line the page writes to its console while the frames are drawn. A line with
// "Shader Error", "program not valid" or "VALIDATE_STATUS" is a fault. The frames: the first 20 on rough and the
// first 3 on film (a film still from the seat costs seconds in software, and a shader that does not compile
// says so on the first frame its material is drawn) of the seat's own view ("eyes") of two takes, hand.ante (the take the headset's rows sit down in) and hand.before-draw (the
// player holds his cards); in the emulated headset, the first 20 frames of two eyes after "Sit down" on hand.ante.
// THE EMULATOR IS NOT A HEADSET: what a real Quest 3 compiles stays UNKNOWN.
//
// Opens the page (headless Chromium), so the file is in the `browser` list of vite.config.ts.
import { afterAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helper command
import { freePort, openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import type { Pose, Quat } from "../src/core/world";

const FAULT = /Shader Error|program not valid|VALIDATE_STATUS/;
const FRAMES = 20;
/** On film a still from the seat costs seconds in software; a shader that does not compile says so on the first frame its material is drawn. */
const FRAMES_OF = { rough: FRAMES, film: 3 } as const;
const TAKES = ["hand.ante", "hand.before-draw"] as const;

/** The console's faults, and the first of them cut short for the row's message. */
const faultsOf = (lines: string[]) => {
  const faults = lines.filter((line) => FAULT.test(line));
  const first = faults.length ? faults[0].replace(/\s+/g, " ").slice(0, 400) : "";
  const named = lines.map((line) => /ERROR: \d+:\d+: .*/.exec(line)?.[0]).filter((x): x is string => !!x);
  return { faults, first, named: [...new Set(named)].slice(0, 6) };
};

describe("the page's console over the seat's first frames holds no shader error (B1488 (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`the plain page, ${tier}: the first ${FRAMES_OF[tier]} frames from the seat of ${TAKES.join(" and ")} write 0 shader faults`, async () => {
      const began = Date.now();
      const { page, consoleLines, close } = (await openPage({ width: 320, height: 180, tier, seed: config.seed, query: { preset: TAKES[0] } })) as {
        page: BrowserPage;
        consoleLines: string[];
        close(): Promise<void>;
      };
      try {
        const drawn = await page.evaluate(
          async ({ seed, takes, frames }: { seed: number; takes: readonly string[]; frames: number }) => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const game = (window as any).vrPoker;
            let count = 0;
            for (const take of takes) {
              const made = await game.makeTake({ preset: take, seed });
              await game.loadTake(made.text);
              for (let frame = 0; frame < frames; frame++) {
                game.still("eyes", frame);
                count++;
              }
            }
            return count;
            /* eslint-enable @typescript-eslint/no-explicit-any */
          },
          { seed: config.seed, takes: TAKES, frames: FRAMES_OF[tier] },
        );
        const r = faultsOf(consoleLines);
        console.log(`MEASURED plain page, ${tier}: ${drawn} frames drawn from the seat in ${Date.now() - began} ms with the page's start, ${consoleLines.length} console lines, ${r.faults.length} shader faults${r.named.length ? `; the compiler's lines: ${r.named.join(" | ")}` : ""}`);
        expect(drawn).toBe(FRAMES_OF[tier] * TAKES.length);
        expect(r.faults.length, `shader faults on the plain page's console (${tier}); the first: ${r.first}; the compiler's lines: ${r.named.join(" | ")}`).toBe(0);
      } finally {
        await close();
      }
    }, 300000);
  }
});

// THE CARDS, HELD AND ON THE FELT (the lead's ruling B1608 (3), Dec 6, 2026). On next12 and next13 two units each
// declared `uHeldCardFillYou` in the cards' fragment shader, the shader did not compile, and the cards did not
// draw; no row asked it of the whole game at a tick with cards in the player's hand. The rows above read
// hand.before-draw's first frames, where the player holds no card yet (MEASURED on a06ad906: `cardHeldSeat` 4
// counts 0 of 52 there). This row reads the whole game's page from the seat on both tiers at frame 1470 of
// hand.whole (tick 5018 with the config's seed: MEASURED on a06ad906, 5 cards held by the player, 10 by the
// men, 37 by none, the deck and the cards down on the felt) and asks: 0 console lines with a shader fault; the
// mesh named "every card" in sight, asked to draw, its material's program linked; at least one card held by the
// player and one held by none; and the cards are IN THE PICTURE: with that mesh's colour not written, more than
// 1,000 px of the 320x180 picture change by more than 24 levels (MEASURED at 320x180 on 75ce4498: 1,955 px on
// rough and 1,986 on film; at 1280x720 on a06ad906: 30,607 and 31,076, 0 between two plain draws of the one tick).
const HELD = { take: "hand.whole", frame: 1470, pxBar: 1000 } as const;

describe("the whole game's page at a tick with held cards: no shader error, and the cards are drawn (B1608 (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`the plain page, ${tier}: at frame ${HELD.frame} of ${HELD.take} the console holds 0 shader faults and the mesh "every card" is drawn, held cards and cards on the felt`, async () => {
      const began = Date.now();
      const { page, consoleLines, close } = (await openPage({ width: 320, height: 180, tier, seed: config.seed, query: { preset: HELD.take } })) as {
        page: BrowserPage;
        consoleLines: string[];
        close(): Promise<void>;
      };
      try {
        const out = await page.evaluate(
          async ({ seed, take, frame }: { seed: number; take: string; frame: number }) => {
            /* eslint-disable @typescript-eslint/no-explicit-any */
            const game = (window as any).vrPoker;
            const made = await game.makeTake({ preset: take, seed });
            await game.loadTake(made.text);
            game.still("eyes", frame);
            let scene = (window as any).vrPokerWorld.lights.group;
            while (scene.parent) scene = scene.parent;
            const meshes: any[] = [];
            scene.traverse((o: any) => {
              if (o.isMesh && o.name === "every card") meshes.push(o);
            });
            if (meshes.length !== 1) return { meshes: meshes.length };
            const mesh = meshes[0];
            let renderer: any = null;
            let asked = 0;
            const own = mesh.onBeforeRender;
            mesh.onBeforeRender = function (this: any, r: any, ...rest: any[]) {
              renderer = r;
              asked++;
              return own.call(this, r, ...rest);
            };
            const plain: string = game.still("eyes", frame);
            mesh.onBeforeRender = own;
            let inSight = true;
            for (let p = mesh; p; p = p.parent) if (!p.visible) inSight = false;
            const held = mesh.geometry.getAttribute("cardHeldSeat");
            const seats = { you: 0, men: 0, none: 0 };
            for (let i = 0; i < mesh.count; i++) {
              const s = held ? held.getX(i) : -1;
              if (s > 3.5) seats.you++;
              else if (s > 0.5) seats.men++;
              else seats.none++;
            }
            const materials: any[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            const gl = renderer ? renderer.getContext() : null;
            const programs = materials.map((m) => {
              const p = renderer ? renderer.properties.get(m).currentProgram : null;
              return { material: String(m.name), linked: p && gl ? !!gl.getProgramParameter(p.program, gl.LINK_STATUS) : false };
            });
            const was = materials.map((m) => m.colorWrite);
            for (const m of materials) m.colorWrite = false;
            const off: string = game.still("eyes", frame);
            materials.forEach((m, i) => (m.colorWrite = was[i]));
            const pixels = async (url: string) => {
              const im = new Image();
              im.src = url;
              await im.decode();
              const c = document.createElement("canvas");
              c.width = im.width;
              c.height = im.height;
              const g = c.getContext("2d")!;
              g.drawImage(im, 0, 0);
              return g.getImageData(0, 0, im.width, im.height).data;
            };
            const a = await pixels(plain);
            const b = await pixels(off);
            let changed = 0;
            for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 24) changed++;
            return { meshes: 1, tick: game.state().tick as number, count: mesh.count as number, inSight, asked, seats, programs, changed };
            /* eslint-enable @typescript-eslint/no-explicit-any */
          },
          { seed: config.seed, take: HELD.take, frame: HELD.frame },
        );
        const r = faultsOf(consoleLines);
        console.log(`MEASURED held cards, ${tier}: ${HELD.take} frame ${HELD.frame}${"tick" in out ? ` (tick ${out.tick})` : ""} in ${Date.now() - began} ms with the page's start, ${consoleLines.length} console lines, ${r.faults.length} shader faults${r.named.length ? `; the compiler's lines: ${r.named.join(" | ")}` : ""}; ${JSON.stringify(out)}`);
        expect(r.faults.length, `shader faults on the plain page's console (${tier}) at a tick with held cards; the first: ${r.first}; the compiler's lines: ${r.named.join(" | ")}`).toBe(0);
        expect(out.meshes, 'one mesh named "every card" in the scene').toBe(1);
        if (!("seats" in out) || !out.seats) throw new Error('the mesh named "every card" was not read');
        expect(out.inSight, '"every card" is in sight up its tree').toBe(true);
        expect(out.asked, '"every card" was asked to draw in the frame').toBeGreaterThan(0);
        expect(out.seats.you, "cards held by the player at this tick").toBeGreaterThan(0);
        expect(out.seats.none, "cards held by none (on the felt) at this tick").toBeGreaterThan(0);
        expect(out.programs.length).toBeGreaterThan(0);
        for (const p of out.programs) expect(p.linked, `the program of ${p.material} is linked`).toBe(true);
        expect(out.changed, `px of the 320x180 picture that change by more than 24 levels when "every card" writes no colour`).toBeGreaterThan(HELD.pxBar);
      } finally {
        await close();
      }
    }, 300000);
  }
});

interface EmulatedPage {
  vrPoker: {
    ready: Promise<unknown>;
    seated(): boolean;
    headset: { state(): { on: boolean; presenting: boolean; seat: Pose | null; seated: number; head: Pose | null }; end(): Promise<unknown> };
  };
  vrPokerEmulator: {
    input(mode: string): void;
    setHead(pose: Pose): void;
    pump(frames?: number): number;
    play(ticks: number): { frames: number; lostTicks: number };
  };
}
const yaw = (degrees: number): Quat => [0, Math.sin((degrees * Math.PI) / 360), 0, Math.cos((degrees * Math.PI) / 360)];

describe("the emulated headset's console over the seat's first frames holds no shader error (B1488 (3); the emulator is not a headset)", () => {
  let server: ViteDevServer | null = null;
  let browser: Browser | null = null;
  afterAll(async () => {
    await browser?.close();
    await server?.close();
  });

  it(`in the emulated headset (rough, the canvas at 640x360): "Sit down" on ${TAKES[0]} and the first ${FRAMES} frames of two eyes write 0 shader faults`, async () => {
    const port = await freePort();
    server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] } });
    await server.listen();
    const opened = await launch({ width: 1280, height: 720 });
    browser = opened.browser as Browser;
    const page = opened.page as BrowserPage;
    const consoleLines = opened.consoleLines as string[];
    await page.goto(`http://127.0.0.1:${port}/?xr=emulator&preset=${TAKES[0]}&seed=${config.seed}&tier=rough&w=640&h=360`, { waitUntil: "load" });
    await page.waitForFunction(() => "vrPoker" in window && "vrPokerEmulator" in window, null, { timeout: 120000 });
    // Frames happen only when the test steps them: the page's start is stepped until it is ready.
    // The start loads the room's files, so it is given the clock as well as the steps: up to 240 s, a step every 50 ms.
    let ready = false;
    const startBy = Date.now() + 240000;
    while (!ready && Date.now() < startBy) {
      ready = await page.evaluate(async () => {
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return await Promise.race([(window as unknown as EmulatedPage).vrPoker.ready.then(() => true), new Promise<boolean>((r) => queueMicrotask(() => queueMicrotask(() => r(false))))]);
      });
      if (!ready) await new Promise<void>((r) => setTimeout(r, 50));
    }
    expect(ready, "the page is ready in the emulator").toBe(true);
    const head: Pose = { p: [0.2, 1.55, -0.3], q: yaw(30) };
    await page.evaluate((h: Pose) => {
      const e = (window as unknown as EmulatedPage).vrPokerEmulator;
      e.input("hand");
      e.setHead(h);
      e.pump(2);
    }, head);
    await page.click("#sit");
    let state = await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.headset.state());
    for (let i = 0; i < 400 && !(state.seat && state.head && (await page.evaluate(() => (window as unknown as EmulatedPage).vrPoker.seated()))); i++) {
      state = await page.evaluate(async () => {
        await new Promise<void>((r) => queueMicrotask(r));
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        return (window as unknown as EmulatedPage).vrPoker.headset.state();
      });
      await new Promise<void>((r) => setTimeout(r, 10));
    }
    expect(state.presenting, "the session presents").toBe(true);
    expect(state.seated, "the player is seated once").toBe(1);
    const played = await page.evaluate((frames: number) => (window as unknown as EmulatedPage).vrPokerEmulator.play(frames), FRAMES);
    const r = faultsOf(consoleLines);
    console.log(`MEASURED emulated headset, rough: ${played.frames} frames of two eyes after "Sit down", ${consoleLines.length} console lines, ${r.faults.length} shader faults${r.named.length ? `; the compiler's lines: ${r.named.join(" | ")}` : ""}`);
    expect(played.frames).toBe(FRAMES);
    expect(r.faults.length, `shader faults on the emulated headset's console; the first: ${r.first}; the compiler's lines: ${r.named.join(" | ")}`).toBe(0);
    await page.evaluate(async () => {
      const p = (window as unknown as EmulatedPage).vrPoker.headset.end();
      for (let i = 0; i < 50; i++) {
        (window as unknown as EmulatedPage).vrPokerEmulator.pump(1);
        await new Promise<void>((r) => queueMicrotask(r));
      }
      await p;
    });
  }, 600000);
});
