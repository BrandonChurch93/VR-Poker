// The helper commands measure, parts and pack (kit/05-ARCHITECTURE.md, The helper commands;
// kit/07-QUALITY-BAR.md, Measures and Packs). Nothing here sleeps, reads the time or asks the network.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { patchBoxes, meanLinear, labOf, deltaE, patchMeasure, trendOf, steppingOf, flaggedPixels } from "../tools/lib/measures.mjs";
// @ts-expect-error plain JavaScript helper command
import { MEASURES } from "../tools/measure.mjs";
// @ts-expect-error plain JavaScript helper command
import { filesHash, flagsIn, shapeFaults, checkPart, STATES, flagNames } from "../tools/parts.mjs";
// @ts-expect-error plain JavaScript helper command
import { packOrder, itemName, piecesOf } from "../tools/pack.mjs";
// @ts-expect-error plain JavaScript helper command
import { REVIEWER_EDGE } from "../tools/lib/cli.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slow = 300_000; // a limit, not a wait
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const sha256 = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const tool = (name: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "tools", `${name}.mjs`), ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};
const picture = (file: string, source: string) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", source, "-frames:v", "1", file]);
const sizeOf = (file: string) => {
  const [width, height] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" }).trim().split(",").map(Number);
  return { width, height };
};
const flat = (width: number, height: number, colour: [number, number, number]) => {
  const data = Buffer.alloc(width * height * 3);
  for (let i = 0; i < data.length; i += 3) data.set(colour, i);
  return { width, height, data };
};

let dir = "";
let approved = "";
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vrp-checks-"));
  mkdirSync(join(dir, "references", "approved"), { recursive: true });
  approved = join(dir, "references", "approved", `checks-test-picture-${process.pid}.png`);
  picture(approved, "color=c=0x808080:s=320x180");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("measure", () => {
  it("lays out quality.measures.patchesPerView fixed patches that never touch an edge or each other", () => {
    const boxes = patchBoxes(cfg.quality.measures.patchesPerView);
    expect(boxes).toHaveLength(15);
    expect(boxes[0]).toEqual({ name: "r1c1", x: 0.05, y: 0.25 / 3, width: 0.1, height: 0.5 / 3 });
    expect(new Set(boxes.map((b: { name: string }) => b.name)).size).toBe(15);
    for (const b of boxes) {
      expect(b.x).toBeGreaterThan(0);
      expect(b.y).toBeGreaterThan(0);
      expect(b.x + b.width).toBeLessThan(1);
      expect(b.y + b.height).toBeLessThan(1);
    }
    expect(patchBoxes(15)).toEqual(boxes);
    expect(() => patchBoxes(0)).toThrow();
  });
  it("turns colours into Lab and distances", () => {
    expect(labOf([1, 1, 1]).map((v: number) => Math.round(v) + 0)).toEqual([100, 0, 0]);
    expect(labOf([0, 0, 0]).map((v: number) => Math.round(v) + 0)).toEqual([0, 0, 0]);
    const grey = meanLinear(flat(10, 10, [119, 119, 119]), { x: 0, y: 0, width: 1, height: 1 });
    expect(Math.round(labOf(grey.rgb)[0])).toBe(50); // sRGB 119 is the middle grey of L*
    expect(grey.pixels).toBe(100);
    const red = labOf(meanLinear(flat(4, 4, [255, 0, 0]), { x: 0, y: 0, width: 1, height: 1 }).rgb);
    expect(red.map((v: number) => Math.round(v))).toEqual([53, 80, 67]);
    expect(deltaE([50, 0, 0], [53, 4, 0])).toBe(5);
  });
  it("measures a frame against a picture: zero for the same picture, more for a brighter or tinted one", () => {
    const base = flat(100, 60, [120, 100, 80]);
    const same = patchMeasure(base, flat(200, 120, [120, 100, 80]), 15);
    expect(same).toMatchObject({ count: 15, meanDeltaE: 0, maxDeltaE: 0, meanLighter: 0 });
    const brighter = patchMeasure(flat(100, 60, [150, 130, 110]), base, 15);
    expect(brighter.meanDeltaE).toBeGreaterThan(5);
    expect(brighter.meanLighter).toBeGreaterThan(5);
    const tinted = patchMeasure(flat(100, 60, [120, 100, 140]), base, 15);
    expect(tinted.meanDeltaE).toBeGreaterThan(brighter.meanDeltaE);
    // One patch changed: only that patch moves, and it is named the worst.
    const one = flat(100, 60, [120, 100, 80]);
    for (let y = 0; y < 20; y++) for (let x = 80; x < 100; x++) one.data.set([255, 255, 255], (y * 100 + x) * 3);
    const m = patchMeasure(one, base, 15);
    expect(m.worst).toBe("r1c5");
    expect(m.patches.filter((p: { deltaE: number }) => p.deltaE > 0).map((p: { name: string }) => p.name)).toEqual(["r1c5"]);
    expect(m.lightSpread.frame).toBeGreaterThan(m.lightSpread.picture);
  });
  it("says whether a measure fell, held or rose against its last record", () => {
    expect(trendOf(10, null)).toEqual({ word: "first", change: null });
    expect(trendOf(10, 12)).toEqual({ word: "fell", change: -2 });
    expect(trendOf(10.02, 10)).toMatchObject({ word: "held" });
    expect(trendOf(12, 10)).toEqual({ word: "rose", change: 2 });
  });
  it("passes stepping only when every pose change lands on a step", () => {
    const per = cfg.clock.tickHz / cfg.clock.puppetStepHz;
    const held: number[] = [];
    for (let t = 0; t <= 60; t++) held.push(Math.floor(t / per), 1);
    expect(steppingOf({ rows: held, width: 2 }, per)).toMatchObject({ ticks: 61, changes: 15, offStep: 0, pass: true });
    const slid = [...held];
    slid[2 * 30] = 99; // a pose that changes between two steps, at tick 30, and back at 31
    expect(steppingOf({ rows: slid, width: 2 }, per)).toMatchObject({ pass: false, offStep: 2, firstOffStepTicks: [30, 31] });
    const smooth = Array.from({ length: 61 }, (_, t) => t / 60);
    expect(steppingOf({ rows: smooth, width: 1 }, per)).toMatchObject({ pass: false, changes: 60, offStep: 45 });
    expect(() => steppingOf({ rows: [0], width: 1 }, 1.5)).toThrow();
  });
  it("runs patches twice against a copy of the picture and keeps a record and a history", () => {
    const frame = join(dir, "frame.png");
    picture(frame, "color=c=0x909090:s=320x180");
    const out = join(dir, "patches.json");
    const before = sha256(approved);
    const a = tool("measure", "patches", "--frame", frame, "--picture", approved, "--view", "room.v1", "--out", out);
    expect(a.err).toBe("");
    expect(a.code).toBe(0);
    expect(a.out).toContain("No earlier record");
    const rec = JSON.parse(readFileSync(out, "utf8"));
    expect(rec).toMatchObject({ what: "measure.patches", view: "room.v1", passLine: null, sameShape: true, trend: { word: "first" }, frame: { sha256: sha256(frame) }, picture: { sha256: before } });
    expect(rec.result.count).toBe(cfg.quality.measures.patchesPerView);
    expect(rec.result.meanDeltaE).toBeGreaterThan(1);
    expect(rec.result.meanLighter).toBeGreaterThan(0);
    expect(rec.picture.readFrom).toContain(join("out", "work", "copies"));
    const b = tool("measure", "patches", "--frame", frame, "--picture", approved, "--view", "room.v1", "--out", out);
    expect(b.out).toContain("held");
    expect(readFileSync(out.replace(/\.json$/, ".history.jsonl"), "utf8").trim().split("\n")).toHaveLength(2);
    expect(sha256(approved)).toBe(before);
    rmSync(rec.picture.readFrom, { force: true });
  }, slow);
  it("names every row of the Measures table and answers wrong usage with exit 2", () => {
    const table = readFileSync(join(repo, "kit", "07-QUALITY-BAR.md"), "utf8").split("### Measures")[1].split("### Deliverable checks")[0];
    const rows = table.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Measure") && !l.startsWith("| ---"));
    expect(MEASURES).toHaveLength(rows.length);
    expect(tool("measure").code).toBe(2);
    expect(tool("measure", "nope").code).toBe(2);
    expect(tool("measure", "patches", "--frame", "x.png").code).toBe(2);
    expect(tool("measure", "stepping").code).toBe(2);
    const list = tool("measure", "list");
    expect(list.code).toBe(0);
    expect(list.out.split("\n")).toHaveLength(rows.length);
  }, slow);
});

describe("parts", () => {
  const NOTHING = createHash("sha256").digest("hex");
  const row = (id: string, more: Record<string, unknown> = {}) => ({ id, unit: "sal", group: "model", what: id, from: "test", state: "stand-in", files: [] as string[], standInHash: NOTHING, history: [{ state: "stand-in", at: "Dec 2, 2026, 1:05 AM MT", by: "test" }], ...more });
  const units = [...Object.keys(cfg.units), "code", "sound"];

  it("hashes a part's files as the register does: path, newline, bytes, sorted by path", () => {
    const base = join(dir, "hash");
    mkdirSync(base, { recursive: true });
    writeFileSync(join(base, "b.bin"), "B");
    writeFileSync(join(base, "a.bin"), "A");
    expect(filesHash([], base)).toBe(NOTHING);
    const want = createHash("sha256").update("a.bin\n").update("A").update("b.bin\n").update("B").digest("hex");
    expect(filesHash(["b.bin", "a.bin"], base)).toBe(want);
    expect(filesHash(["a.bin", "b.bin"], base)).toBe(want);
  });
  it("finds the flags a stand-in leaves in code, and not a comment or another function", () => {
    const text = ['// standIn("in.a.comment")', 'const u = "http://x"; standIn("sal.action.push-a-bet");', '/* stage.standIn("in.a.block", m) */ stage.standIn(\'sal.body\', mesh);', 'markStandIn("not.a.flag", o);'].join("\n");
    expect(flagsIn(text, "x.ts")).toEqual([
      { id: "sal.action.push-a-bet", file: "x.ts", line: 2 },
      { id: "sal.body", file: "x.ts", line: 3 },
    ]);
  });
  it("reads a flag whose id is put together in the code as every part its fixed words fit", () => {
    expect(flagNames("table.felt", "table.felt")).toBe(true);
    expect(flagNames("table.felt", "table.felt.edge")).toBe(false);
    expect(flagNames("${UNIT[man]}.body", "sal.body")).toBe(true);
    expect(flagNames("${UNIT[man]}.body", "sal.head")).toBe(false);
    expect(flagNames("${UNIT[man]}.${part}", "vince.head")).toBe(true);
    expect(flagNames("${UNIT[man]}.action.idle-at-the-table", "donnie.action.idle-at-the-table")).toBe(true);
    expect(flagNames("${UNIT[man]}.action.idle-at-the-table", "donnie.actionXidle-at-the-table")).toBe(false);
    const [flag] = flagsIn("standIn(`${UNIT[man]}.body`);", "men.ts");
    expect(flag.id).toBe("${UNIT[man]}.body");
    const built = { id: "sal.body", unit: "sal", group: "body", state: "built", files: [], standInHash: "" };
    expect(checkPart(built, [flag]).why.join(" ")).toContain("flagged as a stand-in in men.ts:1");
  });
  it("reads the register's shape", () => {
    expect(STATES).toEqual(["stand-in", "built", "fallback"]);
    expect(shapeFaults({ rows: [row("a"), row("b", { unit: "code" })] }, units)).toEqual([]);
    expect(shapeFaults({}, units)).toEqual(["PARTS.json has no rows"]);
    const faults = shapeFaults({ rows: [row("a"), row("a"), row("c", { unit: "nope" }), row("d", { state: "done" }), row("e", { standInHash: "x" }), row("f", { state: "built" })] }, units);
    expect(faults).toHaveLength(6);
    expect(faults.join("\n")).toMatch(/twice[\s\S]*not a key[\s\S]*not one of[\s\S]*last history entry[\s\S]*not a sha256[\s\S]*last history entry/);
  });
  it("passes a part only when it is not a stand-in, its files changed, and no flag is left: a relabel never passes", () => {
    const base = join(dir, "part");
    mkdirSync(join(base, "models"), { recursive: true });
    writeFileSync(join(base, "models", "sal.glb"), "a box");
    const asStandIn = filesHash(["models/sal.glb"], base);
    const built = [{ state: "stand-in" }, { state: "built" }];
    expect(checkPart(row("sal.body"), [], base)).toMatchObject({ pass: false, why: ["its state is stand-in"] });
    // Relabelled: the state says built, the file is the stand-in's.
    expect(checkPart(row("sal.body", { state: "built", files: ["models/sal.glb"], standInHash: asStandIn, history: built }), [], base).why).toEqual(["its files are the ones it had as a stand-in (a relabel)"]);
    // Relabelled with no file at all.
    expect(checkPart(row("sal.body", { state: "built", history: built }), [], base).pass).toBe(false);
    // Built, but a file it names is missing.
    expect(checkPart(row("sal.body", { state: "built", files: ["models/none.glb"], history: built }), [], base).why[0]).toMatch(/not there/);
    // Really built: the file changed.
    writeFileSync(join(base, "models", "sal.glb"), "the sculpted man");
    const real = row("sal.body", { state: "built", files: ["models/sal.glb"], standInHash: asStandIn, history: built });
    expect(checkPart(real, [], base)).toMatchObject({ pass: true, why: [] });
    expect(checkPart({ ...real, state: "fallback" }, [], base).pass).toBe(true);
    // Built, but the code still flags it.
    expect(checkPart(real, [{ id: "sal.body", file: "src/scenes/sal/index.ts", line: 9 }], base)).toMatchObject({ pass: false, why: ["flagged as a stand-in in src/scenes/sal/index.ts:9"] });
    expect(checkPart(real, [{ id: "sal.head", file: "x.ts", line: 1 }], base).pass).toBe(true);
  });
  it("counts the pixels a standins view flags", () => {
    const black = flat(10, 10, [0, 0, 0]);
    expect(flaggedPixels(black)).toMatchObject({ flagged: 0, pixels: 100 });
    black.data.set([255, 0, 200], 30);
    black.data.set([4, 4, 4], 60); // not black to the bit, and still not a flag
    expect(flaggedPixels(black)).toMatchObject({ flagged: 1, pixels: 100, part: 0.01 });
  });
  it("checks a register on disk: a unit fails while a part is a stand-in, a flag is left or a pixel is flagged", () => {
    const base = join(dir, "repo");
    mkdirSync(join(base, "parts"), { recursive: true });
    mkdirSync(join(base, "src", "scenes"), { recursive: true });
    mkdirSync(join(base, "models"), { recursive: true });
    writeFileSync(join(base, "models", "walls.glb"), "walls, built");
    const built = [{ state: "stand-in" }, { state: "built" }];
    const rows = [row("room.walls", { unit: "room", state: "built", files: ["models/walls.glb"], history: built }), row("room.floor", { unit: "room" }), row("sal.body")];
    const file = join(base, "parts", "PARTS.json");
    const record = join(dir, "parts.json");
    const write = () => writeFileSync(file, JSON.stringify({ note: "test", made: "test", rows }));
    write();
    writeFileSync(join(base, "src", "scenes", "room.ts"), 'stage.standIn("room.floor", mesh);\n');
    const clean = join(dir, "standins-clean.png");
    const flagged = join(dir, "standins-flagged.png");
    picture(clean, "color=c=black:s=64x36");
    picture(flagged, "color=c=0xff00c8:s=64x36");
    const first = tool("parts", "--file", file, "--unit", "room", "--record", record, "--standins", clean);
    expect(first.code).toBe(1);
    expect(first.out).toMatch(/FAIL {2}room: 1 of 2 parts pass; 1 in state stand-in/);
    expect(first.out).toMatch(/room\.floor: its state is stand-in; flagged as a stand-in in src\/scenes\/room\.ts:1/);
    // The floor is built and its flag deleted: the unit passes with a clean standins view, and only then.
    writeFileSync(join(base, "models", "floor.glb"), "floor, built");
    rows[1] = row("room.floor", { unit: "room", state: "built", files: ["models/floor.glb"], history: built });
    write();
    writeFileSync(join(base, "src", "scenes", "room.ts"), "// the floor is built\n");
    const noView = tool("parts", "--file", file, "--unit", "room", "--record", record);
    expect(noView.code).toBe(1);
    expect(noView.out).toContain("NOT MEASURED");
    const dirty = tool("parts", "--file", file, "--unit", "room", "--record", record, "--standins", `${clean},${flagged}`);
    expect(dirty.code).toBe(1);
    expect(dirty.out).toMatch(/FAIL {2}room, no flagged pixel in the standins view, .*standins-flagged\.png: 2304 of 2304 pixels flagged/);
    const pass = tool("parts", "--file", file, "--unit", "room", "--record", record, "--standins", clean);
    expect(pass.err).toBe("");
    expect(pass.code).toBe(0);
    const rec = JSON.parse(readFileSync(record, "utf8"));
    expect(rec).toMatchObject({ what: "parts", unit: "room", pass: true, failed: 0, byUnit: { room: { parts: 2, pass: 2, standIn: 0 } }, standinsView: { measured: true, pass: true } });
    // The whole register still fails: Sal's body is a stand-in. A flag with an id nobody registered fails too.
    expect(tool("parts", "--file", file, "--record", record).code).toBe(1);
    writeFileSync(join(base, "src", "scenes", "room.ts"), 'standIn("room.nobody");\n');
    const stray = tool("parts", "--file", file, "--unit", "room", "--record", record, "--standins", clean);
    expect(stray.code).toBe(1);
    expect(stray.out).toMatch(/an id the register does not have: room\.nobody/);
    // No register, a broken register, wrong usage.
    expect(tool("parts", "--file", join(dir, "none.json"), "--record", record).code).toBe(1);
    writeFileSync(file, JSON.stringify({ rows: [row("x", { state: "done" })] }));
    expect(tool("parts", "--file", file, "--record", record).code).toBe(1);
    expect(tool("parts", "--unit", "nope").code).toBe(2);
    expect(tool("parts", "--standins", clean).code).toBe(2);
  }, slow);
});

describe("pack", () => {
  it("orders a pack from the seed and the pack's name, the same every time, with neutral names", () => {
    const a = packOrder(9, cfg.seed, "sal-r1");
    expect(a).toEqual(packOrder(9, cfg.seed, "sal-r1"));
    expect([...a].sort((x, y) => x - y)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(packOrder(9, cfg.seed, "sal-r2")).not.toEqual(a);
    expect(packOrder(9, cfg.seed + 1, "sal-r1")).not.toEqual(a);
    expect(a).not.toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(itemName(3, 9)).toBe("item-03");
    expect(itemName(3, 120)).toBe("item-003");
  });
  it("sends a picture over the reviewer's limit as a scaled whole view and full-size crops", () => {
    expect(piecesOf({ width: 1280, height: 720 })).toEqual([{ suffix: "", kind: "whole", scale: 1, width: 1280, height: 720 }]);
    const seat = piecesOf(cfg.formats.seatStill);
    expect(seat.map((p: { suffix: string }) => p.suffix)).toEqual([".whole", ".crop-1", ".crop-2"]);
    expect(seat[0]).toMatchObject({ width: REVIEWER_EDGE, height: Math.round((cfg.formats.seatStill.height * REVIEWER_EDGE) / cfg.formats.seatStill.width) });
    for (const p of seat) expect(Math.max(p.width, p.height)).toBeLessThanOrEqual(REVIEWER_EDGE);
    expect(seat.slice(1).every((p: { scale: number }) => p.scale === 1)).toBe(true);
  });
  it("makes a pack of files only, under neutral names, with the key outside it", () => {
    const name = `test-pack-${process.pid}`;
    const packDir = join(repo, "out", "work", "packs", name);
    const keyFile = join(repo, "out", "work", "packs", `${name}.key.json`);
    const build = join(dir, "VR Poker build still sal.seat.png");
    const delivered = join(dir, "delivered-1.png");
    const large = join(dir, "large.png");
    picture(build, "testsrc2=s=320x180");
    picture(delivered, "testsrc=s=320x180");
    picture(large, "testsrc2=s=400x200");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", build, "-metadata", "comment=from the build at commit abc", "-metadata", "title=VR Poker", join(dir, "tagged.png")]);
    const clip = join(dir, "clip.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=s=64x36:r=30:d=0.2", "-metadata", "title=VR Poker sal.clip", "-pix_fmt", "yuv420p", clip]);
    const before = sha256(approved);
    try {
      const r = tool("pack", "--name", name, "--limit", "320", join(dir, "tagged.png"), delivered, large, approved, clip);
      expect(r.err).toBe("");
      expect(r.code).toBe(0);
      const files = readdirSync(packDir).sort();
      expect(files).toEqual(["item-01", "item-02", "item-03", "item-04", "item-05"].flatMap((i) => files.filter((f) => f.startsWith(i))).sort());
      expect(files.every((f) => /^item-\d\d(\.whole|\.crop-\d+)?\.(png|mp4)$/.test(f))).toBe(true);
      expect(files.some((f) => f.endsWith(".json"))).toBe(false);
      expect(existsSync(keyFile)).toBe(true);
      const key = JSON.parse(readFileSync(keyFile, "utf8"));
      expect(key.items).toHaveLength(5);
      expect(key.items.map((i: { given: number }) => i.given).sort()).toEqual([1, 2, 3, 4, 5]);
      expect(key.items.flatMap((i: { files: { file: string }[] }) => i.files.map((f) => f.file)).sort()).toEqual(files);
      // Nothing in the pack tells where a file came from: no name, no metadata.
      for (const f of files) {
        const bytes = readFileSync(join(packDir, f));
        for (const word of ["VR Poker", "sal.seat", "sal.clip", "commit abc", "delivered", "approved"]) expect(bytes.includes(word)).toBe(false);
        if (f.endsWith(".png")) {
          const s = sizeOf(join(packDir, f));
          expect(Math.max(s.width, s.height)).toBeLessThanOrEqual(320);
        }
      }
      // The picture over the limit went as a whole view and two full-size crops.
      const big = key.items.find((i: { source: string }) => i.source.endsWith("large.png"));
      expect(big.files.map((f: { kind: string; width: number; height: number }) => [f.kind, f.width, f.height])).toEqual([["whole, scaled to fit", 320, 160], ["crop, full size", 200, 200], ["crop, full size", 200, 200]]);
      // The approved picture went in through its copy, and was not touched.
      const ap = key.items.find((i: { approvedPicture: boolean }) => i.approvedPicture);
      expect(ap.sourceSha256).toBe(before);
      expect(sha256(approved)).toBe(before);
      // The same pack again is the same pack.
      const hashes = files.map((f) => sha256(join(packDir, f)));
      expect(tool("pack", "--name", name, "--limit", "320", join(dir, "tagged.png"), delivered, large, approved, clip).code).toBe(0);
      expect(readdirSync(packDir).sort().map((f) => sha256(join(packDir, f)))).toEqual(hashes);
    } finally {
      rmSync(packDir, { recursive: true, force: true });
      rmSync(keyFile, { force: true });
      rmSync(join(repo, "out", "work", "copies", `checks-test-picture-${process.pid}.png`), { force: true });
    }
  }, slow);
  it("answers wrong usage with exit 2", () => {
    expect(tool("pack").code).toBe(2);
    expect(tool("pack", "--name", "a b", "x.png").code).toBe(2);
    expect(tool("pack", "--name", "x", join(repo, "package.json")).code).toBe(2);
    const twice = join(dir, "twice.png");
    picture(twice, "testsrc=s=32x32");
    expect(tool("pack", "--name", `test-twice-${process.pid}`, twice, twice).code).toBe(2);
  }, slow);
});
