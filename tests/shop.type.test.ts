// The card's two faces (src/shop/type.ts, src/shop/type/README.md): the lead's B1845 (6). "One open-licence
// typewriter face for the print and one open-licence pen face for the corrected prices, in src/shop with each
// licence's text beside it. Rows first: the card's first draw waits for both faces, and the built page asks no
// other host for them."
//
// A pin moved, with its reason: the row "no face of the device anywhere in the shop" counts the strings under
// src/shop that ask a canvas for type, so that it cannot pass by finding none. There were 16 and it held "more
// than 15". The words of the tonic's drawn label were taken out of its picture (no print under the bar inside a
// picture: tests/shop.print), which was one of the 16. It holds "more than 14" now: the 15 that are left.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { createShopEngine } from "../src/shop";
import { buildShopScene } from "../src/shop/draw3d";
import { shopSystem } from "../src/shop/system";
import { loadShopFaces, PEN, SHOP_FACES, shopFacesFailed, shopFacesIn, TYPEWRITER, type FaceScope } from "../src/shop/type";
import { withTable } from "./shop.things-helper";

const TYPE_DIR = resolve(__dirname, "../src/shop/type");
const SHOP_DIR = resolve(__dirname, "../src/shop");

/** A page whose faces come in when the test says so. */
const page = (): { scope: FaceScope; asked: { family: string; source: string; weight?: string; style?: string }[]; added: unknown[]; arrive: () => void; fail: (why: string) => void } => {
  const asked: { family: string; source: string; weight?: string; style?: string }[] = [];
  const added: unknown[] = [];
  const settle: { yes: () => void; no: (e: Error) => void }[] = [];
  class Face {
    constructor(family: string, source: string, descriptors?: { weight?: string; style?: string }) {
      asked.push({ family, source, ...descriptors });
    }
    load(): Promise<unknown> {
      return new Promise<unknown>((yes, no) => settle.push({ yes: () => yes(this), no }));
    }
  }
  return {
    scope: { FontFace: Face, document: { fonts: { add: (face: unknown) => added.push(face) } } },
    asked,
    added,
    arrive: () => settle.forEach((s) => s.yes()),
    fail: (why: string) => settle.forEach((s) => s.no(new Error(why))),
  };
};

/** A canvas that counts the words asked of it. */
const canvasOf = (w: number, h: number): { canvas: HTMLCanvasElement; words: string[]; fonts: Set<string> } => {
  const words: string[] = [];
  const fonts = new Set<string>();
  const now: Record<string, unknown> = { font: "10px monospace" };
  const ctx = new Proxy(now, {
    get: (t, k: string) => {
      if (k === "fillText") return (text: string) => { words.push(text); fonts.add(t.font as string); };
      if (k === "measureText") return (text: string) => ({ width: text.length * 5 });
      if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop: () => undefined });
      return k in t ? t[k] : () => undefined;
    },
    set: (t, k: string, v) => { t[k] = v; return true; },
  });
  return { canvas: { width: w, height: h, getContext: () => ctx } as unknown as HTMLCanvasElement, words, fonts };
};

const openCard = (): { draw: () => void; drawn: () => number; words: string[]; fonts: Set<string> } => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier: "rough", standIn: vi.fn() } as unknown as Stage;
  let kept!: ReturnType<typeof canvasOf>;
  const drawer = withTable(buildShopScene(stage, { config } as unknown as Ctx, { createCanvas: (w, h) => (kept = canvasOf(w, h)).canvas }));
  const world: World = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.things.list.push({ id: "house_card.0", kind: "house_card", p: [0.055, TABLE.feltY, 0.29], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} });
  const engine = createShopEngine({ config, startTick: 0 });
  engine.pickUpCard();
  let cursor = 0;
  let frame = 0;
  return {
    draw: () => {
      cursor = engine.syncWorld(world, cursor);
      frame += 1;
      drawer.draw(world, { frame, dt: 1 / 60, t: frame / 60, diagnostic: "none" } as unknown as FrameInfo, engine.menu, engine.availableDollars);
    },
    drawn: () => drawer.canvasRedrawCount,
    words: kept.words,
    fonts: kept.fonts,
  };
};

describe("the card's two faces travel with the game (B1845, 6)", () => {
  afterEach(async () => {
    // No page: nothing to wait for, as in every other test file.
    await loadShopFaces({}, true);
  });

  it("the card's first draw waits for both faces: nothing is drawn while they are on their way, and the first draw after they are in draws the card", async () => {
    const card = openCard();
    const p = page();
    const loading = loadShopFaces(p.scope, true);
    expect(shopFacesIn()).toBe(false);
    expect(p.asked.map((a) => a.family)).toEqual([SHOP_FACES.typewriter.family, SHOP_FACES.pen.family]);
    expect(p.added).toHaveLength(2);
    for (let i = 0; i < 5; i++) card.draw();
    expect([card.drawn(), card.words.length]).toEqual([0, 0]);
    p.arrive();
    await loading;
    expect([shopFacesIn(), shopFacesFailed()]).toEqual([true, null]);
    card.draw();
    expect(card.drawn()).toBe(1);
    expect(card.words).toContain("Buy it again");
    // Every word of the card is asked for in one of the two faces, by the family the page was given.
    expect(card.fonts.size).toBeGreaterThan(0);
    for (const font of card.fonts) expect(font.includes(`'${SHOP_FACES.typewriter.family}'`) || font.includes(`'${SHOP_FACES.pen.family}'`), font).toBe(true);
  });

  // THE LOBBY'S ONE FRAME (the lead's B8660 and B8920, Dec 16, 2026). Before "Sit down" a live night draws its first
  // view once (src/capture/api.ts: the frozen tick 0, drawn again only on a resize). BEFORE (MEASURED on d4f7eeb4c
  // by this row): the shop's build was done with the faces still on their way, the one frame showed the card with
  // nothing drawn on its face (0 draws, 0 words: a black rectangle on the page), and no later frame came.
  for (const [how, settle] of [["come in", (p: ReturnType<typeof page>) => p.arrive()], ["cannot be had", (p: ReturnType<typeof page>) => p.fail("no such file")]] as const) {
    it(`the lobby's one frame: the shop is not built while the faces are on their way; they ${how}, it is built, and the first frame drawn after shows the card with its face drawn`, async () => {
      const made: ReturnType<typeof canvasOf>[] = [];
      vi.stubGlobal("document", { createElement: () => { const c = canvasOf(512, 337); made.push(c); return c.canvas; } });
      try {
        await import("../src/shop/draw3d");
        const p = page();
        const loading = loadShopFaces(p.scope, true);
        const scene = new THREE.Scene();
        const root = new THREE.Group();
        scene.add(root);
        const stage = { scene, root, tier: "rough", standIn: vi.fn() } as unknown as Stage;
        const sys = shopSystem({ config });
        let built = false;
        const building = Promise.resolve(sys.build!(stage, { config } as unknown as Ctx)).then(() => { built = true; });
        // Turns of the page's own queue, many more than the build needs with the faces in: it is still not built.
        for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
        expect(built, "built while the faces are on their way").toBe(false);
        settle(p);
        await loading;
        await building;
        expect(built).toBe(true);
        expect(shopFacesIn()).toBe(true);
        // The lobby's one frame: the night's first tick, the card lying on the felt.
        const world: World = emptyWorld(config, config.seed, "live", "hand.before-draw");
        world.things.list.push({ id: "house_card.0", kind: "house_card", p: [0.055, TABLE.feltY, 0.29], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: {} });
        sys.draw!(world, { frame: 1, dt: 1 / 60, t: 0, diagnostic: "none" } as unknown as FrameInfo);
        const card = root.getObjectByName("shop.house-card.lit") as THREE.Mesh | undefined;
        const words = made.flatMap((c) => c.words);
        expect(words.length, "words drawn on the card's face by the one frame").toBeGreaterThan(0);
        expect(card?.visible, "the card is shown").toBe(true);
        sys.dispose?.();
      } finally {
        vi.unstubAllGlobals();
      }
    });
  }

  it("a face that cannot be had does not hold the card back for good: the card is drawn in the device's type and the reason is kept", async () => {
    const card = openCard();
    const p = page();
    const loading = loadShopFaces(p.scope, true);
    card.draw();
    expect(card.drawn()).toBe(0);
    p.fail("no such file");
    await loading;
    expect([shopFacesIn(), shopFacesFailed()]).toEqual([true, "no such file"]);
    card.draw();
    expect(card.drawn()).toBe(1);
  });

  it("the page is asked for each face as the drawer names it: the typewriter's bold and upright, the pen's bold and italic, so the browser neither thickens nor slants a file", () => {
    const p = page();
    void loadShopFaces(p.scope, true);
    expect(p.asked.map((a) => [a.family, a.weight, a.style])).toEqual([["Shop Typewriter", "bold", "normal"], ["Shop Pen", "bold", "italic"]]);
    expect(TYPEWRITER.startsWith("'Shop Typewriter'")).toBe(true);
    expect(PEN.startsWith("'Shop Pen'")).toBe(true);
    const drawer = readFileSync(resolve(SHOP_DIR, "draw3d.ts"), "utf8");
    const asks = [...drawer.matchAll(/ctx\.font = `([^`]*)`/g)].map((m) => m[1]);
    expect(asks.length).toBeGreaterThan(10);
    for (const ask of asks) {
      const pen = ask.includes("${PEN}");
      expect(pen || ask.includes("${TYPEWRITER}"), ask).toBe(true);
      expect(ask.startsWith(pen ? "bold italic " : "bold $"), ask).toBe(true);
    }
  });

  it("the built page asks no other host for a face: both are files of the shop's own folder, and no file of the shop names a host for type", () => {
    for (const face of [SHOP_FACES.typewriter, SHOP_FACES.pen]) {
      expect(/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(face.url), face.url).toBe(false);
      expect(/^(?:\/|\.\/|data:font\/)/.test(face.url), face.url).toBe(true);
    }
    const p = page();
    void loadShopFaces(p.scope, true);
    expect(p.asked.map((a) => a.source)).toEqual([SHOP_FACES.typewriter, SHOP_FACES.pen].map((f) => `url(${JSON.stringify(f.url)})`));
    const source = readFileSync(resolve(SHOP_DIR, "type.ts"), "utf8");
    expect([...source.matchAll(/from "([^"]+\.ttf\?url)"/g)].map((m) => m[1])).toEqual(["./type/Lekton-Bold.ttf?url", "./type/PermanentMarker-Regular.ttf?url"]);
    const hosts = readdirSync(SHOP_DIR).filter((f) => f.endsWith(".ts")).flatMap((f) => (/fonts\.g(?:oogleapis|static)\.com|@import|@font-face|\.woff2?\b/.test(readFileSync(resolve(SHOP_DIR, f), "utf8")) ? [f] : []));
    expect(hosts).toEqual([]);
  });

  it("no face of the device anywhere in the shop (B1871, 3): every type asked for under src/shop is one of the two bundled families and no other family is named", () => {
    expect([TYPEWRITER, PEN]).toEqual(["'Shop Typewriter'", "'Shop Pen'"]);
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(resolve(dir, e.name)) : e.name.endsWith(".ts") ? [resolve(dir, e.name)] : []));
    const sources = files(SHOP_DIR);
    expect(sources.length).toBeGreaterThan(20);
    const named: string[] = [];
    const bare: string[] = [];
    let asks = 0;
    for (const file of sources) {
      // The code alone: a comment may speak of a face.
      const code = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");
      const name = file.slice(SHOP_DIR.length + 1);
      for (const m of code.matchAll(/\b(Courier(?: New)?|monospace|sans-serif|serif|Georgia|Arial|Helvetica|Times(?: New Roman)?|Verdana|Tahoma|Menlo|Consolas|system-ui|ui-monospace|cursive|fantasy)\b/gi)) named.push(`${name}: ${m[1]}`);
      // Every string that asks a canvas for type (a size in px, then a family) names it by one of the two constants.
      for (const m of code.matchAll(/(["'`])((?:(?!\1)[^\n])*px (?:(?!\1)[^\n])*)\1/g)) {
        asks += 1;
        if (!m[2].includes("${TYPEWRITER}") && !m[2].includes("${PEN}")) bare.push(`${name}: ${m[2]}`);
      }
    }
    expect(named).toEqual([]);
    expect(bare).toEqual([]);
    expect(asks).toBeGreaterThan(14);
  });

  it("each face's file is the one its makers gave out, with its licence's text beside it", () => {
    const sha = (file: string): string => createHash("sha256").update(readFileSync(resolve(TYPE_DIR, file))).digest("hex");
    const readme = readFileSync(resolve(TYPE_DIR, "README.md"), "utf8");
    const files: [string, number, string, RegExp][] = [
      ["Lekton-Bold.ttf", 113684, "Lekton-OFL.txt", /SIL OPEN FONT LICENSE Version 1\.1/],
      ["PermanentMarker-Regular.ttf", 74632, "PermanentMarker-LICENSE.txt", /Apache License\s+Version 2\.0/],
    ];
    for (const [file, bytes, licence, words] of files) {
      expect(statSync(resolve(TYPE_DIR, file)).size, file).toBe(bytes);
      expect(readme.includes(sha(file)), `${file}: its sha256 in the README`).toBe(true);
      expect(existsSync(resolve(TYPE_DIR, licence)), licence).toBe(true);
      expect(words.test(readFileSync(resolve(TYPE_DIR, licence), "utf8")), licence).toBe(true);
    }
    expect(readdirSync(TYPE_DIR).sort()).toEqual(["Lekton-Bold.ttf", "Lekton-OFL.txt", "PermanentMarker-LICENSE.txt", "PermanentMarker-Regular.ttf", "README.md"]);
  });
});
