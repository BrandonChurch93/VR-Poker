// THE ROUGH SLEEVE ABOVE THE ELBOW DRAWN FROM A TILE OF PLAIN DENIM. A TRIAL (the lead's B3977 (4) and B4001 (5),
// Dec 8, 2026: "the way with 0 draws more and 1 picture more in the hand's own program").
//
// WHY: at a far press the rough sleeve's piece above the elbow is drawn 3.4 to 7.5 times its built length and the one
// sheet's island of cloth is pulled long with it. The film tier lays its own tiling pictures again (SLEEVE.weaveAgain);
// the rough hand is one mesh of one material on one sheet and a place moved along the sheet leaves the island.
//
// WHAT IS HELD HERE (src/hands/sleeve.ts, SLEEVE_TILE; src/hands/clay-pose.ts, tileAgain; src/hands/built.ts):
//   (a) the tile's file is the sheet's own plain cloth: 512 x 256, every px within 1 of 255 of what the sheet's rows
//       give by the cut's rule (pipeline/blender/hands/cut_sleeve_tile.py), and its rows lie wholly inside the
//       island's plain rows (240 to 650: none of the cuff band's rows or thread rows);
//   (b) the tile tiles: its last row meets its first, and its last column its first, as neighbours inside it do (the
//       mean step of Lum across the join is at most the largest mean step between two neighbouring rows, or columns,
//       inside the tile);
//   (c) the rough right hand given the tile names the rule (sleeveTile); the sheet's place along the forearm that
//       it carries is the mesh's own (the line's row at every vertex of the forearm's sleeve from 0.06 m up the arm
//       to the island's top is within 1 row of the vertex's own; one tile is 256 rows); the hand's program has the tile's lookup BEFORE the sheet's own, so that a block
//       another hand puts in after the sheet's lookup (the light's grade of the cuff, src/world/lights.ts) is done to
//       the tile's colour too, and both
//       uniforms are the rig's; at a far press the stretch handed to the program is the arm's to the power 1 - the tile's own pull;
//   (d) with no tile handed in the rough hand names no such rule and its program is not touched; the film hand
//       names none with a tile handed in (it is not the one-mesh hand);
//   (e) built.ts asks for the tile once for each tier, by the tier's own name; a tile that does not load is an
//       error thrown by name.
//   (f) THE FILM TIER (the lead's B3944 (3), B4032 (1)): its tile is 1024 x 512 of the film sleeve's own colour
//       picture, cut inside its plain rows (18 to 820: none of the pale rows at the picture's ends, none of the cuff
//       band's rows, none of the thread rows 843-844, 858-859, 987-988, 1001-1002), and it tiles as (b) asks;
//   (g) the film right hand given the film tile names the rule on the sleeve's own material and on no other; the
//       program is given no `_part` (the film sleeve's mesh has none); the line's row is the mesh's own on the
//       forearm; the stretch handed to the program is the arm's to the power 1 - the tile's own pull on both tiers.
//   (h) on both tiers the tile is half the weave's width (47 ribs) with its first columns mixed toward the columns
//       that follow it on the sheet, and is laid a whole number of times round the sleeve (3: `fine` 1.5), so the
//       weave closes round the sleeve; rows (a), (b), (f) read the cut by that rule.
//   (i) THE SHARE GOES BY THE STRETCH (the lead's B4097 (3), B4167 (4)): on both tiers the tile's share in the program
//       is multiplied by a smoothstep on the stretch handed to it: none inside the reach (the arm's stretch 1 or
//       under), all of it from stretch 1.4 on and at the far press. Why: with a share by the place alone the tile's
//       finer weave stepped against the sheet's at 0.24 to 0.27 m up the arm in every picture of the arm at rest
//       (MEASURED at 847b44d8, rough, the seat's eye looking down 50: 35 lines across the right sleeve above the step
//       against 24 below). With no share at stretch 1 the arm inside the reach is drawn from the sheet alone.
// The stills of the trial are in pipeline/look/bench/hands_trial_roughtile/. No bar of another test is moved.
// RESTATED with the film tier, rows of this trial's own: (c) "the stretch handed to the program is the arm's own"
// is now "the arm's to the power 1 - the tile's own pull" (the tile is pulled along by the rest: sleeve.ts says why);
// (e) "not at all for the film tier" is now "once for each tier, by its own name".
import fs from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import type { Quat, Stage, Vec3 } from "../src/core/world";
import { loadBuiltHands } from "../src/hands/built";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { SLEEVE, SLEEVE_TILE, SLEEVE_TILE_FILM, SLEEVE_TILE_GLSL, SLEEVE_TILE_PULL, armAim, sleeveTileShare, sleeveTileStretch, type ArmPose, type SleeveTileOf } from "../src/hands/sleeve";

type Picture = { width: number; height: number; rgb: Uint8Array };
const decodePng = (buf: Buffer): Picture => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, width = 0, height = 0, colourType = 6, depth = 8;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8]!; colourType = data[9]!;
      if (data[12] !== 0) throw new Error("an interlaced PNG is not read");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const bpp = colourType === 6 ? 4 : colourType === 2 ? 3 : 0;
  if (bpp === 0 || depth !== 8) throw new Error(`PNG colour type ${colourType}, depth ${depth} is not read`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const rows = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], at = y * stride, from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x]!;
      const a = x >= bpp ? rows[at + x - bpp]! : 0, b = y > 0 ? rows[at - stride + x]! : 0, c = x >= bpp && y > 0 ? rows[at - stride + x - bpp]! : 0;
      rows[at + x] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k]!;
  return { width, height, rgb };
};
const HANDS = path.resolve(process.cwd(), "public/models/hands");
const sheetOf = (file: string, name: string): Picture => {
  const glb = fs.readFileSync(path.join(HANDS, file));
  const jsonLength = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString("utf8"));
  const bin = glb.subarray(20 + jsonLength + 8);
  const image = (json.images as { name: string; bufferView: number }[]).find((i) => i.name === name);
  if (!image) throw new Error(`${file} holds no picture named ${name}`);
  const view = json.bufferViews[image.bufferView];
  return decodePng(Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)));
};
const lum = (p: Picture, x: number, y: number): number => { const i = (y * p.width + x) * 3; return 0.2126 * p.rgb[i]! + 0.7152 * p.rgb[i + 1]! + 0.0722 * p.rgb[i + 2]!; };

/** The cut's rule, as pipeline/blender/hands/cut_sleeve_tile.py holds it. */
const FADE = 48;
const PLAIN_ROWS = [240, 650] as const;
const FILM_PLAIN_ROWS = [18, 820] as const;
const FILM_THREAD_ROWS = [843, 844, 858, 859, 987, 988, 1001, 1002] as const;
/** The worst px of a tile off what its sheet's rows give by the cut's rule, of 255. */
const offTheSheet = (tile: Picture, sheet: Picture, of: SleeveTileOf, fadeColumns: number): number => {
  const [w, h] = of.px;
  // a px of the sheet's row `row` in the cut's column x: the first `fadeColumns` columns are mixed toward the
  // columns that follow the cut's last one on the sheet
  const columns = (row: number, x: number, c: number): number => {
    const own = sheet.rgb[(row * sheet.width + of.firstColumn + x) * 3 + c]!;
    if (x >= fadeColumns) return own;
    const share = 1 - (x + 1) / (fadeColumns + 1);
    return own * (1 - share) + sheet.rgb[(row * sheet.width + of.firstColumn + w + x) * 3 + c]! * share;
  };
  let worst = 0;
  for (let y = 0; y < h; y++) {
    const k = y - (h - FADE);
    const mix = k >= 0 ? (k + 1) / (FADE + 1) : 0;
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 3; c++) {
        const own = columns(of.firstRow + y, x, c);
        const up = k >= 0 ? columns(of.firstRow - FADE + k, x, c) : own;
        worst = Math.max(worst, Math.abs(tile.rgb[(y * w + x) * 3 + c]! - (own * (1 - mix) + up * mix)));
      }
    }
  }
  return worst;
};
/** The columns mixed at the cut's start (cut_sleeve_tile.py holds the same numbers). */
const FADE_COLUMNS = { rough: 24, film: 48 } as const;
/** How many times the tile goes round the sleeve where the sheet's weave goes once. */
const timesRound = (of: SleeveTileOf): number => (of.roundPx / of.px[0]) * of.fine;
/** The mean step of Lum across a tile's two joins and between neighbours inside it. */
const joinsOf = (tile: Picture) => {
  const { width: w, height: h } = tile;
  const rowStep = (a: number, b: number): number => { let sum = 0; for (let x = 0; x < w; x++) sum += Math.abs(lum(tile, x, a) - lum(tile, x, b)); return sum / w; };
  const colStep = (a: number, b: number): number => { let sum = 0; for (let y = 0; y < h; y++) sum += Math.abs(lum(tile, a, y) - lum(tile, b, y)); return sum / h; };
  let rowsMost = 0, rowsMean = 0, colsMost = 0, colsMean = 0;
  for (let y = 0; y + 1 < h; y++) { const d = rowStep(y, y + 1); rowsMost = Math.max(rowsMost, d); rowsMean += d / (h - 1); }
  for (let x = 0; x + 1 < w; x++) { const d = colStep(x, x + 1); colsMost = Math.max(colsMost, d); colsMean += d / (w - 1); }
  return { rowJoin: rowStep(h - 1, 0), colJoin: colStep(w - 1, 0), rowsMost, rowsMean, colsMost, colsMean };
};
const ROWS_OFF_MOST = 1;

const fromDisk = async (tier: "film" | "rough") => {
  const buf = fs.readFileSync(path.join(HANDS, `right-hand.${tier}.glb`));
  return (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
};
const withWindow = async <T>(run: () => Promise<T>): Promise<T> => {
  const g = globalThis as Record<string, unknown>;
  const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
  g.window = globalThis;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  try {
    return await run();
  } finally {
    g.window = had.window;
    g.self = had.self;
    g.createImageBitmap = had.createImageBitmap;
  }
};
const aTile = (): THREE.Texture => new THREE.DataTexture(new Uint8Array([60, 90, 130, 255]), 1, 1);
type Program = { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> };
const blank = (): Program => ({ vertexShader: "#include <uv_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n}", fragmentShader: "void main() {\n\t#include <clipping_planes_fragment>\n\t#include <map_fragment>\n}", uniforms: {} });
const materialOf = (root: THREE.Object3D): THREE.Material => {
  let found: THREE.Material | undefined;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || /_shadow/i.test(mesh.name) || !mesh.geometry.getAttribute("_part")) return;
    found = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  });
  if (!found) throw new Error("no one-mesh hand in the file");
  return found;
};

describe("the rough sleeve above the elbow drawn from a tile of plain denim (a trial, B3977 (4), B4001 (5))", () => {
  it("(a) the tile's file is the sheet's own plain cloth, cut inside the island's plain rows", () => {
    const tile = decodePng(fs.readFileSync(path.resolve(process.cwd(), "public", SLEEVE_TILE.file)));
    const sheet = sheetOf("right-hand.rough.glb", "rough_sheet_colour");
    const [w, h] = SLEEVE_TILE.px;
    const first = SLEEVE_TILE.firstRow;
    const worst = offTheSheet(tile, sheet, SLEEVE_TILE, FADE_COLUMNS.rough);
    expect(SLEEVE_TILE.firstColumn + w + FADE_COLUMNS.rough, "the last column of the sheet that the tile reads, inside the weave's own width").toBeLessThanOrEqual(SLEEVE_TILE.firstColumn + SLEEVE_TILE.roundPx);
    expect(timesRound(SLEEVE_TILE), "times the tile goes round the sleeve: a whole number, so it closes").toBe(3);
    console.log(`[sleeve-tile] (a) the tile ${tile.width} x ${tile.height}, ${fs.statSync(path.resolve(process.cwd(), "public", SLEEVE_TILE.file)).size} bytes; the sheet ${sheet.width} x ${sheet.height}; rows ${first - FADE} to ${first + h - 1} of the sheet are read, the island's plain rows are ${PLAIN_ROWS[0]} to ${PLAIN_ROWS[1]}; the worst px off what the sheet gives: ${worst.toFixed(2)} of 255`);
    expect([tile.width, tile.height], "the tile's size").toEqual([w, h]);
    expect([sheet.width, sheet.height], "the sheet's size").toEqual([...SLEEVE_TILE.sheetPx]);
    expect(first - FADE, "the first row of the sheet that the tile reads").toBeGreaterThanOrEqual(PLAIN_ROWS[0]);
    expect(first + h - 1, "the last row of the sheet that the tile reads").toBeLessThanOrEqual(PLAIN_ROWS[1]);
    expect(worst, "the worst px off what the sheet's rows give, of 255").toBeLessThanOrEqual(1);
  });

  it("(b) the tile tiles: its last row meets its first and its last column its first as neighbours inside it do", () => {
    const tile = decodePng(fs.readFileSync(path.resolve(process.cwd(), "public", SLEEVE_TILE.file)));
    const { width: w, height: h } = tile;
    const rowStep = (a: number, b: number): number => { let sum = 0; for (let x = 0; x < w; x++) sum += Math.abs(lum(tile, x, a) - lum(tile, x, b)); return sum / w; };
    const colStep = (a: number, b: number): number => { let sum = 0; for (let y = 0; y < h; y++) sum += Math.abs(lum(tile, a, y) - lum(tile, b, y)); return sum / h; };
    let rowsMost = 0, rowsMean = 0, colsMost = 0, colsMean = 0;
    for (let y = 0; y + 1 < h; y++) { const d = rowStep(y, y + 1); rowsMost = Math.max(rowsMost, d); rowsMean += d / (h - 1); }
    for (let x = 0; x + 1 < w; x++) { const d = colStep(x, x + 1); colsMost = Math.max(colsMost, d); colsMean += d / (w - 1); }
    const rowJoin = rowStep(h - 1, 0), colJoin = colStep(w - 1, 0);
    console.log(`[sleeve-tile] (b) the mean step of Lum: last row to first ${rowJoin.toFixed(1)}, between neighbouring rows inside ${rowsMean.toFixed(1)} in the mean and ${rowsMost.toFixed(1)} at the most; last column to first ${colJoin.toFixed(1)}, between neighbouring columns inside ${colsMean.toFixed(1)} in the mean and ${colsMost.toFixed(1)} at the most`);
    expect(rowJoin, "the step across the join of the rows, against the largest step between neighbouring rows inside").toBeLessThanOrEqual(rowsMost);
    expect(colJoin, "the step across the join of the columns, against the largest step between neighbouring columns inside").toBeLessThanOrEqual(colsMost);
  });

  it("(c) the rough right hand given the tile names the rule, at the mesh's own place along the arm, and hands the arm's stretch to its program at a far press", async () => {
    await withWindow(async () => {
      const head = { c: [-0.0035074443784477148, 1.2105418060019493, -0.7082110095426059] as Vec3, q: [0.05516778324864847, 0.0007889337836834757, -4.359012508216824e-5, 0.9984767855963483] as Quat, half: [0.1643, 0.2429, 0.1845] as Vec3 };
      const wrist: ArmPose = {
        p: [0.1512825, 1.2602507, -0.5907068],
        q: [0.5757828, 0.2624901, -0.4344159, 0.6409804],
        heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }],
      };
      const root = await fromDisk("rough");
      const tile = aTile();
      const rig: ClayHandRig = captureClayHandRest(root, { sleeveTile: tile });
      const named = rig.sleeveTile;
      expect(named, "the rough hand's rig names the rule (sleeveTile)").toBeDefined();
      const material = materialOf(root);
      const program = blank();
      (material.onBeforeCompile as unknown as (s: Program, r: unknown) => void)(program, null);
      // the mesh's own rows: every vertex of the forearm's sleeve from 0.06 m up the arm to the island's top
      let rowsOff = 0, read = 0, topM = 0;
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const part = mesh.isMesh && !/_shadow/i.test(mesh.name) ? mesh.geometry.getAttribute("_part") : undefined;
        if (!part) return;
        const at = mesh.geometry.getAttribute("position"), uv = mesh.geometry.getAttribute("uv");
        for (let i = 0; i < at.count; i++) {
          const z = at.getZ(i);
          if (Math.round(part.getX(i)) !== SLEEVE_TILE.part || z < 0.06 || z > SLEEVE.forearmM + SLEEVE.elbowBlendM) continue;
          read++;
          topM = Math.max(topM, z);
          rowsOff = Math.max(rowsOff, Math.abs(named!.v0 + named!.perM * z - uv.getY(i)) * SLEEVE_TILE.sheetPx[1]);
        }
      });
      const rowAtTop = (named!.v0 + named!.perM * topM) * SLEEVE_TILE.sheetPx[1];
      const tilesAMetre = Math.abs(named!.perM) * SLEEVE_TILE.sheetPx[1] / SLEEVE_TILE.px[1] * SLEEVE_TILE.fine;
      poseClayHand(rig, "right", wrist, 0, [0, 0, 0, 0, 0]);
      const stretch = armAim("right", wrist, config).stretch;
      // another hand's block, put in right after the sheet's lookup as the light's grade of the cuff is
      program.fragmentShader = program.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb *= vec3( 0.5 ); // a grade");
      const lookupAt = program.fragmentShader.indexOf(`texture2D( ${SLEEVE_TILE_GLSL.tileUniform},`);
      const sheetAt = program.fragmentShader.indexOf("#include <map_fragment>");
      const gradeAt = program.fragmentShader.indexOf("// a grade");
      console.log(
        `[sleeve-tile] (c) the sheet's place along the forearm by the mesh: v = ${named!.v0.toFixed(4)} + (${named!.perM.toFixed(4)}) a metre; at the island's top, ${topM.toFixed(4)} m up the arm: row ${rowAtTop.toFixed(1)} (the island's top row ${PLAIN_ROWS[0]}); over ${read} vertices of the forearm's sleeve the line is at most ${rowsOff.toFixed(2)} rows off the vertex's own; ` +
          `the tile comes round ${tilesAMetre.toFixed(3)} times a metre (every ${(1000 / tilesAMetre).toFixed(1)} mm); the arm's stretch at the press ${stretch.toFixed(3)}, handed to the program ${named!.stretch.value.toFixed(3)} (the arm's to the power ${(1 - SLEEVE_TILE.pull).toFixed(2)}); the tile's lookup ${lookupAt >= 0 && lookupAt < sheetAt ? "stands before" : "is not before"} the sheet's own, and a block put in after the sheet's lookup ${lookupAt >= 0 && lookupAt < gradeAt ? "comes after the tile's" : "does not come after the tile's"}`,
      );
      expect(read, "vertices of the forearm's sleeve read").toBeGreaterThan(500);
      expect(rowsOff, "the line's row off a vertex's own, rows of the sheet").toBeLessThanOrEqual(ROWS_OFF_MOST);
      expect(Math.abs(rowAtTop - PLAIN_ROWS[0]), "the line's row at the island's top, off the top row").toBeLessThanOrEqual(ROWS_OFF_MOST);
      expect(named!.perM, "the sheet's rows run up the sheet as the arm goes up").toBeLessThan(0);
      expect(program.vertexShader.includes("attribute float _part;") && program.vertexShader.includes(`uniform float ${SLEEVE_TILE_GLSL.stretchUniform};`) && program.vertexShader.includes("vSleeveTile = vec3("), "the vertex program has the part, the stretch and the tile's place").toBe(true);
      expect(program.vertexShader.includes(`( ${SLEEVE_TILE_GLSL.stretchUniform} - 1.0 ) * max( 0.0, position.z - ${SLEEVE.forearmM.toFixed(4)} )`), "the tile's place goes on up the piece above the elbow by the stretch").toBe(true);
      expect(lookupAt, "the tile's lookup in the fragment program").toBeGreaterThanOrEqual(0);
      expect(lookupAt, "the tile's lookup stands before the sheet's own").toBeLessThan(sheetAt);
      expect(gradeAt, "a block put in after the sheet's lookup comes after the tile's").toBeGreaterThan(sheetAt);
      expect(program.uniforms[SLEEVE_TILE_GLSL.tileUniform]?.value, "the program's tile is the one handed in").toBe(tile);
      expect(program.uniforms[SLEEVE_TILE_GLSL.stretchUniform], "the program's stretch is the rig's").toBe(named!.stretch);
      expect(stretch, "the arm's stretch at the press").toBeGreaterThan(1);
      expect(named!.stretch.value, "the stretch handed to the program: the arm's to the power 1 - the rough tile's pull").toBeCloseTo(Math.pow(stretch, 1 - SLEEVE_TILE.pull), 9);
      expect(sleeveTileStretch(1), "inside the reach nothing is pulled or laid again").toBe(1);
      expect(sleeveTileStretch(0.8), "a piece not drawn longer").toBe(1);
      expect(sleeveTileStretch(4, SLEEVE_TILE_FILM.pull), "film's own pull").toBeCloseTo(Math.pow(4, 1 - SLEEVE_TILE_FILM.pull), 12);
      expect(SLEEVE_TILE_PULL, "the pull named alone is film's").toBe(SLEEVE_TILE_FILM.pull);
    });
  });

  it("(d) with no tile handed in the rough hand names no rule and its program is not touched; the film hand names none with one", async () => {
    await withWindow(async () => {
      const rough = await fromDisk("rough");
      const plain = captureClayHandRest(rough);
      const program = blank();
      (materialOf(rough).onBeforeCompile as unknown as (s: Program, r: unknown) => void)(program, null);
      const film = captureClayHandRest(await fromDisk("film"), { sleeveTile: aTile() });
      console.log(`[sleeve-tile] (d) no tile handed in: the rough rig ${plain.sleeveTile ? "names" : "does not name"} the rule, its program ${/SleeveTile/.test(program.vertexShader + program.fragmentShader) ? "has" : "has not"} the tile's words; the film rig with a tile ${film.sleeveTile ? "names" : "does not name"} it`);
      expect(plain.sleeveTile, "the rough hand's rig with no tile").toBeUndefined();
      expect(/SleeveTile/.test(program.vertexShader + program.fragmentShader), "the rough program with no tile has the tile's words").toBe(false);
      expect(film.sleeveTile, "the film hand's rig with a tile").toBeUndefined();
    });
  });

  it("(e) built.ts asks for the tile once for each tier, by the tier's own name; a tile that does not load is an error by name", async () => {
    await withWindow(async () => {
      const stageOf = (tier: "film" | "rough") => ({ root: new THREE.Group(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: () => {} }) as unknown as Stage;
      const hand = async (url: string) => {
        const buf = fs.readFileSync(path.resolve(process.cwd(), "public", url.replace(/^\//, "")));
        return { scene: (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene as never };
      };
      const asked: string[] = [];
      const tile = aTile();
      const rough = await loadBuiltHands(stageOf("rough"), hand, async (url) => (asked.push(url), tile));
      const askedRough = asked.slice();
      const filmTile = aTile();
      const film = await loadBuiltHands(stageOf("film"), hand, async (url) => (asked.push(url), filmTile));
      console.log(`[sleeve-tile] (e) asked for on the rough tier: ${askedRough.join(", ") || "nothing"}; more on the film tier: ${asked.length - askedRough.length}; the tile as set up: wrap ${tile.wrapS === THREE.RepeatWrapping && tile.wrapT === THREE.RepeatWrapping ? "round both ways" : "not round"}, rows from the ${tile.flipY ? "bottom" : "top"}, ${tile.colorSpace}`);
      expect(askedRough, "what built.ts asked for on the rough tier").toEqual([`/${SLEEVE_TILE.file}`]);
      expect(asked, "what built.ts asked for on both tiers").toEqual([`/${SLEEVE_TILE.file}`, `/${SLEEVE_TILE_FILM.file}`]);
      expect(filmTile.name, "the film tile's name").toBe("hands.sleeve-tile.film");
      expect(filmTile.wrapS === THREE.RepeatWrapping && filmTile.wrapT === THREE.RepeatWrapping && filmTile.flipY === false && filmTile.colorSpace === THREE.SRGBColorSpace, "the film tile goes round both ways, rows from the top, sRGB").toBe(true);
      expect(tile.wrapS === THREE.RepeatWrapping && tile.wrapT === THREE.RepeatWrapping && tile.flipY === false && tile.colorSpace === THREE.SRGBColorSpace, "the tile goes round both ways, rows from the top, sRGB").toBe(true);
      rough?.dispose();
      film?.dispose();
      await expect(loadBuiltHands(stageOf("rough"), hand, async () => { throw new Error("404"); })).rejects.toThrow(/the rough sleeve's tile did not load \(\/models\/hands\/sleeve-tile\.rough\.png\): 404/);
      await expect(loadBuiltHands(stageOf("film"), hand, async () => { throw new Error("404"); })).rejects.toThrow(/the film sleeve's tile did not load \(\/models\/hands\/sleeve-tile\.film\.png\): 404/);
    });
  });

  it("(f) the film tier's tile is the film sleeve's own plain cloth, with none of the cuff band's rows or thread rows, and it tiles", () => {
    const file = path.resolve(process.cwd(), "public", SLEEVE_TILE_FILM.file);
    const tile = decodePng(fs.readFileSync(file));
    const sheet = sheetOf("right-hand.film.glb", "denim_color");
    const [w, h] = SLEEVE_TILE_FILM.px;
    const firstRead = SLEEVE_TILE_FILM.firstRow - FADE, lastRead = SLEEVE_TILE_FILM.firstRow + h - 1;
    const worst = offTheSheet(tile, sheet, SLEEVE_TILE_FILM, FADE_COLUMNS.film);
    expect(SLEEVE_TILE_FILM.firstColumn + w + FADE_COLUMNS.film, "the last column of the sheet that the tile reads").toBeLessThanOrEqual(SLEEVE_TILE_FILM.sheetPx[0]);
    expect(timesRound(SLEEVE_TILE_FILM), "times the film tile goes round the sleeve: a whole number, so it closes").toBe(3);
    const j = joinsOf(tile);
    // thread px by the sheet's own colour: redder than blue. The sheet's thread rows hold hundreds; the tile none.
    const warm = (p: Picture, y: number): number => { let n = 0; for (let x = 0; x < p.width; x++) { const i = (y * p.width + x) * 3; if (p.rgb[i]! > p.rgb[i + 2]! * 1.05 && p.rgb[i]! > 110) n++; } return n; };
    let tileWarm = 0;
    for (let y = 0; y < h; y++) tileWarm = Math.max(tileWarm, warm(tile, y));
    const sheetWarm = Math.min(...FILM_THREAD_ROWS.map((y) => warm(sheet, y)));
    console.log(`[sleeve-tile] (f) film: the tile ${tile.width} x ${tile.height}, ${fs.statSync(file).size} bytes; rows ${firstRead} to ${lastRead} of the sheet ${sheet.width} x ${sheet.height} (plain rows ${FILM_PLAIN_ROWS[0]} to ${FILM_PLAIN_ROWS[1]}); worst px off the cut's rule ${worst.toFixed(2)} of 255; thread px in a row: the tile's most ${tileWarm}, the sheet's thread rows' least ${sheetWarm}; ` +
      `the mean step of Lum: last row to first ${j.rowJoin.toFixed(1)}, inside ${j.rowsMean.toFixed(1)} in the mean and ${j.rowsMost.toFixed(1)} at the most; last column to first ${j.colJoin.toFixed(1)}, inside ${j.colsMean.toFixed(1)} and ${j.colsMost.toFixed(1)}`);
    expect([tile.width, tile.height], "the tile's size").toEqual([w, h]);
    expect([sheet.width, sheet.height], "the sheet's size").toEqual([...SLEEVE_TILE_FILM.sheetPx]);
    expect(firstRead, "the first row of the sheet that the tile reads").toBeGreaterThanOrEqual(FILM_PLAIN_ROWS[0]);
    expect(lastRead, "the last row of the sheet that the tile reads").toBeLessThanOrEqual(FILM_PLAIN_ROWS[1]);
    expect(worst, "the worst px off what the sheet's rows give, of 255").toBeLessThanOrEqual(1);
    expect(sheetWarm, "thread px in each of the sheet's thread rows (the reading finds thread where it is)").toBeGreaterThan(300);
    expect(tileWarm, "thread px in any row of the tile").toBe(0);
    expect(j.rowJoin, "the step across the join of the rows, against the largest step between neighbouring rows inside").toBeLessThanOrEqual(j.rowsMost);
    expect(j.colJoin, "the step across the join of the columns, against the largest step between neighbouring columns inside").toBeLessThanOrEqual(j.colsMost);
  });

  it("(g) the film right hand given the film tile names the rule on the sleeve's own material alone, with no `_part` in its program, at the mesh's own place along the forearm", async () => {
    await withWindow(async () => {
      const root = await fromDisk("film");
      const tile = aTile();
      const rig: ClayHandRig = captureClayHandRest(root, { sleeveTile: tile, sleeveTileOf: SLEEVE_TILE_FILM });
      const named = rig.sleeveTile;
      expect(named, "the film hand's rig names the rule (sleeveTile)").toBeDefined();
      let cloth: THREE.Material | undefined, others = 0, rowsOff = 0, read = 0;
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || /_shadow/i.test(mesh.name)) return;
        for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
          if (SLEEVE.weaveAgain.test(m.name)) {
            cloth = m;
            const at = mesh.geometry.getAttribute("position"), uv = mesh.geometry.getAttribute("uv");
            for (let i = 0; i < at.count; i++) {
              const z = at.getZ(i);
              if (z < 0.06 || z > 0.25) continue;
              read++;
              rowsOff = Math.max(rowsOff, Math.abs(named!.v0 + named!.perM * z - uv.getY(i)) * SLEEVE_TILE_FILM.sheetPx[1]);
            }
          } else if ((m.userData as { sleeveTile?: number }).sleeveTile !== undefined) others++;
        }
      });
      expect(cloth, "the film sleeve's own material").toBeDefined();
      const program = blank();
      (cloth!.onBeforeCompile as unknown as (s: Program, r: unknown) => void)(program, null);
      const ribsAMetre = Math.abs(named!.perM) * 134;
      console.log(`[sleeve-tile] (g) film: the sheet's place along the forearm by the mesh: v = ${named!.v0.toFixed(4)} + (${named!.perM.toFixed(4)}) a metre (${ribsAMetre.toFixed(0)} ribs a metre); over ${read} vertices from 0.06 to 0.25 m the line is at most ${rowsOff.toFixed(2)} rows off; materials other than the cloth's given the rule: ${others}; the program ${program.vertexShader.includes("_part") ? "names" : "does not name"} _part`);
      expect(read, "vertices of the film forearm's sleeve read").toBeGreaterThan(300);
      expect(rowsOff, "the line's row off a vertex's own, rows of the sheet").toBeLessThanOrEqual(ROWS_OFF_MOST);
      expect(named!.perM, "the sheet's rows run up the sheet as the arm goes up").toBeLessThan(0);
      expect(others, "materials other than the cloth's that were given the rule").toBe(0);
      expect(program.vertexShader.includes("_part"), "the film program names _part").toBe(false);
      expect(program.vertexShader.includes(`uniform float ${SLEEVE_TILE_GLSL.stretchUniform};`) && program.vertexShader.includes("vSleeveTile = vec3("), "the vertex program carries the tile's place").toBe(true);
      expect(program.vertexShader.includes(`* ${SLEEVE_TILE_FILM.sheetPx[1].toFixed(1)} - ${SLEEVE_TILE_FILM.firstRow.toFixed(1)} ) / ${SLEEVE_TILE_FILM.px[1].toFixed(1)} * ${SLEEVE_TILE_FILM.fine.toFixed(4)}`), "the tile's rows are the film cut's, laid finer by `fine`").toBe(true);
      expect(program.fragmentShader.indexOf(`texture2D( ${SLEEVE_TILE_GLSL.tileUniform},`), "the tile's lookup stands before the sheet's own").toBeLessThan(program.fragmentShader.indexOf("#include <map_fragment>"));
      expect(program.fragmentShader.indexOf(`texture2D( ${SLEEVE_TILE_GLSL.tileUniform},`), "the tile's lookup in the fragment program").toBeGreaterThanOrEqual(0);
      expect(program.uniforms[SLEEVE_TILE_GLSL.tileUniform]?.value, "the program's tile is the one handed in").toBe(tile);
    });
  });

  it("(i) the tile's share goes by the arm's stretch on both tiers: none inside the reach, all of it from stretch 1.4 on and at the far press", async () => {
    await withWindow(async () => {
      for (const [tier, of] of [["rough", SLEEVE_TILE], ["film", SLEEVE_TILE_FILM]] as const) {
        const root = await fromDisk(tier);
        const rig: ClayHandRig = captureClayHandRest(root, { sleeveTile: aTile(), sleeveTileOf: of });
        expect(rig.sleeveTile, `${tier}: the rig names the rule`).toBeDefined();
        let cloth: THREE.Material | undefined;
        if (tier === "rough") cloth = materialOf(root);
        else
          root.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh || /_shadow/i.test(mesh.name)) return;
            for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) if (SLEEVE.weaveAgain.test(m.name)) cloth = m;
          });
        expect(cloth, `${tier}: the sleeve's material`).toBeDefined();
        const program = blank();
        (cloth!.onBeforeCompile as unknown as (s: Program, r: unknown) => void)(program, null);
        // the share is the last number of the tile's place; its last factor is a smoothstep on the stretch handed in
        const found = new RegExp(`\\* smoothstep\\( 1\\.0, ([0-9.]+), ${SLEEVE_TILE_GLSL.stretchUniform} \\) \\);`).exec(program.vertexShader);
        expect(found, `${tier}: the tile's share is multiplied by a smoothstep on the stretch handed to the program, from 1.0`).not.toBeNull();
        const full = Number(found![1]);
        /** The program's own reckoning (GLSL's smoothstep) for an arm drawn `stretch` times its built length. */
        const share = (stretch: number): number => {
          const t = Math.min(1, Math.max(0, (sleeveTileStretch(stretch, of.pull) - 1) / (full - 1)));
          return t * t * (3 - 2 * t);
        };
        console.log(`[sleeve-tile] (i) ${tier}: the share by the stretch: at 1 ${share(1)}, at 1.1 ${share(1.1).toFixed(3)}, at 1.2 ${share(1.2).toFixed(3)}, at 1.3 ${share(1.3).toFixed(3)}, at 1.4 ${share(1.4).toFixed(6)}, at the far press (7.548) ${share(7.548)}; the program's full mark ${full} of the stretch handed in`);
        expect(of.fullAtStretch, `${tier}: the stretch from which the tile has all of it`).toBe(1.4);
        for (const at of [0.8, 1, 1.1, 1.2, 1.3, 1.4, 2, 7.548]) expect(sleeveTileShare(at, of), `${tier}: sleeve.ts's own reckoning at stretch ${at} is the program's`).toBeCloseTo(share(at), 5);
        expect(share(1), `${tier}: inside the reach`).toBe(0);
        expect(share(0.8), `${tier}: a piece not drawn longer`).toBe(0);
        expect(share(1.2), `${tier}: half way`).toBeGreaterThan(0.2);
        expect(share(1.2), `${tier}: half way`).toBeLessThan(0.8);
        expect(share(1.4), `${tier}: from stretch 1.4 on`).toBeCloseTo(1, 5);
        expect(share(7.548), `${tier}: at the far press`).toBe(1);
      }
    });
  });
});
