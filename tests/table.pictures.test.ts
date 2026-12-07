/**
 * THE TABLE'S PICTURES ON THE ROUGH TIER, BY NAME AND SIZE, AND THEIR SUM (the lead's B1685 (3), Dec 6, 2026:
 * "Cuts 2, 3 and 4 (4.36 MB): they land in one commit of their own, the row first (the sizes by name and the
 * table's sum on the rough tier), after you read the same measure on two more frames: the seat looking down
 * at its own hands and held cards over the felt, and the eye leaned 0.30 m toward the table's middle. A cut
 * lands if it stays at or under 4 px of 2560x1440 and at most 4 levels on all three frames; a cut that shows
 * on any frame is left out and named.").
 *
 * What is read: every picture in the two rough files, its width and height from its own bytes (PNG or JPEG).
 * What a picture costs on the card is counted as the page uploads it: four bytes a point and every smaller
 * level down to one point (halved and rounded down at each level).
 *
 * THE CUTS THAT LANDED (made from the committed file by pipeline/look/bench/table_pack/far_pictures.py of
 * agent/table-pack, the mean of each block of points, the picture's own format):
 *   the roughness pictures of the side table (512 to 256), of the table's wood, of the rail's tape and of the
 *   side crate (each 256 to 128); the keys' three pictures (256 to 64); the glass's roughness picture (256 to 64).
 *   MEASURED on seven frames: the seat, the look down from the seat at (0, 0.80, 0.50) and the eye leaned 0.30 m
 *   to the table's middle, each with the hands flat on the felt (hand.before-draw, frame 33) and with the fan
 *   held in the right hand (hand.whole, frame 2300); and the seat at frame 33 of hand.whole.
 *   All eight together, the files' own bytes, hands on the felt: seat 2 px (3 levels the most), look down 1 px
 *   (3 levels), leaned 0 px (1 level). Each alone on the four frames of hand.whole: 0 px for all but the table's
 *   wood (2 px on one frame, 3 levels the most) and the glass (2 px on two frames, 3 levels the most). The same
 *   frame drawn twice with nothing changed: 0 px, each time.
 * CUT 1, THE FELT'S ROUGHNESS PICTURE, 1024 TO 256 (the lead's B1722 (1), Dec 6, 2026: "cut 1 (the felt's
 * roughness at 256, 5.00 MB) lands with cut 3. Commit it on your branch with its row (the picture's size, and
 * the card's reading before and after as MEASURED)"). It did not land by the bar of 4 px: MEASURED on the two
 * frames with the hands on the felt, the seat 11 px that differ by more than 2 levels, none by more than 4, 4
 * levels the most; the look down 7 px, none by more than 4, 4 levels the most. It landed by the lead's ruling
 * after two readers read four pairs blind (STATED by the lead: "not told from 1024 in any of the four pairs").
 *   MEASURED, the sum before this cut: 67,370,896 bytes (64.25 MB; 67.54 MB with the ranking card's face).
 *   The picture alone: 5,592,404 bytes on the card at 1024, 349,524 at 256.
 * LEFT OUT, because they show (px that differ by more than 2 levels of 255, and the most levels, the page's own
 * picture on the rough tier at 2560x1440 with the small picture put in place of the file's):
 *   the rail's roughness picture at half size (1024 by 256 to 512 by 128): 2,408 px on the look down with the
 *   fan held, 13 levels the most; 149 px leaned, 8 levels; 17 px from the seat;
 *   the glass's roughness picture at 16 and at 4: 5 and 6 levels the most on the look down and leaned;
 *   the ashtray's roughness picture: not read (the page's picture of it was not found by name), so not cut.
 * MEASURED before: 84 pictures, 70,516,624 bytes (67.25 MB). After: 62,128,016 bytes (59.25 MB).
 * The ranking card's face is not in a file (the page draws it, 684 by 947: 3.29 MB more); with it the table's
 * pictures on the rough tier are 62.54 MB, 70.54 MB before.
 *
 * No film file is read here: the film tier's pictures are not changed.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Every picture of the two rough files: its name, its width and its height. */
const SIZES: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>> = {
  "public/models/table/table.rough.glb": {
    "table.felt.mat_albedo": [1024, 1024],
    "table.felt.mat_normal": [1024, 1024],
    "table.felt.mat_roughness": [256, 256], // was 1024 by 1024
    "table.rail.mat_albedo": [1024, 256],
    "table.rail.mat_normal": [1024, 256],
    "table.rail.mat_roughness": [1024, 256],
    "table.rail.tape.mat_albedo": [256, 256],
    "table.rail.tape.mat_normal": [256, 256],
    "table.rail.tape.mat_roughness": [128, 128], // was 256 by 256
    "table.side-crate.mat_albedo": [256, 256],
    "table.side-crate.mat_normal": [256, 256],
    "table.side-crate.mat_roughness": [128, 128], // was 256 by 256
    "table.side-table.mat_albedo": [512, 512],
    "table.side-table.mat_normal": [512, 512],
    "table.side-table.mat_roughness": [256, 256], // was 512 by 512
    "table.table.mat_albedo": [256, 256],
    "table.table.mat_normal": [256, 256],
    "table.table.mat_roughness": [128, 128], // was 256 by 256
    "table.the-line.mat_albedo": [128, 128],
    "table.the-line.mat_normal": [128, 128],
    "table.the-line.mat_roughness": [128, 128],
  },
  "public/models/table/table_props.rough.glb": {
    "beer_bottle_512": [512, 512],
    "beer_carrier_512": [512, 512],
    "cards_atlas_512": [1024, 640],
    "prop.ashtray.ash.mat_albedo": [256, 256],
    "prop.ashtray.ash.mat_norm": [256, 256],
    "prop.ashtray.ash.mat_rough": [256, 256],
    "prop.ashtray.mat_albedo": [256, 256],
    "prop.ashtray.mat_norm": [256, 256],
    "prop.ashtray.mat_rough": [256, 256],
    "prop.bbottle.mat_metal-prop.bbottle.mat_rough": [256, 256],
    "prop.bbottle.mat_norm": [256, 256],
    "prop.bcase.mat_norm": [256, 256],
    "prop.bcase.mat_rough": [256, 256],
    "prop.caps.mat_albedo": [256, 256],
    "prop.caps.mat_metal-prop.caps.mat_rough": [256, 256],
    "prop.caps.mat_norm": [256, 256],
    "prop.cards.mat_norm": [1024, 640],
    "prop.cards.mat_rough": [1024, 640],
    "prop.cbox.mat_albedo": [256, 256],
    "prop.cbox.mat_metal-prop.cbox.mat_rough": [256, 256],
    "prop.cbox.mat_norm": [256, 256],
    "prop.cigar.mat_albedo": [256, 256],
    "prop.cigar.mat_norm": [256, 256],
    "prop.cigar.mat_rough": [256, 256],
    "prop.cutter.mat_albedo": [256, 256],
    "prop.cutter.mat_norm": [256, 256],
    "prop.cutter.mat_rough": [256, 256],
    "prop.dice.mat_albedo": [512, 512],
    "prop.dice.mat_norm": [512, 512],
    "prop.dice.mat_rough": [512, 512],
    "prop.glass.mat_albedo": [256, 256],
    "prop.glass.mat_norm": [256, 256],
    "prop.glass.mat_rough": [64, 64], // was 256 by 256
    "prop.keys.mat_albedo": [64, 64], // was 256 by 256
    "prop.keys.mat_metal-prop.keys.mat_rough": [64, 64], // was 256 by 256
    "prop.keys.mat_norm": [64, 64], // was 256 by 256
    "prop.lighter.mat_albedo": [256, 256],
    "prop.lighter.mat_metal-prop.lighter.mat_rough": [256, 256],
    "prop.lighter.mat_norm": [256, 256],
    "prop.liquid.mat_albedo": [256, 256],
    "prop.liquid.mat_norm": [256, 256],
    "prop.liquid.mat_rough": [256, 256],
    "prop.match.mat_albedo": [256, 256],
    "prop.match.mat_norm": [256, 256],
    "prop.match.mat_rough": [256, 256],
    "prop.opener.mat_albedo": [256, 256],
    "prop.opener.mat_norm": [256, 256],
    "prop.opener.mat_rough": [256, 256],
    "prop.pbowl.mat_albedo": [256, 256],
    "prop.pbowl.mat_norm": [256, 256],
    "prop.pbowl.mat_rough": [256, 256],
    "prop.peanut.mat_albedo": [256, 256],
    "prop.peanut.mat_norm": [256, 256],
    "prop.peanut.mat_rough": [256, 256],
    "prop.roll.mat_norm": [256, 256],
    "prop.roll.mat_rough": [256, 256],
    "prop.stack.mat_norm": [512, 512],
    "prop.stack.mat_rough": [512, 512],
    "prop.wbottle.mat_norm": [256, 256],
    "prop.wbottle.mat_rough": [256, 256],
    "roll_512": [512, 512],
    "stack_512": [512, 512],
    "whiskey_bottle_512": [512, 512],
  },
};
/** The bytes of all of them on the card, every level counted. */
const SUM_BYTES = 62128016;

/** Width and height of a PNG or a JPEG, from its own bytes. */
const sizeOf = (b: Buffer, what: string): [number, number] => {
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  expect(b.readUInt16BE(0), `${what}: neither a PNG nor a JPEG`).toBe(0xffd8);
  let at = 2;
  while (at + 9 < b.length) {
    expect(b[at], `${what}: a JPEG marker at byte ${at}`).toBe(0xff);
    const mark = b[at + 1]!;
    // The frame's header (SOF0 to SOF15, but not the tables DHT, JPG and DAC that share the range).
    if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc) return [b.readUInt16BE(at + 7), b.readUInt16BE(at + 5)];
    at += 2 + b.readUInt16BE(at + 2);
  }
  throw new Error(`${what}: no frame header in the JPEG`);
};
/** The bytes of a picture on the card: four a point, and every level down to one point. */
const onCard = (w: number, h: number): number => {
  let sum = 0;
  for (;;) {
    sum += w * h * 4;
    if (w === 1 && h === 1) return sum;
    w = Math.max(1, w >> 1);
    h = Math.max(1, h >> 1);
  }
};
const picturesOf = (file: string): { name: string; w: number; h: number }[] => {
  const buf = readFileSync(resolve(process.cwd(), file));
  expect(buf.readUInt32LE(0), `${file}: a glTF file`).toBe(0x46546c67);
  const jlen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8")) as { images?: { name?: string; bufferView: number }[]; bufferViews: { byteOffset?: number; byteLength: number }[] };
  const bin = 20 + jlen + 8;
  return (json.images ?? []).map((im, i) => {
    const v = json.bufferViews[im.bufferView]!;
    const name = im.name ?? `picture ${i}`;
    const [w, h] = sizeOf(buf.subarray(bin + (v.byteOffset ?? 0), bin + (v.byteOffset ?? 0) + v.byteLength), `${file}, ${name}`);
    return { name, w, h };
  });
};

describe("the table's pictures on the rough tier (B1685, 3)", () => {
  it("each picture of the two rough files has the size named here, and their sum on the card is 59.25 MB", () => {
    let sum = 0;
    let count = 0;
    const wrong: string[] = [];
    for (const [file, want] of Object.entries(SIZES)) {
      const got = picturesOf(file);
      expect(got.map((p) => p.name).sort(), `${file}: the pictures by name`).toEqual(Object.keys(want).sort());
      for (const p of got) {
        const [w, h] = want[p.name]!;
        if (p.w !== w || p.h !== h) wrong.push(`${p.name} is ${p.w} by ${p.h}, named ${w} by ${h}`);
        sum += onCard(p.w, p.h);
        count++;
      }
    }
    console.log(`MEASURED the table's pictures in the two rough files: ${count} pictures, ${sum} bytes on the card (${(sum / 1048576).toFixed(2)} MB), every level counted; ${wrong.length} of another size than named${wrong.length ? ": " + wrong.join("; ") : ""}`);
    expect(wrong, "pictures of another size than named").toEqual([]);
    expect(count).toBe(84);
    expect(sum, "bytes on the card").toBe(SUM_BYTES);
  });
});
