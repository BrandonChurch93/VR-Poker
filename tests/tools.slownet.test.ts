// tools/slownet.mjs: the lines of kit/09-QA-GAUNTLET.md, row 20 (Loading, a test with the network slowed).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { conditions, filesOfLine, arrivedAt, lineFaults, slowedLine, calledLine, frozenLine, slowLines, lastLine } from "../tools/lib/slownet-plan.mjs";

const top = join(__dirname, "..");
const audio = { sets: { first: { dir: "opus", ext: "ogg" }, second: { dir: "mp3", ext: "mp3" } }, items: { "A1.01": { pieces: [{ file: "voice/A1.01" }] }, "B2.02": { pieces: [{ file: "voice/B2.02" }] } } };
const index = { packs: ["packs/audio-0.aa.bin", "packs/audio-1.bb.bin"], entries: { "audio/opus/voice/A1.01.ogg": [0, 0, 10], "audio/opus/voice/B2.02.ogg": [1, 0, 10] } };
const packs = { faces: "packs/faces.cc.json", facesLater: "packs/faces-later.dd.json" };
const faces = { first: ["A1.01"], later: ["B2.02"] };
const site = { audio, index, packs, faces };
const files = { "A1.01": filesOfLine("A1.01", site), "B2.02": filesOfLine("B2.02", site), "S.00": filesOfLine("S.00", site) };
const arrived = { "packs/audio-0.aa.bin": 2000, "packs/faces.cc.json": 1500, "packs/audio-1.bb.bin": 60000, "packs/faces-later.dd.json": 30000 };
const man = (a = 5, b = 9) => ({ loading: { changes: a, longest: 300 }, after: { changes: b, longest: 400 } });
const read = (over = {}) => ({
  conditions: conditions(),
  buttonSeconds: 20,
  lastArrivalMs: 60000,
  seed: 1987,
  ticks: 18000,
  stepped: 18000,
  loadingTicks: 3600,
  missed: 0,
  lines: [{ id: "A1.01", tick: 200, at: 3400, notLoaded: false }, { id: "B2.02", tick: 4000, at: 66000, notLoaded: false }],
  files,
  arrived,
  resources: [{ path: "packs/audio-1.bb.bin", bytes: 7500000, ms: 38000 }, { path: "packs/faces.cc.json", bytes: 1800000, ms: 9000 }],
  men: { Sal: man(), Vince: man(), Donnie: man() },
  frames: { loading: 40, all: 200, longestMs: 900 },
  stills: ["out/slow.loading.1.png", "out/slow.loading.2.png"],
  ...over,
});

describe("which files hold a row", () => {
  it("names the pack that holds the voice where the index has it, the file itself where it has not, and the face's pack", () => {
    expect(files["A1.01"]).toEqual({ voice: ["packs/audio-0.aa.bin", "audio/mp3/voice/A1.01.mp3"], face: "packs/faces.cc.json", silent: false });
    expect(files["B2.02"].face).toBe("packs/faces-later.dd.json");
    expect(files["S.00"]).toEqual({ voice: [], face: null, silent: true });
    expect(filesOfLine("A1.01", { audio, index: null, packs: null, faces: null })).toEqual({ voice: ["audio/opus/voice/A1.01.ogg", "audio/mp3/voice/A1.01.mp3"], face: null, silent: false });
  });
  it("reads the lists the site ships: sets with a folder and an ending, items with pieces", () => {
    const shipped = JSON.parse(readFileSync(join(top, "public", "audio", "manifest.json"), "utf8"));
    const got = filesOfLine("A1.01", { audio: shipped, index: null, packs: null, faces: null });
    expect(got.silent).toBe(false);
    expect(got.voice[0]).toMatch(/^audio\/[a-z0-9]+\/.+A1\.01\.[a-z0-9]+$/);
  });
  it("finds an arrival by the end of its name", () => {
    expect(arrivedAt("packs/faces.cc.json", arrived)).toBe(1500);
    expect(arrivedAt("packs/none.json", arrived)).toBeNull();
    expect(arrivedAt(null, arrived)).toBeNull();
  });
});

describe("one started row", () => {
  it("has no fault when its voice and its face had arrived before it started", () => {
    expect(lineFaults({ id: "A1.01", at: 3400 }, files["A1.01"], arrived)).toEqual([]);
    expect(lineFaults({ id: "S.00", at: 10 }, files["S.00"], arrived)).toEqual([]);
  });
  it("names the page's own mark, a voice on its way, a face on its way, a file that never came", () => {
    expect(lineFaults({ id: "A1.01", at: 3400, notLoaded: true }, files["A1.01"], arrived)[0]).toMatch(/marks it as started/);
    expect(lineFaults({ id: "A1.01", at: 1700 }, files["A1.01"], arrived)[0]).toMatch(/0\.3 s before its voice file had arrived/);
    expect(lineFaults({ id: "A1.01", at: 1000 }, files["A1.01"], arrived)[1]).toMatch(/0\.5 s before its face file had arrived/);
    expect(lineFaults({ id: "B2.02", at: 40000 }, files["B2.02"], arrived)[0]).toMatch(/20 s before its voice file/);
    expect(lineFaults({ id: "B2.02", at: 99000 }, files["B2.02"], {})).toEqual(["its voice file had not arrived when the watch ended", "its face file had not arrived when the watch ended"]);
  });
});

describe("the lines of the slowed network", () => {
  it("the network counts as slowed only when the largest file came no faster than asked", () => {
    expect(conditions()).toMatchObject({ down: 1600, up: 750, latencyMs: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
    expect(slowedLine(read()).state).toBe("PASS");
    expect(slowedLine(read()).words).toMatch(/7\.5 MB\) took 38 s, 1579 kbit\/s/);
    expect(slowedLine(read({ resources: [{ path: "packs/audio-1.bb.bin", bytes: 7500000, ms: 900 }] })).state).toBe("FAIL");
    expect(slowedLine(read({ resources: [] })).state).toBe("NOT MEASURED");
    expect(slowedLine({ failed: "Timeout" }).state).toBe("FAIL");
  });
  it("passes the rows only when some started while files were arriving and none was called too soon", () => {
    expect(calledLine(read()).state).toBe("PASS");
    expect(calledLine(read()).words).toMatch(/2 lines started in 18000 ticks .* 1 of them while files were still arriving/);
    const soon = calledLine(read({ lines: [{ id: "B2.02", tick: 900, at: 15000, notLoaded: false }] }));
    expect(soon.state).toBe("FAIL");
    expect(soon.words).toMatch(/1 called too soon: B2\.02 at tick 900 \(it started 45 s before its voice file had arrived\)/);
    expect(calledLine(read({ lines: [{ id: "A1.01", tick: 200, at: 3400, notLoaded: true }] })).state).toBe("FAIL");
  });
  it("is NOT MEASURED, never PASS, when no line started, none started while files arrived, or the watch missed one", () => {
    expect(calledLine(read({ lines: [] })).state).toBe("NOT MEASURED");
    expect(calledLine(read({ lastArrivalMs: 1000 })).state).toBe("NOT MEASURED");
    expect(calledLine(read({ missed: 2 })).state).toBe("NOT MEASURED");
    expect(calledLine({ failed: "x" }).state).toBe("NOT MEASURED");
  });
  it("never passes what is seen: the men's line is a measure by ticks, red when the clock stood or a man did not change", () => {
    expect(frozenLine(read()).state).toBe("NOT MEASURED");
    expect(frozenLine(read()).words).toMatch(/Whether a man is SEEN frozen is for an eye: stills out\/slow\.loading\.1\.png/);
    expect(frozenLine(read({ stepped: 17990 })).state).toBe("FAIL");
    expect(frozenLine(read({ men: { Sal: man(0), Vince: man(), Donnie: man() } })).state).toBe("FAIL");
    expect(frozenLine(read({ loadingTicks: 100, men: { Sal: man(0), Vince: man(), Donnie: man() } })).state).toBe("NOT MEASURED");
  });
  it("tries nothing when the network was not slowed, and says so in the last line", () => {
    const lines = slowLines(read({ resources: [{ path: "packs/audio-1.bb.bin", bytes: 7500000, ms: 900 }] }));
    expect(lines.map((l: { state: string }) => l.state)).toEqual(["FAIL", "NOT MEASURED", "NOT MEASURED"]);
    expect(lastLine(lines)).toBe("Slowed network: FAIL, 3 of 3 lines not passed: 1 FAIL, 2 NOT MEASURED.");
    expect(lastLine(slowLines(read()))).toBe("Slowed network: FAIL, 1 of 3 lines not passed: 0 FAIL, 1 NOT MEASURED.");
  });
  it("is named in the kit's own words", () => {
    const kit = readFileSync(join(top, "kit", "09-QA-GAUNTLET.md"), "utf8");
    expect(kit).toContain("No line is called before its sound and face are loaded; no man is seen frozen while something loads | Test with the network slowed");
  });
});
