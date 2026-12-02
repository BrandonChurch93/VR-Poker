// The contact-sheet command, tools/sheet.mjs (kit/05-ARCHITECTURE.md, The helper commands).
// Nothing here sleeps or reads the time: each run of the command is waited for, however long the workspace takes.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { DEFAULT_BG, LABEL_PX, TITLE_PX, USAGE, UsageError, labelsFor, layoutSheet, outPlan, parseArgs, parseBg, readPlan } from "../tools/sheet.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const tool = join(repo, "tools", "sheet.mjs");
const slow = 300_000; // a limit, not a wait: the browser starts slowly on a busy machine

const sha256 = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const sheet = (...args: string[]) => {
  const r = spawnSync(process.execPath, [tool, ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};
const sizeOf = (file: string) => {
  const text = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" });
  const [width, height] = text.trim().split(",").map(Number);
  return { width, height };
};
const picture = (file: string, source: string) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", source, "-frames:v", "1", file]);
// How many rows of a box of the sheet hold lettering: the box is read as grey, and a row counts when a pixel in it is light.
const inkRows = (file: string, box: { x: number; y: number; width: number; height: number }) => {
  const grey = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-vf", `crop=${box.width}:${box.height}:${box.x}:${box.y}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"], { maxBuffer: 1 << 28 });
  let rows = 0;
  for (let y = 0; y < box.height; y++) {
    let lit = false;
    for (let x = 0; x < box.width && !lit; x++) lit = grey[y * box.width + x] > 120;
    if (lit) rows++;
  }
  return rows;
};

let dir = "";
let inputs: string[] = [];
const max = { width: 900, height: 700 };
const common = ["--title", "Five test pictures", "--max", `${max.width}x${max.height}`];
let first = { code: null as number | null, out: "", err: "" };
let second = first;
let outA = "";
let outB = "";

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vr-poker-sheet-"));
  const made: [string, string][] = [
    ["WIDE.png", "color=c=red:s=320x180"],
    ["tall.png", "color=c=green:s=200x300"],
    ["large.png", "color=c=blue:s=640x360"],
    ["square.png", "color=c=yellow:s=128x128"],
    ["bars.jpg", "testsrc=s=500x200"],
  ];
  inputs = made.map(([name, source]) => {
    const file = join(dir, name);
    picture(file, source);
    return file;
  });
  outA = join(dir, "a", "sheet.png");
  outB = join(dir, "b", "sheet.png");
  first = sheet("--out", outA, ...common, ...inputs);
  second = sheet("--out", outB, ...common, ...inputs);
}, slow);

afterAll(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe("the sheet", () => {
  it("is made, and its last line gives the path, the size, the bytes and the count", () => {
    expect(first.err).toBe("");
    expect(first.code).toBe(0);
    const { width, height } = sizeOf(outA);
    const lines = first.out.split("\n");
    expect(lines[lines.length - 1]).toBe(`Sheet: ${outA}, ${width}x${height} px, ${statSync(outA).size} bytes, 5 pictures`);
  });

  it("is never larger than --max", () => {
    const { width, height } = sizeOf(outA);
    expect(width).toBeGreaterThan(0);
    expect(width).toBeLessThanOrEqual(max.width);
    expect(height).toBeGreaterThan(0);
    expect(height).toBeLessThanOrEqual(max.height);
  });

  it("has the same bytes when made twice", () => {
    expect(second.code).toBe(0);
    expect(sha256(outB)).toBe(sha256(outA));
  });

  it("writes a record that names all five inputs with their hashes, the layout and the output", () => {
    const file = `${outA}.record.json`;
    expect(existsSync(file)).toBe(true);
    const record = JSON.parse(readFileSync(file, "utf8"));
    expect(record.inputs.map((i: { path: string }) => i.path)).toEqual(inputs);
    expect(record.inputs.map((i: { sha256: string }) => i.sha256)).toEqual(inputs.map(sha256));
    expect(record.inputs.map((i: { bytes: number }) => i.bytes)).toEqual(inputs.map((f) => statSync(f).size));
    expect(record.inputs.map((i: { width: number; height: number }) => `${i.width}x${i.height}`)).toEqual(["320x180", "200x300", "640x360", "128x128", "500x200"]);
    expect(record.inputs.map((i: { label: string }) => i.label)).toEqual(["WIDE", "tall", "large", "square", "bars"]);
    expect(record.layout.columns * record.layout.rows).toBeGreaterThanOrEqual(5);
    expect(record.layout.cell.width).toBeGreaterThan(0);
    expect(record.layout.cell.height).toBeGreaterThan(0);
    expect(record.output).toEqual({ path: outA, ...sizeOf(outA), bytes: statSync(outA).size, sha256: sha256(outA) });
    expect(record.time).toMatch(/ MT$/);
    expect(record.commit).toMatch(/^[0-9a-f]{7,}(\+changes)?$|^no-commit$/);
    expect(record.machine.cores).toBeGreaterThan(0);
    for (const i of record.inputs) expect(i.drawn.scale).toBeLessThanOrEqual(1);
  });

  it("letters its labels at least 18 pixels tall, and its title larger", () => {
    const record = JSON.parse(readFileSync(`${outA}.record.json`, "utf8"));
    const label = inkRows(outA, record.inputs[0].labelBox); // "WIDE": capitals only, so the lit rows are the height of a capital
    const title = inkRows(outA, record.layout.titleBox);
    expect(label).toBeGreaterThanOrEqual(18);
    expect(title).toBeGreaterThan(label);
    expect(LABEL_PX).toBeGreaterThanOrEqual(18);
    expect(TITLE_PX).toBeGreaterThan(LABEL_PX);
  });

  it("takes labels, columns and a background, and enlarges only with --upscale", () => {
    const out = join(dir, "c", "options.png");
    const r = sheet("--out", out, "--max", "1000x900", "--cols", "2", "--bg", "#203040", "--upscale", "--labels", "one|two", ...inputs.slice(0, 3));
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const record = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(record.layout.columns).toBe(2);
    expect(record.layout.rows).toBe(2);
    expect(record.options.bg).toBe("203040");
    expect(record.options.title).toBe("options"); // with no --title, the file name of the sheet
    expect(record.inputs.map((i: { label: string }) => i.label)).toEqual(["one", "two", "large"]);
    expect(record.inputs[0].drawn.scale).toBeGreaterThan(1);
    const { width, height } = sizeOf(out);
    expect(width).toBeLessThanOrEqual(1000);
    expect(height).toBeLessThanOrEqual(900);
  }, slow);

  it("cuts a label that does not fit its cell with an ellipsis", () => {
    const out = join(dir, "d", "cut.png");
    const long = "a label far too long to fit under a picture one hundred and twenty-eight pixels wide";
    const r = sheet("--out", out, "--title", "", "--max", "330x300", "--cols", "2", "--labels", `${long}|ok`, inputs[3], inputs[3]);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const record = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(record.inputs[0].labelDrawn).toMatch(/^a label.*\u2026$/);
    expect(record.inputs[0].labelDrawn.length).toBeLessThan(long.length);
    expect(record.inputs[1].labelDrawn).toBe("ok");
    expect(record.layout.titleBox).toBeNull();
    expect(sizeOf(out).width).toBeLessThanOrEqual(330);
  }, slow);

  it("puts a bare file name in out/work/sheets/", () => {
    const name = `sheet-test-${basename(dir)}.png`;
    const out = join(repo, "out", "work", "sheets", name);
    try {
      const r = sheet("--out", name, ...common, inputs[0]);
      expect(r.code).toBe(0);
      expect(r.out).toContain(`Sheet: ${join("out", "work", "sheets", name)}, `);
      expect(r.out).toMatch(/, 1 picture$/);
      expect(existsSync(out)).toBe(true);
      expect(existsSync(`${out}.record.json`)).toBe(true);
    } finally {
      rmSync(out, { force: true });
      rmSync(`${out}.record.json`, { force: true });
    }
  }, slow);

  it("reads a picture in a references/approved/ folder only through a copy in out/work/copies/", () => {
    // A stand-in folder with the same two names, in the temp folder. The repo's own approved pictures are not touched.
    const name = `sheet-test-${basename(dir)}.png`;
    const original = join(dir, "references", "approved", name);
    mkdirSync(dirname(original), { recursive: true });
    picture(original, "color=c=orange:s=96x64");
    const before = { sha: sha256(original), stat: statSync(original) };
    const copy = join(repo, "out", "work", "copies", name);
    const out = join(dir, "e", "approved.png");
    try {
      const r = sheet("--out", out, ...common, original);
      expect(r.err).toBe("");
      expect(r.code).toBe(0);
      const record = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
      expect(record.inputs[0].path).toBe(original);
      expect(record.inputs[0].readFrom).toBe(copy);
      expect(record.inputs[0].sha256).toBe(before.sha);
      expect(sha256(copy)).toBe(before.sha);
      expect(sha256(original)).toBe(before.sha);
      expect(statSync(original).mtimeMs).toBe(before.stat.mtimeMs);
      expect(statSync(original).size).toBe(before.stat.size);
    } finally {
      rmSync(copy, { force: true });
    }
  }, slow);
});

describe("exit codes", () => {
  const usage = (...args: string[]) => {
    const r = sheet(...args);
    expect(r.code).toBe(2);
    expect(r.err).toContain(USAGE);
    expect(r.out).toBe("");
    return r;
  };
  it("2 with a usage line for wrong usage", () => {
    const out = join(dir, "never.png");
    usage();
    usage(inputs[0]); // no --out
    usage("--out", out); // no picture
    usage("--out"); // no value
    usage("--out", join(dir, "never.jpg"), inputs[0]); // the sheet is a PNG
    usage("--out", out, "--cols", "0", inputs[0]);
    usage("--out", out, "--cols", "two", inputs[0]);
    usage("--out", out, "--max", "900", inputs[0]);
    usage("--out", out, "--max", "20x20", inputs[0]); // too small to hold anything
    usage("--out", out, "--bg", "nothex", inputs[0]);
    usage("--out", out, "--labels", "a|b", inputs[0]); // more labels than pictures
    usage("--out", out, "--frame", inputs[0]); // unknown option
    usage("--out", out, ...Array.from({ length: 41 }, () => inputs[0])); // over 40
    usage("--out", join(dir, "references", "approved", "sheet.png"), inputs[0]); // never written there
    usage("--out", inputs[0], inputs[0]); // would overwrite an input
    expect(existsSync(out)).toBe(false);
  }, slow);

  it("1 with one plain line for a missing input", () => {
    const out = join(dir, "missing.png");
    const missing = join(dir, "not-there.png");
    const r = sheet("--out", out, inputs[0], missing);
    expect(r.code).toBe(1);
    expect(r.err).toBe(`Sheet failed: Input not found: ${missing}`);
    expect(r.out).toBe("");
    expect(existsSync(out)).toBe(false);
  }, slow);

  it("1 for an input that is not a PNG or JPEG", () => {
    const text = join(dir, "words.png");
    writeFileSync(text, "not a picture");
    const cut = join(dir, "cut-short.png");
    writeFileSync(cut, readFileSync(inputs[2]).subarray(0, 40));
    const out = join(dir, "bad.png");
    const a = sheet("--out", out, text);
    expect(a.code).toBe(1);
    expect(a.err).toBe(`Sheet failed: Input is not a PNG or JPEG: ${text}`);
    const b = sheet("--out", out, cut);
    expect(b.code).toBe(1);
    expect(b.err.split("\n")).toHaveLength(1);
    expect(b.err).toContain(cut);
    expect(existsSync(out)).toBe(false);
  }, slow);
});

describe("the path rule for approved pictures", () => {
  const repoRoot = "/work/VR-Poker";
  const cwd = "/work/VR-Poker";
  const plan = (p: string, from = cwd) => readPlan(p, { repoRoot, cwd: from });
  it("sends a file in references/approved/ to a copy of the same name in out/work/copies/", () => {
    expect(plan("references/approved/VR Poker - R4 V1 - 2720x1530.png")).toEqual({
      path: "/work/VR-Poker/references/approved/VR Poker - R4 V1 - 2720x1530.png",
      approved: true,
      readFrom: "/work/VR-Poker/out/work/copies/VR Poker - R4 V1 - 2720x1530.png",
    });
    expect(plan("/work/VR-Poker/references/approved/sub/x.jpg").readFrom).toBe("/work/VR-Poker/out/work/copies/x.jpg");
    expect(plan("../references/approved/x.png", "/work/VR-Poker/tools").approved).toBe(true);
    expect(plan("./out/../references/./approved/x.png").approved).toBe(true);
    expect(plan("/elsewhere/clone/references/approved/x.png")).toEqual({
      path: "/elsewhere/clone/references/approved/x.png",
      approved: true,
      readFrom: "/work/VR-Poker/out/work/copies/x.png",
    });
  });
  it("reads every other file where it lies", () => {
    for (const p of ["out/work/looks/a.png", "references/working/a.png", "references/approved-later/a.png", "references/approved.png", "/tmp/approved/a.png", "out/work/copies/a.png", "approved/references/a.png"]) {
      const got = plan(p);
      expect(got.approved, p).toBe(false);
      expect(got.readFrom, p).toBe(got.path);
    }
    expect(plan("references/approved").approved).toBe(false); // the folder itself is not a picture in it
  });
});

describe("the small rules", () => {
  it("puts a bare --out name in out/work/sheets/ and takes any other path from where the command runs", () => {
    const where = { repoRoot: "/work/VR-Poker", cwd: "/somewhere" };
    expect(outPlan("looks.png", where)).toBe("/work/VR-Poker/out/work/sheets/looks.png");
    expect(outPlan("./looks.png", where)).toBe("/somewhere/looks.png");
    expect(outPlan("sub/looks.png", where)).toBe("/somewhere/sub/looks.png");
    expect(outPlan("/abs/looks.png", where)).toBe("/abs/looks.png");
  });
  it("labels a picture with its --labels entry, else its file name without the extension", () => {
    expect(labelsFor(["/x/one.png", "two.final.jpeg", "three.JPG"], ["first", " "])).toEqual(["first", "two.final", "three"]);
    expect(labelsFor(["/x/one.png"], null)).toEqual(["one"]);
  });
  it("reads a background colour", () => {
    expect(DEFAULT_BG).toBe("141110");
    expect(parseBg("#ABCDEF")).toBe("abcdef");
    expect(parseBg("fa0")).toBe("ffaa00");
    expect(parseBg("12345")).toBeNull();
    expect(parseBg("red")).toBeNull();
  });
  it("reads the command line", () => {
    const o = parseArgs(["--out=a.png", "--title", "T", "--cols", "3", "--max", "800x600", "--labels", "a|b", "--upscale", "x.png", "--", "--odd.png"]);
    expect(o).toMatchObject({ out: "a.png", title: "T", cols: 3, max: { width: 800, height: 600 }, labels: ["a", "b"], bg: "141110", upscale: true, files: ["x.png", "--odd.png"] });
    expect(() => parseArgs(["--out", "a.png"])).toThrow(UsageError);
    expect(() => parseArgs(["--out", "a.png", "--max", "99999x100", "x.png"])).toThrow(UsageError);
  });
});

describe("the layout", () => {
  const sizes = (n: number) => Array.from({ length: n }, (_, i) => ({ width: 300 + ((i * 197) % 2500), height: 200 + ((i * 331) % 1700) }));
  it("stays inside --max and inside its cells for 1 to 40 pictures, and never enlarges without --upscale", () => {
    for (const box of [{ width: 2400, height: 1792 }, { width: 1280, height: 720 }, { width: 700, height: 2000 }]) {
      for (let n = 1; n <= 40; n++) {
        for (const upscale of [false, true]) {
          const l = layoutSheet({ sizes: sizes(n), max: box, upscale, minWidth: 5000, minCell: 400 });
          expect(l, `${n} in ${box.width}x${box.height}`).not.toBeNull();
          expect(l.width).toBeLessThanOrEqual(box.width);
          expect(l.height).toBeLessThanOrEqual(box.height);
          expect(l.columns * l.rows).toBeGreaterThanOrEqual(n);
          expect(l.items).toHaveLength(n);
          for (const [i, item] of l.items.entries()) {
            expect(item.x).toBeGreaterThanOrEqual(0);
            expect(item.y).toBeGreaterThanOrEqual(0);
            expect(item.x + item.width).toBeLessThanOrEqual(l.width);
            expect(item.label.y + item.label.height).toBeLessThanOrEqual(l.height);
            expect(item.label.y).toBe(item.y + item.height + 6); // the label is right under its picture
            expect(item.width).toBeLessThanOrEqual(l.cell.width);
            expect(item.height).toBeLessThanOrEqual(l.cell.height);
            if (!upscale) expect(item.scale).toBeLessThanOrEqual(1);
            const s = sizes(n)[i];
            expect(Math.abs(item.width / item.height - s.width / s.height)).toBeLessThan(0.05 * (s.width / s.height) + 2 / item.height); // keeps its shape
          }
        }
      }
    }
  });
  it("takes the column count that draws the pictures largest", () => {
    const four = Array.from({ length: 4 }, () => ({ width: 1280, height: 720 }));
    const box = { width: 2400, height: 1792 };
    const picked = layoutSheet({ sizes: four, max: box });
    expect(picked.columns).toBe(2);
    for (let cols = 1; cols <= 4; cols++) expect(layoutSheet({ sizes: four, max: box, cols }).area).toBeLessThanOrEqual(picked.area);
    expect(layoutSheet({ sizes: four, max: { width: 2400, height: 500 } }).columns).toBe(4); // a wide strip
    expect(layoutSheet({ sizes: four, max: { width: 600, height: 2400 } }).columns).toBe(1); // a tall strip
    expect(layoutSheet({ sizes: four, max: box, cols: 9 }).columns).toBe(4); // never more columns than pictures
    expect(layoutSheet({ sizes: four, max: { width: 60, height: 60 } })).toBeNull();
  });
});
