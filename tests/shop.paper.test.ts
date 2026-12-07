// The buy card's paper against black print, from the seat with the lamp on (the lead's B1845, 7 and B1917, 1-2).
//
// THE BAR (B1917): black print on the paper stands 4.5 to 1 or more by its core, on a tile and on an unlit tab,
// on both tiers; and no more than 2% of the card shows red at 250 or more under the lamp. The way is the lifted
// card's own light, in src/shop alone; the paper's colour is not made lighter (a lighter paper showed 47.9% of
// the lying card at 250 red or more, MEASURED Dec 6, 2026).
//
// HOW IT IS READ. These rows count the pixels of the cuts kept in pipeline/look/bench/shop_paper2/, lossless cuts
// of stills the still tool drew from a clean commit (paper.json names it, with no changes, and the own light the
// tree had). Rough tier: the card in the hand through the read lens, 25 px a degree. Film tier: a cut of the
// eyes' own still of the same frame (the film tier's narrow still stands out of focus, B1917, 3).
//   paper     the middle colour of the brighter half of a box of print
//   ink       the box's pixels darker than half the paper's luminance
//   core      the darkest quarter of the ink: its mean luminance against the paper's is THE BAR's number
//   all ink   the mean of all the ink, printed beside the core in every proof; it is not the bar
//   blown     the share of the card's own pixels (inside its four corners in the cut) with red at 250 or more
// Luminance and ratio as WCAG has them: (L1 + 0.05) / (L2 + 0.05), sRGB.
//
// ROW FIRST. In the commit that brings these rows the cuts kept are those of the branch as it was pushed before
// it (de9ceda6, drawn from the clean scratch a03b9acb, no own light), and the bar's row reads them NOT MET:
// rough tile 3.14 core (2.46 all ink), rough tab 2.78 (2.24); film tile 3.08 (2.38), film tab 2.72 (2.22); the
// card 0% at 250 red or more in the hand on both tiers, 0.23% lying under the lamp.
// So in that commit the two rows that read the cuts are expected failures, said by name; the proofs' commit that
// follows brings the cuts of the tree with the own light and makes both plain rows.
// THE PROOFS' COMMIT (Dec 6, 2026): the cuts of the tree with the own light at 0.18 are kept in
// pipeline/look/bench/shop_paper2/, drawn from the clean scratch 7ad5b56a (next19 81685149 + c273fefb); the cuts
// of the branch as it was stay where they were pushed, in pipeline/look/bench/shop_paper/. Both rows are plain.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { buildShopScene, CARD_OWN_LIGHT, CARD_OWN_LIGHT_LIFT, cardOwnLight } from "../src/shop/draw3d";
import { createHouseCardState } from "../src/shop/menu";

const DIR = resolve(process.cwd(), "pipeline/look/bench/shop_paper2");

interface Cut {
  readonly file: string;
  readonly tier: "rough" | "film";
  /** How the card is in this cut: in the hand, or lying on the felt under the lamp. */
  readonly card: "held" | "lying";
  /** The card's four corners in the cut's own pixels, in order round it. */
  readonly corners: readonly (readonly [number, number])[];
  /** Boxes of black print in the cut's own pixels [x0, y0, x1, y1]: a price on a tile, the word of an unlit tab. */
  readonly boxes?: { readonly tile: readonly number[]; readonly tab: readonly number[] };
}
interface Paper {
  readonly drawnFrom: string;
  readonly changes: number;
  readonly ownLight: number;
  readonly cuts: readonly Cut[];
}

/** An 8-bit RGB or RGBA PNG's pixels, as RGB. */
const rgbOf = (buf: Buffer): { width: number; height: number; at: (x: number, y: number) => [number, number, number] } => {
  let o = 8;
  let width = 0;
  let height = 0;
  let type = 0;
  const idat: Buffer[] = [];
  while (o < buf.length) {
    const n = buf.readUInt32BE(o);
    const kind = buf.toString("latin1", o + 4, o + 8);
    const body = buf.subarray(o + 8, o + 8 + n);
    if (kind === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      if (body[8] !== 8) throw new Error("the cut is not 8 bits a channel");
      type = body[9];
    } else if (kind === "IDAT") idat.push(Buffer.from(body));
    o += 12 + n;
  }
  const ch = type === 2 ? 3 : type === 6 ? 4 : 0;
  if (ch === 0) throw new Error("the cut is not an RGB or RGBA picture");
  const raw = inflateSync(Buffer.concat(idat));
  const line = width * ch;
  const out = new Uint8Array(line * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (line + 1)];
    for (let i = 0; i < line; i++) {
      const v = raw[y * (line + 1) + 1 + i];
      const a = i >= ch ? out[y * line + i - ch] : 0;
      const b = y > 0 ? out[(y - 1) * line + i] : 0;
      const c = i >= ch && y > 0 ? out[(y - 1) * line + i - ch] : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * line + i] = (v + add) & 255;
    }
  }
  return { width, height, at: (x, y) => [out[y * line + x * ch], out[y * line + x * ch + 1], out[y * line + x * ch + 2]] };
};

const lin = (c: number): number => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
const lum = (p: readonly number[]): number => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
const middle = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/** Black print against its paper in a box: the core's ratio, all the ink's, the paper seen and the ink's count. */
const printIn = (png: ReturnType<typeof rgbOf>, box: readonly number[]): { core: number; all: number; paper: number[]; ink: number } => {
  const px: [number, number, number][] = [];
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) px.push(png.at(x, y));
  const ls = px.map(lum);
  const mid = middle(ls);
  const bright = px.filter((_, i) => ls[i] >= mid);
  const paper = [0, 1, 2].map((k) => middle(bright.map((p) => p[k])));
  const lp = lum(paper);
  const ink = ls.filter((l) => l < lp / 2).sort((a, b) => a - b);
  if (ink.length === 0) return { core: 1, all: 1, paper, ink: 0 };
  const quarter = ink.slice(0, Math.max(1, Math.ceil(ink.length / 4)));
  const mean = (v: number[]): number => v.reduce((s, x) => s + x, 0) / v.length;
  return { core: (lp + 0.05) / (mean(quarter) + 0.05), all: (lp + 0.05) / (mean(ink) + 0.05), paper, ink: ink.length };
};

/** The share of the pixels inside the card's corners with red at 250 or more. */
const blownIn = (png: ReturnType<typeof rgbOf>, corners: readonly (readonly [number, number])[]): { share: number; pixels: number } => {
  const inside = (x: number, y: number): boolean => {
    let sign = 0;
    for (let i = 0; i < corners.length; i++) {
      const [ax, ay] = corners[i];
      const [bx, by] = corners[(i + 1) % corners.length];
      const side = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      if (side !== 0) {
        if (sign !== 0 && Math.sign(side) !== sign) return false;
        sign = Math.sign(side);
      }
    }
    return true;
  };
  let n = 0;
  let hot = 0;
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++)
      if (inside(x + 0.5, y + 0.5)) {
        n++;
        if (png.at(x, y)[0] >= 250) hot++;
      }
  return { share: n ? hot / n : 1, pixels: n };
};

const paper = JSON.parse(readFileSync(resolve(DIR, "paper.json"), "utf8")) as Paper;
const cutOf = (c: Cut): ReturnType<typeof rgbOf> => rgbOf(readFileSync(resolve(DIR, c.file)));
const r2 = (v: number): number => Math.round(v * 100) / 100;

describe("the buy card's paper under black print, from the seat with the lamp on (B1917)", () => {
  it("the card's own light: none where it lies, whole when it is lifted to the eyes, none with the lamp out", () => {
    expect(cardOwnLight(0, 1)).toBe(0);
    expect(cardOwnLight(0.0009, 1)).toBe(0);
    expect(cardOwnLight(CARD_OWN_LIGHT_LIFT[0], 1)).toBe(0);
    expect(cardOwnLight(CARD_OWN_LIGHT_LIFT[1], 1)).toBe(CARD_OWN_LIGHT);
    expect(cardOwnLight(0.4, 1)).toBe(CARD_OWN_LIGHT);
    expect(cardOwnLight(0.4, 0)).toBe(0);
    expect(cardOwnLight(0.4, 0.5)).toBeCloseTo(CARD_OWN_LIGHT / 2, 12);
    expect(cardOwnLight(Number.NaN, 1)).toBe(0);
    expect(cardOwnLight(0.4, Number.NaN)).toBe(0);
    let last = 0;
    for (let h = 0; h <= 0.3; h += 0.005) {
      const now = cardOwnLight(h, 1);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it("in the built scene the card's own light is on its material, where the shop's rows read it (B1953): none as built, none where it lies, none with the lamp out, the whole in the hand with the lamp on; its map is the card's own picture", () => {
    for (const tier of ["rough", "film"] as const) {
      const scene = new THREE.Scene();
      const root = new THREE.Group();
      scene.add(root);
      const stage = { scene, root, tier, standIn: () => undefined } as unknown as Stage;
      const drawer = buildShopScene(stage, { config } as unknown as Ctx);
      const mat = drawer.cardMesh.material as THREE.MeshStandardMaterial;
      expect(mat.emissiveIntensity).toBe(0);
      expect(mat.emissiveMap).toBe(mat.map);
      expect(mat.onBeforeCompile.toString()).toBe(new THREE.MeshStandardMaterial().onBeforeCompile.toString());
      const frame = { frame: 0, dt: 1 / 60, t: 0, diagnostic: "none" } as unknown as FrameInfo;
      const worldOf = (overFelt: number, held: boolean, lamp: number): World => {
        const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
        w.things.list.push({ id: "house_card.0", kind: "house_card", p: [-0.075, TABLE.feltY + overFelt, 0.47], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: held ? "left" : null, where: "table", owner: "You", data: {} });
        if (held) (w.hands.left as { holds: string | null }).holds = "house_card.0";
        w.room.lamp.level = lamp;
        w.room.lamp.on = lamp > 0;
        return w;
      };
      const closed = createHouseCardState();
      const open = { ...createHouseCardState(), open: true };
      const cases: [string, number, boolean, number, typeof closed, number][] = [
        ["lying closed, lamp on", 0, false, 1, closed, 0],
        ["lying open, lamp on", 0, false, 1, open, 0],
        ["lying, lamp out", 0, false, 0, open, 0],
        ["in the hand at the eyes, lamp on", 0.25, true, 1, open, CARD_OWN_LIGHT],
        ["in the hand, lamp half", 0.25, true, 0.5, open, CARD_OWN_LIGHT / 2],
        ["in the hand, lamp out", 0.25, true, 0, open, 0],
        ["laid down again, lamp on", 0, false, 1, open, 0],
      ];
      for (const [name, overFelt, held, lamp, state, want] of cases) {
        drawer.draw(worldOf(overFelt, held, lamp), frame, state, 200);
        expect(drawer.cardMesh.visible, `${tier}, ${name}`).toBe(true);
        expect(mat.emissiveIntensity, `${tier}, ${name}`).toBeCloseTo(want, 12);
        expect(mat.emissiveIntensity, `${tier}, ${name}`).toBeLessThanOrEqual(0.18);
        expect(mat.emissiveMap, `${tier}, ${name}`).toBe(mat.map);
      }
      drawer.dispose();
    }
  });

  it("the own light is bounded (B1953): no more than 0.18 of the card's picture, and under 2% of the card in the hand shows red at 250 or more on both tiers", () => {
    expect(CARD_OWN_LIGHT).toBeGreaterThan(0);
    expect(CARD_OWN_LIGHT).toBeLessThanOrEqual(0.18);
    for (let h = 0; h <= 2; h += 0.01) for (const lamp of [0, 0.25, 0.5, 1, 2]) expect(cardOwnLight(h, lamp)).toBeLessThanOrEqual(0.18);
    const held = paper.cuts.filter((c) => c.card === "held");
    expect(held.map((c) => c.tier).sort()).toEqual(["film", "rough"]);
    for (const c of held) {
      const blown = blownIn(cutOf(c), c.corners);
      expect(blown.pixels, `${c.tier}: the card's pixels`).toBeGreaterThan(3000);
      expect(blown.share, `${c.tier}: red at 250 or more in the hand`).toBeLessThan(0.02);
    }
  });

  it("the cuts are of this tree's card: drawn from a clean commit, with the own light the tree has", () => {
    expect(paper.drawnFrom).toMatch(/^[0-9a-f]{40}$/);
    expect(paper.changes).toBe(0);
    expect(paper.ownLight).toBe(CARD_OWN_LIGHT);
    const have = paper.cuts.map((c) => `${c.tier} ${c.card}`).sort();
    expect(have).toEqual(["film held", "rough held", "rough lying"]);
  });

  it("black print stands 4.5 to 1 or more by its core on a tile and on an unlit tab, on both tiers, and no more than 2% of the card shows red at 250 or more", () => {
    const read: Record<string, number> = {};
    for (const c of paper.cuts) {
      const png = cutOf(c);
      const key = `${c.tier} ${c.card}`;
      if (c.boxes) {
        const tile = printIn(png, c.boxes.tile);
        const tab = printIn(png, c.boxes.tab);
        expect(tile.ink, `${key}: ink in the tile's box`).toBeGreaterThan(20);
        expect(tab.ink, `${key}: ink in the tab's box`).toBeGreaterThan(20);
        read[`${key}, tile, core`] = r2(tile.core);
        read[`${key}, tile, all ink`] = r2(tile.all);
        read[`${key}, tab, core`] = r2(tab.core);
        read[`${key}, tab, all ink`] = r2(tab.all);
      }
      const blown = blownIn(png, c.corners);
      expect(blown.pixels, `${key}: the card's pixels`).toBeGreaterThan(3000);
      read[`${key}, blown %`] = r2(blown.share * 100);
    }
    console.log("the paper, read from the cuts' pixels:", JSON.stringify(read));
    const short = Object.entries(read).filter(([k, v]) => (k.endsWith("core") ? v < 4.5 : k.endsWith("blown %") ? v > 2 : false));
    expect(short).toEqual([]);
    expect(Object.keys(read).filter((k) => k.endsWith("core")).length).toBe(4);
    expect(Object.keys(read).filter((k) => k.endsWith("blown %")).length).toBe(3);
  });
});
