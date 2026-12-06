// The helper commands hostcheck, crops, compare, seq and keep (kit/05-ARCHITECTURE.md, The helper commands).
// Nothing here sleeps, reads the time or asks the network: each run of a command is waited for.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { parse, whole, safeName, UsageError, REVIEWER_EDGE, safeInput, safeOutput } from "../tools/lib/cli.mjs";
// @ts-expect-error plain JavaScript helper command
import { sizeLines, absolutePaths, walk, soundRow, loadSums, untilReadyLine } from "../tools/hostcheck.mjs";
// @ts-expect-error plain JavaScript helper command
import { cropBoxes } from "../tools/crops.mjs";
// @ts-expect-error plain JavaScript helper command
import { compareWords } from "../tools/compare.mjs";
// @ts-expect-error plain JavaScript helper command
import { seqFrames, frameFile } from "../tools/seq.mjs";
// @ts-expect-error plain JavaScript helper command
import { exportName, keepFile } from "../tools/keep.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slow = 300_000; // a limit, not a wait
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const sha256 = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const tool = (name: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "tools", `${name}.mjs`), ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};
const sizeOf = (file: string) => {
  const [width, height] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" }).trim().split(",").map(Number);
  return { width, height };
};
const picture = (file: string, source: string) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", source, "-frames:v", "1", file]);
const rgb = (file: string, box?: { x: number; y: number; width: number; height: number }) =>
  execFileSync("ffmpeg", ["-v", "error", "-i", file, ...(box ? ["-vf", `crop=${box.width}:${box.height}:${box.x}:${box.y}`] : []), "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });

let dir = "";
let frame = "";
let approved = "";
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vrp-tools-"));
  frame = join(dir, "frame.png");
  picture(frame, "testsrc2=s=640x360");
  mkdirSync(join(dir, "references", "approved"), { recursive: true });
  approved = join(dir, "references", "approved", `tools-test-picture-${process.pid}.png`);
  picture(approved, "testsrc=s=600x448");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("the shared command line", () => {
  it("reads valued options, switches and plain words, and refuses what it does not know", () => {
    expect(parse(["--in", "a.png", "--dry", "x", "--limit=9"], { valued: ["in", "limit"], switches: ["dry"] })).toEqual({ _: ["x"], in: "a.png", dry: true, limit: "9" });
    expect(() => parse(["--nope"], {})).toThrow(UsageError);
    expect(() => parse(["--in"], { valued: ["in"] })).toThrow(/needs a value/);
    expect(() => parse(["--in", "--dry"], { valued: ["in"], switches: ["dry"] })).toThrow(/needs a value/);
    expect(whole("12", "n", 1, 20)).toBe(12);
    expect(() => whole("1.5", "n")).toThrow(UsageError);
    expect(() => whole("21", "n", 1, 20)).toThrow(UsageError);
    expect(safeName("Sal: the seat / V1")).toBe("Sal_the_seat_V1");
  });

  it("hands on only a copy of a picture in references/approved/, and never writes there", () => {
    const before = sha256(approved);
    const input = safeInput(approved);
    expect(input.approved).toBe(true);
    expect(input.readFrom).not.toBe(approved);
    expect(input.readFrom).toContain(join("out", "work", "copies"));
    expect(sha256(input.readFrom)).toBe(before);
    expect(sha256(approved)).toBe(before);
    expect(safeInput(frame)).toMatchObject({ approved: false, readFrom: frame });
    expect(() => safeOutput(join(dir, "references", "approved", "new.png"))).toThrow(/ever written inside/);
    expect(existsSync(join(dir, "references", "approved", "new.png"))).toBe(false);
    rmSync(input.readFrom, { force: true });
  });
});

describe("hostcheck", () => {
  const files = (list: [string, number][]) => list.map(([file, bytes]) => ({ file, bytes }));
  it("passes a site inside budgets.site and names the first load", () => {
    const l = sizeLines(files([["index.html", 2000], ["assets/a.js", 3e6]]), cfg, { files: 2, bytes: 3.002e6, ready: true, why: "" });
    expect(l.every((x: { pass: boolean }) => x.pass)).toBe(true);
    expect(l.map((x: { name: string }) => x.name)).toEqual(["the site has files", "the whole site", "the largest file", "the two limits on one file are the same number", "no shipped file over the hosted limit", "the first load"]);
  });
  it("fails a file over repo.hostedFileMaxMb, a site over the total, a heavy or unfinished first load, and a site without index.html", () => {
    const failed = (l: { name: string; pass: boolean }[]) => l.filter((x) => !x.pass).map((x) => x.name);
    const big = cfg.repo.hostedFileMaxMb * 1e6 + 1;
    expect(failed(sizeLines(files([["index.html", 1], ["m.glb", big]]), cfg))).toEqual(["the largest file", "no shipped file over the hosted limit"]);
    expect(failed(sizeLines(files([["index.html", 1], ["m.glb", big - 1]]), cfg))).toEqual([]);
    const many = files(Array.from({ length: 50 }, (_, i): [string, number] => [`a${i}.bin`, 9e6]).concat([["index.html", 1]]));
    expect(failed(sizeLines(many, cfg))).toEqual(["the whole site"]);
    expect(failed(sizeLines(files([["index.html", 1]]), cfg, { files: 9, bytes: cfg.budgets.site.firstLoadMb * 1e6 + 1, ready: true, why: "" }))).toEqual(["the first load"]);
    expect(failed(sizeLines(files([["index.html", 1]]), cfg, { files: 1, bytes: 1, ready: false, why: "the page did not get ready" }))).toEqual(["the first load"]);
    expect(failed(sizeLines(files([["a.js", 1]]), cfg))).toEqual(["the site has files"]);
    expect(failed(sizeLines(files([["index.html", 1]]), { ...cfg, repo: { ...cfg.repo, hostedFileMaxMb: 9 } }))).toEqual(["the two limits on one file are the same number"]);
  });
  it("finds paths in index.html that are not relative", () => {
    expect(absolutePaths('<script src="./assets/a.js"></script><link href="assets/b.css"><img src="data:image/png;base64,AA">')).toEqual([]);
    expect(absolutePaths('<script src="/assets/a.js"></script><link href="https://cdn.example/b.css">')).toEqual(["/assets/a.js", "https://cdn.example/b.css"]);
  });
  it("asks for the sound manifest, two sets and the start's decode file in each; a warning until the sound ships, a failure with --strict", () => {
    expect(soundRow(null, files([["index.html", 1]]))).toMatchObject({ pass: true, warn: true });
    expect(soundRow(null, files([["index.html", 1]])).detail).toContain("not shipped yet");
    expect(soundRow(null, files([["index.html", 1]]), { strict: true })).toMatchObject({ pass: false, warn: false });
    // The engine's shape: sets first and second, a probe and pieces without their extension.
    const engine = { version: 1, sets: { first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "decode-test" }, second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" } }, items: { "fan.tick": { kind: "sound", pieces: [{ file: "sfx/fan.tick.1", seconds: 0.2, loop: null }] } } };
    const shipped = files([["index.html", 1], ["audio/manifest.json", 1], ["audio/opus/decode-test.ogg", 1], ["audio/mp3/decode-test.mp3", 1], ["audio/opus/sfx/fan.tick.1.ogg", 1], ["audio/mp3/sfx/fan.tick.1.mp3", 1]]);
    expect(soundRow(engine, shipped)).toMatchObject({ pass: true, warn: false, named: 2, missing: [] });
    expect(soundRow(engine, shipped, { strict: true }).pass).toBe(true);
    expect(soundRow(engine, shipped.filter((f) => f.file !== "audio/mp3/decode-test.mp3"))).toMatchObject({ pass: false, warn: false });
    expect(soundRow(engine, shipped.filter((f) => f.file !== "audio/mp3/decode-test.mp3")).detail).toContain("set second: its decode file audio/mp3/decode-test.mp3 is not in the site");
    expect(soundRow(engine, shipped.filter((f) => f.file !== "audio/opus/sfx/fan.tick.1.ogg"))).toMatchObject({ pass: false, missing: ["audio/opus/sfx/fan.tick.1.ogg"] });
    expect(soundRow({ ...engine, sets: { first: engine.sets.first } }, shipped).detail).toContain("two are needed");
    // The buyer's shape: sets by name with a folder, decodeTest beside them, paths written from the repo.
    const buyer = { sets: { opus: { choice: "first", folder: "public/audio/opus", extension: "ogg" }, mp3: { choice: "second", folder: "public/audio/mp3", extension: "mp3" } }, decodeTest: { opus: { file: "public/audio/opus/decode-test.ogg" }, mp3: { file: "public/audio/mp3/decode-test.mp3" } }, sfx: [{ id: "fan.tick", source: "audio/sfx/source/fan.tick.take1.wav", files: { opus: "public/audio/opus/sfx/fan.tick.1.ogg", mp3: "public/audio/mp3/sfx/fan.tick.1.mp3" } }] };
    expect(soundRow(buyer, shipped)).toMatchObject({ pass: true, named: 4, missing: [] });
    expect(soundRow(buyer, shipped.filter((f) => f.file !== "audio/mp3/sfx/fan.tick.1.mp3"))).toMatchObject({ pass: false, missing: ["audio/mp3/sfx/fan.tick.1.mp3"] });
    expect(soundRow({ ...buyer, decodeTest: {} }, shipped).detail).toContain("names no decode file");
  });
  // The lead's ruling B356 (Dec 4, 2026), kit/02-SUBJECT.md, Progressive loading: "the page and its still first
  // (`budgets.site.firstLoadMb`); the room, the men and the first night's lines while the player reads the button".
  it("ends the first sum at the Sit down button, and keeps a second sum until the game is ready (the numbers alone)", () => {
    const asked = [{ file: "index.html", bytes: 10, at: 1000 }, { file: "a.js", bytes: 20, at: 1100 }, { file: "room.glb", bytes: 300, at: 1500 }, { file: "men.glb", bytes: 4000, at: 9000 }];
    const sums = loadSums(asked, { startedAt: 1000, buttonAt: 1400, readyAt: 9500, ready: true, why: "" });
    expect(sums.first).toMatchObject({ files: 2, bytes: 30, until: "button", seconds: 0.4, ready: true });
    expect(sums.first.list).toEqual([{ file: "index.html", bytes: 10 }, { file: "a.js", bytes: 20 }]);
    expect(sums.untilReady).toMatchObject({ files: 4, bytes: 4330, seconds: 8.5, ready: true });
    // A file asked for in the same millisecond as the button counts in the first sum; one a millisecond later does not.
    expect(loadSums(asked, { startedAt: 1000, buttonAt: 1500, readyAt: 9500, ready: true, why: "" }).first.files).toBe(3);
    expect(loadSums(asked, { startedAt: 1000, buttonAt: 1499, readyAt: 9500, ready: true, why: "" }).first.files).toBe(2);
    // No button before the game was ready: the one sum for both, the larger, and the line says so.
    const none = loadSums(asked, { startedAt: 1000, buttonAt: null, readyAt: 9500, ready: true, why: "" });
    expect(none.first).toMatchObject({ files: 4, bytes: 4330, until: "no button" });
    expect(sizeLines(files([["index.html", 1]]), cfg, none.first).find((x: { name: string }) => x.name === "the first load").detail).toContain("the page showed no Sit down button");
    // The limit is held by the first sum, whatever the second is.
    const big = cfg.budgets.site.firstLoadMb * 1e6;
    const heavyAfter = loadSums([{ file: "index.html", bytes: 10, at: 1 }, { file: "men.glb", bytes: big + 1, at: 50 }], { startedAt: 0, buttonAt: 20, readyAt: 90, ready: true, why: "" });
    const line = (first: unknown) => sizeLines(files([["index.html", 1]]), cfg, first).find((x: { name: string }) => x.name === "the first load");
    expect(line(heavyAfter.first)).toMatchObject({ pass: true });
    expect(line(heavyAfter.first).detail).toContain("asked for until the Sit down button was in the page with its still shown (0.0 s)");
    const heavyBefore = loadSums([{ file: "index.html", bytes: 10, at: 1 }, { file: "men.glb", bytes: big + 1, at: 15 }], { startedAt: 0, buttonAt: 20, readyAt: 90, ready: true, why: "" });
    expect(line(heavyBefore.first)).toMatchObject({ pass: false });
    // Ready is still asked of the game: a first sum inside the limit does not pass a game that never got ready.
    expect(line(loadSums(asked, { startedAt: 1000, buttonAt: 1400, readyAt: 9500, ready: false, why: "it threw" }).first)).toMatchObject({ pass: false });
    expect(untilReadyLine(sums.untilReady)).toBe("NOTE  asked for until the game said it was ready: 4 files, 4330 bytes (0.00 MB), 8.5 s. Tracked, with no limit in the kit: budgets.site.firstLoadMb is held by the first load, which ends at the Sit down button.");
  });
  it("ends the first sum at the Sit down button on a page, and prints the second sum: a site that asks for 27 MB after its button passes, the same 27 MB before it fails", () => {
    const each = 9_000_000;
    expect(3 * each).toBeGreaterThan(cfg.budgets.site.firstLoadMb * 1e6);
    expect(each).toBeLessThanOrEqual(cfg.repo.hostedFileMaxMb * 1e6);
    const page = '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="./assets/a.js"></script></head><body><div id="stage"></div></body></html>';
    const button = 'const still = document.createElement("div"); still.id = "still"; still.innerHTML = "<svg></svg>"; document.body.append(still); const sit = document.createElement("button"); sit.id = "sit"; document.body.append(sit); document.body.dataset.picture = "still";';
    const heavy = 'await Promise.all(["one", "two", "three"].map((n) => fetch(`./assets/${n}.bin`).then((r) => r.arrayBuffer())));';
    const made = (name: string, code: string) => {
      const dist = join(dir, name);
      mkdirSync(join(dist, "assets"), { recursive: true });
      writeFileSync(join(dist, "index.html"), page);
      writeFileSync(join(dist, "assets", "a.js"), code);
      for (const n of ["one", "two", "three"]) writeFileSync(join(dist, "assets", `${n}.bin`), Buffer.alloc(each));
      const record = join(dir, `${name}.json`);
      const r = tool("hostcheck", "--skip-build", "--dist", dist, "--record", record);
      return { r, rec: JSON.parse(readFileSync(record, "utf8")), small: statSync(join(dist, "index.html")).size + statSync(join(dist, "assets", "a.js")).size };
    };
    // The button first, a wait, then the heavy files, then ready.
    const after = made("button-first", `${button}\nwindow.vrPoker = { ready: (async () => { await new Promise((r) => setTimeout(r, 300)); ${heavy} })() };\n`);
    expect(after.r.err).toBe("");
    expect(after.r.code).toBe(0);
    expect(after.rec.firstLoad).toMatchObject({ files: 2, bytes: after.small, until: "button", ready: true });
    expect(after.rec.firstLoad.list.map((f: { file: string }) => f.file).sort()).toEqual(["assets/a.js", "index.html"]);
    expect(after.rec.untilReady).toMatchObject({ files: 5, bytes: after.small + 3 * each, ready: true });
    expect(after.rec.untilReady.seconds).toBeGreaterThan(after.rec.firstLoad.seconds);
    expect(after.r.out).toMatch(/PASS {2}the first load: 2 files, .* asked for until the Sit down button was in the page with its still shown \(\d+\.\d s\)/);
    expect(after.r.out).toContain(`NOTE  asked for until the game said it was ready: 5 files, ${after.small + 3 * each} bytes (`);
    // The same heavy files asked for before the button is put in the page: over the limit, a failure.
    const before = made("button-last", `window.vrPoker = { ready: (async () => { ${heavy}\n${button} })() };\n`);
    expect(before.r.code).toBe(1);
    expect(before.rec.firstLoad).toMatchObject({ files: 5, bytes: before.small + 3 * each, until: "button", ready: true });
    expect(before.r.out).toMatch(/FAIL {2}the first load: 5 files/);
    expect(before.r.out).toContain("NOTE  asked for until the game said it was ready: 5 files");
  });
  it("checks a small site as it stands: sizes, the first load, no outside call, the headset permission, a record", () => {
    const dist = join(dir, "site");
    mkdirSync(join(dist, "assets"), { recursive: true });
    writeFileSync(join(dist, "index.html"), '<!doctype html><html><head><meta charset="utf-8"><script type="module" src="./assets/a.js"></script></head><body></body></html>');
    writeFileSync(join(dist, "assets", "a.js"), "window.vrPoker = { ready: Promise.resolve() };\n");
    writeFileSync(join(dist, "assets", "never-asked.bin"), Buffer.alloc(5000));
    expect(walk(dist).map((f: { file: string }) => f.file).sort()).toEqual(["assets/a.js", "assets/never-asked.bin", "index.html"]);
    const record = join(dir, "hostcheck.json");
    const r = tool("hostcheck", "--skip-build", "--dist", dist, "--record", record);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).not.toContain("FAIL ");
    const rec = JSON.parse(readFileSync(record, "utf8"));
    expect(rec).toMatchObject({ what: "hostcheck", pass: true, cleanBuild: false, files: 3, budgets: cfg.budgets.site, hostedFileMaxMb: cfg.repo.hostedFileMaxMb });
    expect(rec.firstLoad.files).toBe(2);
    expect(rec.firstLoad.bytes).toBe(statSync(join(dist, "index.html")).size + statSync(join(dist, "assets", "a.js")).size);
    // This small site has no Sit down button: the first sum runs on to ready, and the second sum is the same and is printed.
    expect(rec.firstLoad.until).toBe("no button");
    expect(rec.untilReady).toMatchObject({ files: 2, bytes: rec.firstLoad.bytes, ready: true });
    expect(r.out).toContain(`NOTE  asked for until the game said it was ready: 2 files, ${rec.firstLoad.bytes} bytes (`);
    expect(rec.xrCheck.feature).toBe(cfg.host.xrCheck);
    expect(rec.xrCheck.servedAsItsOwnPage).toMatchObject({ feature: "allowed", top: true });
    expect(rec.xrCheck.liveAddress.asked).toBeNull();
    expect(rec.sound).toMatchObject({ strict: false, shipped: false, warn: true });
    expect(r.out).toMatch(/WARN {2}the sound that ships/);
    const strict = tool("hostcheck", "--strict", "--skip-build", "--dist", dist, "--record", join(dir, "hostcheck.strict.json"));
    expect(strict.code).toBe(1);
    expect(strict.out).toMatch(/FAIL {2}the sound that ships/);
    expect(typeof rec.commit).toBe("string");
    expect(rec.machine).toBeTruthy();
    // A site that asks another address fails, and so does one that never gets ready.
    writeFileSync(join(dist, "index.html"), '<!doctype html><html><head><script src="/assets/a.js"></script></head><body></body></html>');
    const bad = tool("hostcheck", "--skip-build", "--dist", dist, "--record", record);
    expect(bad.code).toBe(1);
    expect(bad.out).toMatch(/FAIL {2}index\.html asks only for relative paths/);
    expect(JSON.parse(readFileSync(record, "utf8")).pass).toBe(false);
  }, slow);
  it("answers wrong usage with exit 2", () => {
    expect(tool("hostcheck", "--dist", dir).code).toBe(2);
    expect(tool("hostcheck", "--nope").code).toBe(2);
  });
});

describe("crops", () => {
  it("cuts a frame into the fewest equal tiles within the reviewer's limit, the same every time", () => {
    expect(cropBoxes({ width: 1280, height: 720 })).toEqual([{ name: "r1c1", x: 0, y: 0, width: 1280, height: 720 }]);
    const seat = cropBoxes({ width: cfg.formats.seatStill.width, height: cfg.formats.seatStill.height });
    expect(seat).toEqual(cropBoxes({ width: cfg.formats.seatStill.width, height: cfg.formats.seatStill.height }));
    expect(seat.length).toBe(Math.ceil(cfg.formats.seatStill.width / REVIEWER_EDGE) * Math.ceil(cfg.formats.seatStill.height / REVIEWER_EDGE));
    const sheet = cropBoxes({ width: 2400, height: 1792 });
    expect(sheet.length).toBe(4);
    for (const boxes of [seat, sheet, cropBoxes({ width: 4001, height: 3001 })]) {
      for (const b of boxes) expect(Math.max(b.width, b.height)).toBeLessThanOrEqual(REVIEWER_EDGE);
    }
    // The tiles cover every pixel once.
    const all = cropBoxes({ width: 4001, height: 3001 });
    expect(all.reduce((n: number, b: { width: number; height: number }) => n + b.width * b.height, 0)).toBe(4001 * 3001);
  });
  it("reads named boxes in pixels or in parts of the frame, and refuses a box outside the frame or over the limit", () => {
    expect(cropBoxes({ width: 2000, height: 1000 }, "face:0.25,0.5,0.5,0.25|hand:10,20,30,40")).toEqual([
      { name: "face", x: 500, y: 500, width: 1000, height: 250 },
      { name: "hand", x: 10, y: 20, width: 30, height: 40 },
    ]);
    expect(() => cropBoxes({ width: 100, height: 100 }, "a:90,0,20,20")).toThrow(/does not lie inside/);
    expect(() => cropBoxes({ width: 4000, height: 100 }, "a:0,0,2000,50")).toThrow(/at most 1568/);
    expect(() => cropBoxes({ width: 100, height: 100 }, "a:0,0,10,10|a:1,1,10,10")).toThrow(/Two boxes/);
    expect(() => cropBoxes({ width: 100, height: 100 }, "a:0,0,10")).toThrow(UsageError);
  });
  it("writes crops whose pixels are the frame's pixels, unscaled, each with a record", () => {
    const out = join(dir, "crops");
    const r = tool("crops", "--in", frame, "--out-dir", out, "--boxes", "mid:200,100,240,160", "--limit", "320");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const file = join(out, "frame.crop.mid.x200y100.240x160.png");
    expect(sizeOf(file)).toEqual({ width: 240, height: 160 });
    expect(rgb(file).equals(rgb(frame, { x: 200, y: 100, width: 240, height: 160 }))).toBe(true);
    const rec = JSON.parse(readFileSync(`${file}.record.json`, "utf8"));
    expect(rec).toMatchObject({ what: "crop", scale: 1, box: { name: "mid", x: 200, y: 100, width: 240, height: 160 }, source: { sha256: sha256(frame), width: 640, height: 360 } });
    expect(rec.output.sha256).toBe(sha256(file));
    expect(Object.keys(rec.code).sort()).toEqual(["tools/crops.mjs", "tools/lib/cli.mjs"]);
    // With no boxes and a limit under the frame: equal tiles.
    const tiles = join(dir, "tiles");
    expect(tool("crops", "--in", frame, "--out-dir", tiles, "--limit", "320").code).toBe(0);
    expect(readdirSync(tiles).filter((f) => f.endsWith(".png")).sort()).toEqual(["frame.crop.r1c1.x0y0.320x180.png", "frame.crop.r1c2.x320y0.320x180.png", "frame.crop.r2c1.x0y180.320x180.png", "frame.crop.r2c2.x320y180.320x180.png"]);
  }, slow);
  it("crops an approved picture only from its copy, and answers wrong usage with exit 2", () => {
    const before = sha256(approved);
    const out = join(dir, "crops-approved");
    const r = tool("crops", "--in", approved, "--out-dir", out);
    expect(r.code).toBe(0);
    const made = readdirSync(out).filter((f) => f.endsWith(".png"));
    expect(made.length).toBe(1);
    const rec = JSON.parse(readFileSync(join(out, `${made[0]}.record.json`), "utf8"));
    expect(rec.source.readFrom).toContain(join("out", "work", "copies"));
    expect(sha256(approved)).toBe(before);
    rmSync(rec.source.readFrom, { force: true });
    expect(tool("crops").code).toBe(2);
    expect(tool("crops", "--in", frame, "--out-dir", join(dir, "references", "approved")).code).toBe(2);
    expect(tool("crops", "--in", join(dir, "none.png")).code).toBe(1);
  }, slow);
});

describe("compare", () => {
  it("words the title and the two labels, and keeps the bar out of a label", () => {
    const w = compareWords({ view: "sal.seat", key: "V1", shows: "the room | Sal", frameSize: { width: 10, height: 5 }, pictureSize: { width: 20, height: 10 }, fitted: true, commitText: "abc1234" });
    expect(w.title).toBe("sal.seat beside approved picture V1");
    expect(w.labels).toEqual(["the build, sal.seat, 10x5, commit abc1234", "approved V1: the room / Sal, 20x10, fitted to 10x5"]);
  });
  it("draws the frame beside a copy of its picture at the same size, labelled, with a record", () => {
    const before = sha256(approved);
    const out = join(dir, "compare.png");
    const r = tool("compare", "--frame", frame, "--picture", approved, "--view", "room.v1", "--out", out);
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const rec = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(rec).toMatchObject({ what: "compare", view: "room.v1", sameSizeOnTheSheet: true, frame: { width: 640, height: 360, sha256: sha256(frame) }, picture: { path: approved, width: 600, height: 448, fitted: true, sha256: before } });
    expect(rec.picture.readFrom).toContain(join("out", "work", "copies"));
    expect(sizeOf(rec.picture.fittedFile)).toEqual({ width: 640, height: 360 });
    expect(rec.labels[0]).toContain("the build, room.v1, 640x360");
    expect(rec.labels[1]).toContain("approved");
    expect(rec.sheet.inputs.length).toBe(2);
    expect([rec.sheet.inputs[0].drawn.width, rec.sheet.inputs[0].drawn.height]).toEqual([rec.sheet.inputs[1].drawn.width, rec.sheet.inputs[1].drawn.height]);
    expect(sizeOf(out)).toEqual({ width: rec.output.width, height: rec.output.height });
    expect(sha256(approved)).toBe(before);
    rmSync(rec.picture.readFrom, { force: true });
    rmSync(rec.picture.fittedFile, { force: true });
  }, slow);
  it("answers wrong usage with exit 2", () => {
    expect(tool("compare", "--frame", frame).code).toBe(2);
    expect(tool("compare", "--frame", frame, "--key", "NOPE").code).toBe(2);
    expect(tool("compare", "--frame", frame, "--key", "V1", "--picture", approved).code).toBe(2);
    expect(tool("compare", "--frame", approved, "--picture", approved).code).toBe(2);
  });
});

describe("seq", () => {
  it("names the frames of a run", () => {
    expect(seqFrames({ frames: 121 })).toHaveLength(121);
    expect(seqFrames({ frames: 121, from: 10, to: 40, every: 10 })).toEqual([10, 20, 30, 40]);
    expect(seqFrames({ frames: 121, count: 5 })).toEqual([0, 30, 60, 90, 120]);
    expect(seqFrames({ frames: 3, count: 9 })).toEqual([0, 1, 2]);
    expect(seqFrames({ frames: 10, from: 4, count: 1 })).toEqual([4]);
    expect(() => seqFrames({ frames: 10, to: 10 })).toThrow(/past the last frame/);
    expect(() => seqFrames({ frames: 10, from: 5, to: 2 })).toThrow(UsageError);
    expect(() => seqFrames({ frames: 10, every: 2, count: 2 })).toThrow(UsageError);
    expect(frameFile(7)).toBe("f00007.png");
  });
  it("answers wrong usage with exit 2 before any page is opened", () => {
    expect(tool("seq", "--tier", "nope").code).toBe(2);
    expect(tool("seq", "--every", "2", "--count", "3").code).toBe(2);
    expect(tool("seq", "--take", "x.take.json", "--preset", "p").code).toBe(2);
    expect(tool("seq", "--format", "wide").code).toBe(2);
  });
});

describe("keep", () => {
  it("makes the names of export, and asks for every blank", () => {
    expect(exportName(cfg, { key: "unitStill", nn: 3, fill: { Unit: "Sal" }, resolution: "2720x1530" })).toBe("VR Poker - Sal Beside Its Picture 03 - 2720x1530");
    expect(exportName(cfg, { key: "previewOther", nn: 12, fill: { "plain description": "Sal Deals" }, resolution: "1280x720" })).toBe("VR Poker - Preview 12 - Sal Deals - 1280x720");
    expect(exportName(cfg, { key: "nightTranscript", nn: 1 })).toBe("VR Poker - A Night On Paper 01");
    expect(exportName(cfg, { what: "Host Check 01", resolution: "640x360" })).toBe("VR Poker - Host Check 01 - 640x360");
    expect(() => exportName(cfg, { key: "unitStill", nn: 3, resolution: "1x1" })).toThrow(/Unit=/);
    expect(() => exportName(cfg, { key: "roomStill", resolution: "1x1" })).toThrow(/--nn/);
    expect(() => exportName(cfg, { key: "roomStill", nn: 1 })).toThrow(/resolution/);
    expect(() => exportName(cfg, { key: "nope", nn: 1 })).toThrow(UsageError);
    expect(() => exportName(cfg, { key: "roomStill", what: "x" })).toThrow(UsageError);
    expect(() => exportName(cfg, { what: "a/b", resolution: "1x1" })).toThrow(/cannot hold/);
    for (const key of Object.keys(cfg.export.files)) {
      const name = exportName(cfg, { key, nn: 1, resolution: "1280x720", fill: { unit: "Sal", man: "Sal", group: "Cards", "piece name": "One", "plain description": "One" } });
      expect(name.startsWith("VR Poker - ")).toBe(true);
      expect(name).not.toMatch(/[<>]/);
    }
  });
  it("copies a chosen output and its record to a tracked folder, once, and never over another file", async () => {
    const base = join(dir, "repo");
    const work = join(base, "out", "work");
    mkdirSync(work, { recursive: true });
    const a = join(work, "a.png");
    picture(a, "testsrc2=s=320x180");
    writeFileSync(`${a}.record.json`, JSON.stringify({ what: "still", commit: "abc1234", tier: "film" }));
    const first = await keepFile({ from: a, to: "deliver", key: "roomStill", nn: 1, base, cfg });
    expect(first).toMatchObject({ name: "VR Poker - The Room From The Seat 01 - 320x180.png", already: false, hadRecord: true });
    expect(sha256(first.target)).toBe(sha256(a));
    const rec = JSON.parse(readFileSync(`${first.target}.record.json`, "utf8"));
    expect(rec).toMatchObject({ what: "keep", to: "deliver", key: "roomStill", sha256: sha256(a), resolution: "320x180", sourceRecord: { what: "still", commit: "abc1234", tier: "film" } });
    // The same bytes again: nothing changes.
    expect((await keepFile({ from: a, to: "deliver", key: "roomStill", nn: 1, base, cfg })).already).toBe(true);
    // Other bytes under the same name, in either tracked folder: refused, the kept file untouched.
    const b = join(work, "b.png");
    picture(b, "testsrc=s=320x180");
    await expect(keepFile({ from: b, to: "deliver", key: "roomStill", nn: 1, base, cfg })).rejects.toThrow(/already exists with other bytes/);
    await expect(keepFile({ from: b, to: "out", key: "roomStill", nn: 1, base, cfg })).rejects.toThrow(/already exists with other bytes/);
    expect(sha256(first.target)).toBe(sha256(a));
    expect((await keepFile({ from: b, to: "out", key: "roomStill", nn: 2, base, cfg })).name).toBe("VR Poker - The Room From The Seat 02 - 320x180.png");
    // A dry run writes nothing; a file with no picture in it needs no resolution only where the name has none.
    const t = join(work, "night.txt");
    writeFileSync(t, "a night\n");
    const dry = await keepFile({ from: t, to: "out", key: "nightTranscript", nn: 1, base, cfg, dry: true });
    expect(dry.name).toBe("VR Poker - A Night On Paper 01.txt");
    expect(existsSync(dry.target)).toBe(false);
    await expect(keepFile({ from: t, to: "out", key: "roomStill", nn: 1, base, cfg })).rejects.toThrow(/resolution/);
    await expect(keepFile({ from: a, to: "references", what: "X", base, cfg })).rejects.toThrow(UsageError);
    await expect(keepFile({ from: approved, to: "out", what: "X", base, cfg })).rejects.toThrow(/never kept/);
    await expect(keepFile({ from: a, to: "out", what: "X", base, cfg: { ...cfg, repo: { ...cfg.repo, maxFileMb: 0.0001 } } })).rejects.toThrow(/maxFileMb/);
    expect(readdirSync(join(base, "out")).filter((f) => f !== "work").sort()).toEqual(["VR Poker - The Room From The Seat 02 - 320x180.png", "VR Poker - The Room From The Seat 02 - 320x180.png.record.json"]);
  }, slow);
  it("answers wrong usage with exit 2 and writes nothing on --dry", () => {
    expect(tool("keep").code).toBe(2);
    expect(tool("keep", "--from", frame, "--to", "elsewhere", "--what", "X").code).toBe(2);
    expect(tool("keep", "--from", frame, "--to", "out", "--key", "roomStill").code).toBe(2);
    const r = tool("keep", "--from", frame, "--to", "deliver", "--key", "roomStill", "--nn", "97", "--dry");
    expect(r.code).toBe(0);
    expect(r.out).toContain("Would keep: deliver/VR Poker - The Room From The Seat 97 - 640x360.png");
    expect(existsSync(join(repo, "deliver", "VR Poker - The Room From The Seat 97 - 640x360.png"))).toBe(false);
  }, slow);
});
