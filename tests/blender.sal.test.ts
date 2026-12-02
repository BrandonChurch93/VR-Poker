// SAL'S BUILT BODY, READ FROM THE BUILT FILE (pipeline/blender/sal; the lead, B209 and B218).
// The files are made by `bash pipeline/blender/sal/make_body.sh` (or `... make_body.sh quick`) into out/work/sal/,
// which is git-ignored. With no file on the machine the tests are SKIPPED and say so. A skip is not a pass: run the
// line above first. SAL_BODY_DIR names another folder of built files.
//
// What this file MEASURES on the built file and its record:
//   1. THE COLOURS. Each of the 8 materials' `pbrMetallicRoughness.baseColorFactor` is `body.json`'s colour (a screen
//      value) turned to linear light, to 0.002. glTF reads that field as linear light, so a screen value written
//      there as it stands draws lighter than `body.json` says.
//   2. THE CIGAR'S STEPS. The key `cigar` of the record is in the four performances in which a hand takes the cigar
//      from his mouth, gives the steps of the hand-over's table, and is in no other performance.
//   3. WHICH ASKED ACTION A PERFORMANCE SHOWS. The key `shows` is in every row; the words are those of the game's
//      own list (`src/scenes/sal/character.ts`, `business`); "puff his cigar" has three different moves and
//      "square the deck" one, and his tell is not one of the puffs.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SAL } from "../src/scenes/sal/character";

const DIR = process.env.SAL_BODY_DIR ?? "out/work/sal";
const FILM = `${DIR}/sal-body.film.glb`;
const ROUGH = `${DIR}/sal-body.rough.glb`;
const RECORD = `${DIR}/record.seated.film.json`;
const BODY = "pipeline/blender/sal/body.json";

/** The 8 material names (HANDOVER.md, section 0.3; kept as they are, B202) with the meshes that wear them. */
const NAMES: Record<string, string[]> = {
  sal_clay_skin: ["sal_body"],
  sal_cloth_shirt: ["sal_shirt"],
  sal_cloth_tie: ["sal_tie"],
  sal_cloth_pinstripe: ["sal_waistcoat", "sal_jacket", "sal_trousers"],
  sal_button: ["sal_buttons"],
  sal_cloth_square: ["sal_pocket_square"],
  sal_leather_shoe: ["sal_shoes"],
  sal_metal_ring: ["sal_ring"],
};

/** A screen value (sRGB, 0 to 1) turned to linear light: the rule of the sRGB standard (IEC 61966-2-1). */
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

interface FileDoc {
  materials?: { name?: string; pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: unknown } }[];
  meshes?: { name?: string; primitives: { material?: number }[] }[];
  textures?: unknown[];
  animations?: { name?: string }[];
}
const docOf = (file: string): FileDoc => {
  const bytes = readFileSync(file);
  expect(bytes.toString("latin1", 0, 4)).toBe("glTF");
  const size = bytes.readUInt32LE(12);
  expect(bytes.toString("latin1", 16, 20)).toBe("JSON");
  return JSON.parse(bytes.toString("utf8", 20, 20 + size)) as FileDoc;
};

interface Mark { step: number; seconds: number; pose: string }
interface Row {
  name: string;
  id: string;
  steps: number;
  moveSha: string;
  held: number[];
  heldNames: string[];
  shows?: string[];
  cigar?: { node: string; close: Mark; away: Mark; back: Mark; leaves: Mark };
}
const rowsOf = (): Row[] => (JSON.parse(readFileSync(RECORD, "utf8")) as { actions: { performances: Row[] } }).actions.performances;
const stepHz = (): number => (JSON.parse(readFileSync("config/showcase.json", "utf8")) as { clock: { puppetStepHz: number } }).clock.puppetStepHz;

describe("Sal's built body: the colours of its 8 materials are body.json's, in linear light", () => {
  const colours = JSON.parse(readFileSync(BODY, "utf8")).names as Record<string, [string, string, number[]] | string>;
  for (const file of [FILM, ROUGH]) {
    const there = existsSync(file);
    it.skipIf(!there)(`${file}: 8 materials, each named, none with a picture, each mesh wearing its own`, () => {
      const doc = docOf(file);
      expect((doc.materials ?? []).map((m) => m.name).sort()).toEqual(Object.keys(NAMES).sort());
      expect(doc.textures ?? []).toEqual([]);
      for (const [slot, meshes] of Object.entries(NAMES)) {
        for (const mesh of meshes) {
          const m = (doc.meshes ?? []).find((x) => x.name === mesh);
          expect(m, `the mesh ${mesh}`).toBeDefined();
          for (const p of m!.primitives) expect(doc.materials![p.material!].name, `${mesh} wears`).toBe(slot);
        }
      }
    });
    it.skipIf(!there)(`${file}: every baseColorFactor is body.json's colour turned to linear light, to 0.002`, () => {
      const doc = docOf(file);
      for (const [slot, meshes] of Object.entries(NAMES)) {
        const entry = colours[meshes[0]] as [string, string, number[]];
        expect(entry[0], `body.json names the slot of ${meshes[0]}`).toBe(slot);
        // every mesh that wears the slot says the same colour in body.json
        for (const mesh of meshes) expect((colours[mesh] as [string, string, number[]])[2], `${mesh} in body.json`).toEqual(entry[2]);
        const material = doc.materials!.find((m) => m.name === slot)!;
        // glTF: with no baseColorFactor in the file the factor is 1, 1, 1, 1
        const factor = material.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1];
        expect(material.pbrMetallicRoughness?.baseColorTexture, `${slot} has no picture`).toBeUndefined();
        entry[2].forEach((screen, k) => {
          expect(Math.abs(factor[k] - toLinear(screen)), `${slot}, number ${k}: the file ${factor[k]}, body.json ${screen} as linear light ${toLinear(screen).toFixed(4)}`).toBeLessThanOrEqual(0.002);
        });
        expect(factor[3]).toBe(1);
      }
    });
  }
});

describe("Sal's built body: the record says when a hand has the cigar, and which asked action a row shows", () => {
  const there = existsSync(RECORD) && existsSync(FILM);

  it.skipIf(!there)("every performance of the record is an animation of the film file, by name", () => {
    const names = new Set((docOf(FILM).animations ?? []).map((a) => a.name));
    const rows = rowsOf();
    expect(rows.length).toBe(names.size);
    for (const r of rows) expect(names.has(r.name), r.name).toBe(true);
  });

  it.skipIf(!there)("`cigar` is in the four performances that take it out, with the hand-over's steps, and in no other", () => {
    const hz = stepHz();
    // HANDOVER.md, section 0.3, "THE CIGAR": the fingers close, the hand is away with it, back at the mouth, gone again
    const asked: Record<string, [number, string, number, string, number, string, number, string]> = {
      "sal.action.idle-at-the-table.2": [5, "puff_reach", 12, "cigar_out", 49, "puff_reach", 58, "home"],
      "sal.action.sip.1": [9, "glass_grab", 16, "glass_up", 37, "glass_grab", 44, "table"],
      "sal.action.sip.2": [9, "glass_grab", 14, "glass_swirl_a", 54, "glass_grab", 61, "table"],
      "sal.action.sip.3": [9, "glass_grab", 14, "glass_up", 24, "glass_grab", 30, "table"],
    };
    const rows = rowsOf();
    expect(rows.filter((r) => r.cigar !== undefined).map((r) => r.name).sort()).toEqual(Object.keys(asked).sort());
    for (const [name, a] of Object.entries(asked)) {
      const row = rows.find((r) => r.name === name)!;
      const c = row.cigar!;
      expect(c.node).toBe("sal_hold_R");
      const got = [c.close, c.away, c.back, c.leaves];
      got.forEach((mark, k) => {
        expect(mark.step, `${name}, mark ${k}`).toBe(a[2 * k]);
        expect(mark.pose, `${name}, mark ${k}`).toBe(a[2 * k + 1]);
        expect(Math.abs(mark.seconds - mark.step / hz), `${name}, mark ${k}: seconds are the step over ${hz}`).toBeLessThanOrEqual(0.00006);
        // each mark is the first step of a held pose of the row's own list
        const at = row.held.indexOf(mark.step);
        expect(at, `${name}, mark ${k} is a held step`).toBeGreaterThanOrEqual(0);
        expect(row.heldNames[at]).toBe(mark.pose);
      });
      expect(c.close.step).toBeLessThan(c.away.step);
      expect(c.away.step).toBeLessThan(c.back.step);
      expect(c.back.step).toBeLessThan(c.leaves.step);
      expect(c.leaves.step).toBeLessThan(row.steps);
    }
  });

  it.skipIf(!there)("`shows` is in every row, in the game's own words; three different puffs, one squaring of the deck, the tell not among them", () => {
    const words = SAL.business.map((b) => b.action);
    const rows = rowsOf();
    for (const r of rows) {
      expect(Array.isArray(r.shows), `${r.name} has the key`).toBe(true);
      for (const w of r.shows!) expect(words, `${r.name} shows "${w}"`).toContain(w);
    }
    const showing = (w: string) => rows.filter((r) => r.shows!.includes(w));
    // every asked action of Sal's own business has a performance that names it
    for (const w of words) expect(showing(w).length, `"${w}"`).toBeGreaterThanOrEqual(1);
    const puffs = showing("puff his cigar");
    expect(puffs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(puffs.map((r) => r.moveSha)).size, "the puffs are different moves").toBe(puffs.length);
    expect(showing("square the deck").length).toBeGreaterThanOrEqual(1);
    // the faster puff is his tell and is not one of the puffs; no hand takes the cigar in a puff
    const tell = rows.find((r) => r.name === "sal.action.his-tell.1")!;
    expect(tell.shows).toEqual([]);
    for (const r of puffs) {
      expect(r.moveSha).not.toBe(tell.moveSha);
      expect(r.cigar, `${r.name}: the cigar stays in his mouth`).toBeUndefined();
    }
    // a row shows an action of the part it belongs to: the new rows are numbers of the idle part
    for (const r of [...puffs, ...showing("square the deck")]) expect(r.id).toBe("sal.action.idle-at-the-table");
  });
});
