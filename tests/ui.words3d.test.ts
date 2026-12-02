// The words drawn in the room (kit/03-METHOD.md, Words in the world), looked at as pictures in the
// workspace's own browser: the real ui system is stepped by tick number on a test bench
// (src/ui/words3d.harness.ts) and the frame it draws is counted pixel by pixel. Nothing waits on wall
// time. The browser draws in software here, so this says what is drawn where, not how fast.
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createServer, type ViteDevServer } from "vite";
import * as THREE from "three";
import type { Browser, Page as BrowserPage } from "playwright-core";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { freePort } from "../tools/lib/page.mjs";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { LINES } from "../src/talk/data";
import { captionSize, capPxFor, helpCard } from "../src/ui/cards";
import { PRESS_HELP, PRESS_HOLD_LEAVE } from "../src/ui/system";
import { ui } from "../src/ui/tuning";
import type { BenchSpec, makeBench } from "../src/ui/words3d.harness";

type Shown = ReturnType<ReturnType<typeof makeBench>["show"]>;

let server: ViteDevServer;
let browser: Browser;
let page: BrowserPage;
let consoleLines: string[] = [];
const size = config.formats.preview;
// Set VRP_SHOTS=1 to keep the pictures under out/work/ for a look; nothing under out/work is committed.
const keep = process.env.VRP_SHOTS === "1";

const benchPage = `<!doctype html><html><body style="margin:0;background:#201810">
<canvas id="c" width="${size.width}" height="${size.height}"></canvas>
<script type="module">
import { makeBench } from "/src/ui/words3d.harness.ts";
window.bench = makeBench(document.getElementById("c"));
</script></body></html>`;

beforeAll(async () => {
  const port = await freePort();
  server = await createServer({ server: { port, strictPort: true, host: "127.0.0.1" }, logLevel: "silent", clearScreen: false });
  await server.listen();
  const opened = await launch({ width: size.width, height: size.height });
  browser = opened.browser;
  page = opened.page;
  consoleLines = opened.consoleLines;
  await page.route("**/bench.html", (route: { fulfill(r: object): Promise<void> }) => route.fulfill({ contentType: "text/html", body: benchPage }));
  await page.goto(`http://127.0.0.1:${port}/bench.html`, { waitUntil: "load" });
  await page.waitForFunction(() => "bench" in window);
}, 120000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

const show = async (spec: BenchSpec, name?: string): Promise<Shown> => {
  const got = (await page.evaluate((s) => (window as unknown as { bench: ReturnType<typeof makeBench> }).bench.show(s), spec)) as Shown;
  if (keep && name) {
    mkdirSync("out/work", { recursive: true });
    writeFileSync(`out/work/words3d-${name}.png`, Buffer.from(got.png.split(",")[1], "base64"));
  }
  return got;
};

const hz = clockNumbers().tickHz;
const MEN = ["Sal", "Vince", "Donnie"] as const;
/** For each man, the longest thing he says in the script: the widest caption he can make. */
const longLine = (man: string) => {
  const rows = LINES.filter((l) => l.kind === "line" && l.speaker === man);
  return rows.sort((a, b) => b.spoken.length - a.spoken.length || (a.id < b.id ? -1 : 1))[0];
};
const said = (man: string): NonNullable<BenchSpec["speaking"]> => [{ lineId: longLine(man).id, speaker: man as never, startTick: 0, endTick: 20 * hz }];
/** The head bowed a little, as a player's is with cards in his hand: the men's faces and his cards are both in the picture. */
const bowed = (yawDegrees = 0, pitchDegrees = -14): [number, number, number, number] =>
  new THREE.Quaternion().setFromEuler(new THREE.Euler((pitchDegrees * Math.PI) / 180, (yawDegrees * Math.PI) / 180, 0, "YXZ")).toArray() as [number, number, number, number];
const sheet = (got: Shown, name: string) => got.sheets.find((s) => s.name === name)!;
const inside = (got: Shown, name: string) => {
  const r = sheet(got, name).rect;
  return r.x0 >= 0 && r.y0 >= 0 && r.x1 <= got.size.width && r.y1 <= got.size.height;
};

describe("the words in the room, as drawn", () => {
  for (const man of MEN) {
    it(`${man}'s caption is in the picture, off every face and the cards, and tall enough`, async () => {
      const spec: BenchSpec = { speaking: said(man), cards: true, toTick: 5, headQ: bowed() };
      const bare = await show({ ...spec, hideWords: true });
      const got = await show(spec, `caption-${man}`);
      const drawn = got.sheets.filter((x) => x.visible);
      expect(drawn.length).toBe(1);
      expect(got.ui.captions.length).toBe(1);
      expect(got.ui.captions[0].place).not.toBeNull();
      expect(drawn[0].ahead).toBe(true);
      expect(inside(got, drawn[0].name)).toBe(true);
      // The frame has the same face and card pixels with the words as without: nothing is covered.
      expect(bare.facePixels).toBeGreaterThan(0);
      expect(bare.cardsPixels).toBeGreaterThan(0);
      expect(got.facePixels).toBe(bare.facePixels);
      expect(got.cardsPixels).toBe(bare.cardsPixels);
      // And the caption is really painted: it hides some wall.
      expect(got.wallPixels).toBeLessThan(bare.wallPixels - 2000);
      // A capital letter stands at least captions.textHeightDegrees tall to the eye.
      const rows = got.ui.captions[0].text.split("\n");
      const capDegrees = drawn[0].degreesTall / captionSize(rows, config).heightCaps;
      expect(capDegrees).toBeGreaterThanOrEqual(config.captions.textHeightDegrees * 0.995);
      // The texture has enough pixels that a capital is not stretched: at least a screen pixel a texture pixel.
      const capOnScreenPx = capDegrees * got.pixelsPerDegree;
      expect(capPxFor("rough")).toBeGreaterThanOrEqual(capOnScreenPx * 0.9);
      expect(drawn[0].standIn).toBe("table.words.captions");
      expect(got.standIns).toContain("table.words.captions");
    });
  }

  it("a caption keeps off the faces when the head is turned to a side man", async () => {
    for (const [man, yaw] of [["Vince", 40], ["Donnie", -40]] as const) {
      const headQ = bowed(yaw, -8);
      const spec: BenchSpec = { speaking: said(man), cards: true, toTick: 5, headQ };
      const bare = await show({ ...spec, hideWords: true });
      const got = await show(spec, `turned-${man}`);
      const drawn = got.sheets.filter((x) => x.visible);
      expect(drawn.length).toBe(1);
      expect(inside(got, drawn[0].name)).toBe(true);
      expect(bare.facePixels).toBeGreaterThan(0);
      expect(got.facePixels).toBe(bare.facePixels);
      expect(got.cardsPixels).toBe(bare.cardsPixels);
    }
  });

  it("the capture switch takes every caption out of the frame", async () => {
    const spec: BenchSpec = { speaking: said("Sal"), cards: true, toTick: 5, headQ: bowed() };
    const bare = await show({ ...spec, hideWords: true });
    const off = await show({ ...spec, captions: false });
    expect(off.sheets.filter((x) => x.visible).length).toBe(0);
    expect(off.wallPixels).toBe(bare.wallPixels);
    expect(off.png).toBe(bare.png);
  });

  it("the help card folds out of the watch on the game clock, with the hand's name under the fan", async () => {
    // The player looks down at his left wrist, held across him as a watch is read: the fingers point
    // to his right and the back of the wrist faces his eyes.
    const eye = new THREE.Vector3().fromArray(stillInputs(0, config).head.p);
    const headQ = bowed(0, -35);
    const turn = new THREE.Quaternion().fromArray(headQ);
    const gaze = new THREE.Vector3(0, 0, -1).applyQuaternion(turn);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(turn);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(turn);
    const card = helpCard({ capPx: capPxFor("rough"), hold: null });
    const capM = 2 * ui.help.readingDistanceM * Math.tan((config.captions.textHeightDegrees * Math.PI) / 360);
    // The card's lower edge is at the watch, so the wrist is half a card below the middle of the view.
    const at = eye.clone().addScaledVector(gaze, ui.help.readingDistanceM).addScaledVector(up, (-card.heightCaps * capM) / 2).addScaledVector(right, -0.1);
    // His cards are in his other hand, to the right of the card of words.
    const cardsAt = eye.clone().addScaledVector(gaze, 0.45).addScaledVector(right, 0.2).addScaledVector(up, 0.04).toArray() as [number, number, number];
    const p = at.toArray() as [number, number, number];
    // The wrist's own axes in the room: y out of its back (to the eyes), -z along the hand to the fingers.
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().negate(), gaze.clone().negate(), right.clone().negate())).toArray() as [number, number, number, number];
    const foldTicks = Math.max(1, Math.round(ui.watch.foldSeconds * hz));
    const base: BenchSpec = { cards: true, cardsAt, handName: "Two pair", wrist: { p, q }, headQ, presses: { 1: [PRESS_HELP] }, toTick: 1 + foldTicks };
    const bare = await show({ ...base, hideWords: true });
    const open = await show(base, "help-open");
    const help = sheet(open, "ui.help");
    const hand = sheet(open, "ui.handName");
    expect(open.ui.helpOpen).toBe(true);
    expect(open.ui.watchUp).toBe(true);
    expect(open.ui.handName).toBe("Two pair");
    expect(help.visible).toBe(true);
    expect(help.ahead).toBe(true);
    expect(help.standIn).toBe("table.words.watch-help");
    expect(inside(open, "ui.help")).toBe(true);
    expect(hand.visible).toBe(true);
    expect(inside(open, "ui.handName")).toBe(true);
    // Read at the wrist, its capitals are at least the caption height.
    expect(help.degreesTall / card.heightCaps).toBeGreaterThanOrEqual(config.captions.textHeightDegrees * 0.9);
    // The name is under the fan and covers none of it.
    expect(open.cardsPixels).toBe(bare.cardsPixels);
    expect(open.wallPixels).toBeLessThan(bare.wallPixels - 2000);

    // Half way through the fold the card is about half as tall; before the press there is none.
    const half = await show({ ...base, toTick: 1 + Math.round(foldTicks / 2) }, "help-half");
    const share = sheet(half, "ui.help").degreesTall / help.degreesTall;
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.7);
    const shut = await show({ ...base, toTick: 0 });
    expect(shut.sheets.filter((x) => x.visible).length).toBe(0);

    // A held item fills: the picture changes while "Leave the table" is held.
    const holdTicks = Math.round(ui.help.holdSeconds * hz);
    const presses: Record<number, string[]> = { 1: [PRESS_HELP] };
    for (let t = 2 + foldTicks; t <= 2 + foldTicks + holdTicks; t++) presses[t] = [PRESS_HOLD_LEAVE];
    const held = await show({ ...base, presses, toTick: 2 + foldTicks + Math.round(holdTicks / 2) }, "help-hold");
    expect(held.ui.hold?.item).toBe("leave");
    const still = await show({ ...base, toTick: 2 + foldTicks + Math.round(holdTicks / 2) });
    expect(held.png).not.toBe(still.png);

    // Pressed again, it folds back in and the name goes.
    const closed = await show({ ...base, presses: { 1: [PRESS_HELP], [5 + foldTicks]: [PRESS_HELP] }, toTick: 5 + 2 * foldTicks + 1 });
    expect(closed.ui.helpOpen).toBe(false);
    expect(closed.sheets.filter((x) => x.visible).length).toBe(0);
  });

  it("the same world gives the same picture, byte for byte", async () => {
    const spec: BenchSpec = { speaking: [...said("Vince"), ...said("Donnie")], cards: true, handName: "A flush", presses: { 1: [PRESS_HELP] }, toTick: 40 };
    const a = await show(spec, "all");
    // Two men speaking at once: both captions are drawn, and neither lies over the other.
    const two = a.sheets.filter((x) => x.visible && x.name.startsWith("ui.caption."));
    expect(two.length).toBe(2);
    const [r1, r2] = two.map((x) => x.rect);
    expect(r1.x1 <= r2.x0 || r2.x1 <= r1.x0 || r1.y1 <= r2.y0 || r2.y1 <= r1.y0).toBe(true);
    const other = await show({ speaking: said("Sal"), toTick: 3 });
    const b = await show(spec);
    expect(other.png).not.toBe(a.png);
    expect(b.png).toBe(a.png);
    expect(b.ui).toEqual(a.ui);
    expect(consoleLines.filter((l) => /^(error|pageerror)/.test(l))).toEqual([]);
  });
});
