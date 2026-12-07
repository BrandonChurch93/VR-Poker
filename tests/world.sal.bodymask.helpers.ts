// The Lab row of tests/world.sal.bodymask.test.ts (B1515 (3)) as one body for two rows (the lead's B2594 (2)):
// the light row of that file draws Sal and the groups named in DRAWN only and runs with every merge; its twin in
// tests/world.sal.bodymask.whole.test.ts draws the whole game, as the row stood before B2568 (2), and runs with the
// nights. Both judge the same boxes of the same still against the same record with the same bars, so a group that
// later comes to stand inside a box is seen by the twin.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

export type Lab = [number, number, number];

const FILM_RECORD_PATH = resolve(process.cwd(), "pipeline/look/film-lab-record.json");
export const RECORD_SCRIPT = "node tools/record-film-lab.mjs";

interface FilmLabRecord {
  sha256: Record<string, string>;
  salBodymask: {
    filmLab: Record<string, Lab>;
    roughHands: Record<"handL" | "handR", Lab>;
  };
}

export const readFilmRecord = (): FilmLabRecord => {
  if (!existsSync(FILM_RECORD_PATH)) {
    throw new Error(`Missing film Lab record pipeline/look/film-lab-record.json; run: ${RECORD_SCRIPT}`);
  }
  return JSON.parse(readFileSync(FILM_RECORD_PATH, "utf8")) as FilmLabRecord;
};

export const labDist = (a: Lab, b: Lab): number =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// 1280x720 seat `eyes` crops on hand.ante (seed 42):
const BOXES = {
  tie: [632, 362, 650, 384] as const,
  shirt: [620, 356, 629, 368] as const,
  vest: [604, 360, 622, 390] as const,
  handL: [556, 362, 590, 380] as const,
  handR: [716, 376, 740, 394] as const,
};

// B2568 (2): the Lab row's still draws Sal and the two groups of the room that stand behind his right hand's box,
// and nothing else. MEASURED on 2e3f4fe7 by pipeline/look/bench/table_pack/row_boxes.mjs (one page, a still for
// each of the game's 26 groups with that group alone not drawn): besides Sal himself only room.walls (18 px) and
// room.beads (6 px) move a px of the five boxes, both in handR; on a fresh page with only these three drawn the
// five boxes hold the same bytes as with all drawn. What is not drawn makes no program and sends no texture:
// 12 draws and 32,681 triangles for 79 and 180,828. A group that later comes to stand in a box is not seen by the
// light row; the twin in tests/world.sal.bodymask.whole.test.ts sees it, and the tool makes the list again.
export const DRAWN = ["sal.built", "room.walls", "room.beads"] as const;

export const LAB_ROW =
  "keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest and hand skin within 1.0 Lab of baseline";

/** The row's whole body. `drawn`: the game's groups the still draws; null draws the whole game. */
export const labRowAtRest = async (drawn: readonly string[] | null): Promise<void> => {
  const rec = readFilmRecord().salBodymask;
  const filmLab = rec.filmLab;
  const baselineRoughHands = rec.roughHands;
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir]);
  const { browser, page } = await launch({ width: 1280, height: 720 });
  try {
    const sampleTier = async (tier: "rough") => {
      const url = `${served.address}?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=1280&h=720`;
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
      type Asked = { boxes: Record<string, readonly [number, number, number, number]>; drawn: readonly string[] | null };
      return page.evaluate(async ({ boxes, drawn }: Asked) => {
        const api = (
          window as unknown as {
            vrPoker: { ready: Promise<void>; step: (n: number) => void; still: (cam: string) => string };
          }
        ).vrPoker;
        await api.ready;
        api.step(2);
        // The game's own group is the parent of sal.built; each of its groups not named in `drawn` is not drawn.
        // With `drawn` null nothing is left out: the whole game is drawn, as the row stood before B2568 (2).
        type Node = { name: string; visible: boolean; parent: Node | null; children: Node[] };
        let top = (window as unknown as { vrPokerWorld: { lights: { group: Node } } }).vrPokerWorld.lights.group;
        while (top.parent) top = top.parent;
        const game = top.children.find((c) => c.children.some((d) => d.name === "sal.built"));
        const found: string[] = [];
        let notDrawn = 0;
        for (const g of drawn ? (game?.children ?? []) : []) {
          if (drawn!.includes(g.name)) found.push(g.name);
          else if (g.visible) {
            g.visible = false;
            notDrawn++;
          }
        }
        const dataUrl = api.still("eyes");
        const img = new Image();
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej(new Error("img load failed"));
          img.src = dataUrl;
        });
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const out: Record<string, [number, number, number]> = {};
        const srgbToLabPx = (r255: number, g255: number, b255: number): [number, number, number] => {
          const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          const r = lin(r255 / 255);
          const g = lin(g255 / 255);
          const b = lin(b255 / 255);
          const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
          const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
          const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
          const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
          const fx = f(x);
          const fy = f(y);
          const fz = f(z);
          return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
        };
        for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) {
          const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
          let l = 0;
          let a = 0;
          let b = 0;
          const n = d.length / 4;
          for (let i = 0; i < d.length; i += 4) {
            const [pl, pa, pb] = srgbToLabPx(d[i]!, d[i + 1]!, d[i + 2]!);
            l += pl;
            a += pa;
            b += pb;
          }
          out[k] = [l / n, a / n, b / n];
        }
        return { lab: out, found, notDrawn };
      }, { boxes: BOXES, drawn });
    };

    const { lab: roughLab, found, notDrawn } = await sampleTier("rough");
    if (drawn) {
      // Each named group was met by its name, and the rest were there to be left out.
      expect([...found].sort(), "groups drawn for the still").toEqual([...drawn].sort());
      expect(notDrawn, "groups of the game not drawn").toBeGreaterThanOrEqual(1);
    } else {
      expect(notDrawn, "groups of the game not drawn").toBe(0);
    }

    const tieDe = labDist(roughLab.tie!, filmLab.tie!);
    const shirtDe = labDist(roughLab.shirt!, filmLab.shirt!);
    const vestDe = labDist(roughLab.vest!, filmLab.vest!);
    const handLShift = labDist(roughLab.handL!, baselineRoughHands.handL);
    const handRShift = labDist(roughLab.handR!, baselineRoughHands.handR);

    expect(tieDe, `tie dE=${tieDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
    expect(shirtDe, `shirt dE=${shirtDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
    expect(vestDe, `vest dE=${vestDe.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(6.0);
    expect(handLShift, `handL shift=${handLShift.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(1.0);
    expect(handRShift, `handR shift=${handRShift.toFixed(2)} (if a recorded pose/asset moved, run: ${RECORD_SCRIPT})`).toBeLessThanOrEqual(1.0);
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
    await served.close();
  }
};
