// THE MEN'S HAIR BY DIRECTION, made from their built heads (the lead's B11140, Dec 17, 2026: "Measure against the
// actual masks by tier"). `npx tsx src/shop/hairmap.tool.ts` writes src/shop/hairmap.json; tests/shop.hairmap.test.ts
// holds the file equal to this tool on the film heads and counts where the rough heads differ.
//
// For each man, each point of his head's skin (and of Donnie's mesh `hair`) is put in his head's own axes as drawn
// (metres from the middle of world.men.<man>.headDrawn; +x his left, +y up, +z his forward), divided by the half
// sizes, and filed by the direction from the middle: HAIR_MAP.up bands of height (the sine of the way up, even
// steps, the lowest first) by HAIR_MAP.round bands round (from his back, by his right, his front, his left). A cell
// is hair where, of its points within HAIR_MAP.shell of the outermost, the hair's are no fewer than the skin's.
//   Sal, "grey": the paint mask `sides` of src/faces/hair.regions.json. "grown": the mask `scalp` (the tonic's shell).
//   Vince, "hair": the points of `_PART` 6. Donnie, "hair": the mesh `hair`.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { headOf } from "../faces/head";
import regions from "../faces/hair.regions.json";
import donnieHead from "../scenes/donnie/built/head.json";
import salSteps from "../scenes/sal/built/headsteps.json";
import { placesOf } from "../scenes/sal/built/places.tool";
import { joinFromDisk, parseGlb } from "../scenes/sal/built/testing";
import vinceHead from "../scenes/vince/built/head.json";

export type Tier = "film" | "rough";
export const HAIR_MAP = { up: 12, round: 24, shell: 0.12 } as const;
export const HAIR_MAP_FILE = join(dirname(fileURLToPath(import.meta.url)), "hairmap.json");
const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The cell of a place given in a head's own axes over its half sizes: [band up, band round]. */
export const cellOf = (n: readonly number[]): [number, number] => {
  const len = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
  const up = Math.min(HAIR_MAP.up - 1, Math.max(0, Math.floor(((n[1]! / len + 1) / 2) * HAIR_MAP.up)));
  const round = Math.min(HAIR_MAP.round - 1, Math.max(0, Math.floor(((Math.atan2(n[0]!, n[2]!) + Math.PI) / (2 * Math.PI)) * HAIR_MAP.round)));
  return [up, round];
};
interface Point { n: [number, number, number]; hair: Record<string, boolean> }
const rowsOf = (points: Point[], kind: string): { rows: string[]; hair: number; skin: number } => {
  const cells: { out: number; hair: boolean }[][] = Array.from({ length: HAIR_MAP.up * HAIR_MAP.round }, () => []);
  let hair = 0;
  for (const p of points) {
    const [u, r] = cellOf(p.n);
    cells[u * HAIR_MAP.round + r]!.push({ out: Math.hypot(...p.n), hair: p.hair[kind] === true });
    if (p.hair[kind]) hair++;
  }
  const rows: string[] = [];
  for (let u = 0; u < HAIR_MAP.up; u++) {
    let row = "";
    for (let r = 0; r < HAIR_MAP.round; r++) {
      const c = cells[u * HAIR_MAP.round + r]!;
      const most = Math.max(0, ...c.map((x) => x.out));
      const shell = c.filter((x) => x.out >= most - HAIR_MAP.shell);
      const h = shell.filter((x) => x.hair).length;
      row += h > 0 && h >= shell.length - h ? "#" : shell.length > 0 ? "." : " ";
    }
    rows.push(row);
  }
  return { rows, hair, skin: points.length - hair };
};
const bits = (b64: string, count: number): Uint8Array => {
  const raw = atob(b64);
  const o = new Uint8Array(count);
  for (let i = 0; i < count; i++) o[i] = (raw.charCodeAt(i >> 3) >> (i & 7)) & 1;
  return o;
};
const salPoints = async (tier: Tier): Promise<Point[]> => {
  const man = await joinFromDisk(tier);
  try {
    placesOf(man, { body: "", head: "" });
    man.root.updateMatrixWorld(true);
    const skin = man.head.skins[0]!.mesh;
    const back = man.body.head.matrixWorld.clone().invert();
    const count = skin.geometry.attributes.position!.count;
    const row = (regions as unknown as { men: { sal: Record<string, { points: number; sides: string; scalp: string }> } }).men.sal[tier]!;
    if (row.points !== count) throw new Error(`sal ${tier}: the masks are of ${row.points} points, the head has ${count}`);
    const sides = bits(row.sides, count);
    const scalp = bits(row.scalp, count);
    const mid = (salSteps as unknown as { middleOwn: number[] }).middleOwn;
    const half = (salSteps as unknown as { halfM: number[] }).halfM;
    const out: Point[] = [];
    for (let i = 0; i < count; i++) {
      const own = skin.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.matrixWorld).applyMatrix4(back);
      out.push({ n: [(own.x - mid[0]!) / half[0]!, (own.y - mid[1]!) / half[1]!, (own.z - mid[2]!) / half[2]!], hair: { grey: sides[i] === 1, grown: scalp[i] === 1 } });
    }
    return out;
  } finally {
    man.dispose();
  }
};
const otherPoints = async (man: "vince" | "donnie", tier: Tier): Promise<Point[]> => {
  const file = await parseGlb(join(repo, "public", "assets", "men", `${man}-head.${tier}.glb`));
  const head = headOf(man === "vince" ? "Vince" : "Donnie", tier, file.scene);
  head.root.updateMatrixWorld(true);
  const table = (man === "vince" ? vinceHead : donnieHead) as unknown as { middleOwn: number[]; halfM: number[] };
  const out: Point[] = [];
  const p = new THREE.Vector3();
  head.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh.name !== "head" && mesh.name !== "hair")) return;
    const skirt = typeof mesh.userData?.skirtBelowY === "number" ? (mesh.userData.skirtBelowY as number) : -Infinity;
    const at = mesh.geometry.getAttribute("position");
    const part = mesh.geometry.getAttribute("_part");
    for (let i = 0; i < at.count; i++) {
      p.fromBufferAttribute(at, i);
      if (p.y < skirt) continue;
      head.root.worldToLocal(mesh.localToWorld(p));
      const hair = mesh.name === "hair" || (man === "vince" && part !== undefined && Math.round(part.getX(i)) === 6);
      out.push({ n: [(p.x - table.middleOwn[0]!) / table.halfM[0]!, (p.y - table.middleOwn[1]!) / table.halfM[1]!, (p.z - table.middleOwn[2]!) / table.halfM[2]!], hair: { hair } });
    }
  });
  return out;
};
export interface HairMap { about: string; up: number; round: number; shell: number; men: Record<string, Record<string, string[]>> }
export const hairMapOnDisk = async (tier: Tier): Promise<{ map: HairMap; counts: Record<string, { hair: number; skin: number }> }> => {
  const sal = await salPoints(tier);
  const vince = await otherPoints("vince", tier);
  const donnie = await otherPoints("donnie", tier);
  const counts: Record<string, { hair: number; skin: number }> = {};
  const of = (name: string, points: Point[], kind: string): string[] => {
    const got = rowsOf(points, kind);
    counts[name] = { hair: got.hair, skin: got.skin };
    return got.rows;
  };
  const map: HairMap = {
    about: "Made by `npx tsx src/shop/hairmap.tool.ts` from the film heads. Do not edit by hand. Where each man has hair, by the direction from the middle of his head as drawn in his head's own axes over its half sizes: rows from the lowest band of height to the highest, a row's letters round from his back by his right, his front and his left; # hair, . skin, a blank no point. Read by src/shop/clipzone.ts.",
    up: HAIR_MAP.up,
    round: HAIR_MAP.round,
    shell: HAIR_MAP.shell,
    men: { Sal: { grey: of("Sal.grey", sal, "grey"), grown: of("Sal.grown", sal, "grown") }, Vince: { hair: of("Vince.hair", vince, "hair") }, Donnie: { hair: of("Donnie.hair", donnie, "hair") } },
  };
  return { map, counts };
};
export const hairMapText = (m: HairMap): string => `${JSON.stringify(m, null, 1)}\n`;

const main = async (): Promise<void> => {
  const { map, counts } = await hairMapOnDisk("film");
  writeFileSync(HAIR_MAP_FILE, hairMapText(map));
  console.log(`hairmap: wrote ${HAIR_MAP_FILE}; ${Object.entries(counts).map(([k, v]) => `${k} ${v.hair} hair points, ${v.skin} others`).join("; ")}`);
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) void main();
void readFileSync;
