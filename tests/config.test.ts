// Startup validation of the config: the real config passes, and each failure the kit names fails loudly
// (kit/05-ARCHITECTURE.md, The config; kit/08-BUILD-ORDER.md, Phase 0 step 8).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../config/showcase.json";
import { ConfigError, assertConfig, validateConfig, type ConfigFacts, type LineRow } from "../src/core/validate";
// @ts-expect-error plain JavaScript helper shared with the tools
import { diskFacts } from "../tools/lib/facts.mjs";

const facts = diskFacts() as Required<Pick<ConfigFacts, "files" | "lines" | "sounds" | "reviewSet" | "look" | "musicFiles">> & ConfigFacts;
const copyOf = <T>(v: T): T => JSON.parse(JSON.stringify(v));
type Loose = Record<string, any>;
const changed = (edit: (c: Loose) => void): Loose => {
  const c = copyOf(config) as Loose;
  edit(c);
  return c;
};
const failsWith = (cfg: unknown, f: ConfigFacts, text: RegExp) => {
  const problems = validateConfig(cfg, f);
  expect(problems.join("\n")).toMatch(text);
  expect(() => assertConfig(cfg, f)).toThrow(ConfigError);
};

describe("the config as committed", () => {
  it("passes with everything read from disk", () => {
    expect(validateConfig(config, facts)).toEqual([]);
  });
  it("has all 14 approved pictures on disk", () => {
    expect(Object.keys(config.keys)).toHaveLength(14);
    for (const k of Object.values(config.keys)) expect(facts.files).toContain(k.file);
  });
  it("passes with no facts at all, as a bare page would", () => {
    expect(validateConfig(config)).toEqual([]);
  });
});

describe("startup validation fails loudly on", () => {
  it("a missing key", () => {
    failsWith(changed((c) => delete c.clock.tickHz), facts, /missing key clock\.tickHz/);
    failsWith(changed((c) => delete c.elevenlabs.cap), facts, /missing key elevenlabs\.cap/);
    failsWith(changed((c) => delete c.keys.V1.file), facts, /missing key keys\.V1\.file/);
    failsWith(changed((c) => delete c.shop), facts, /missing key shop\.items/);
  });
  it("a unit that names a key that does not exist", () => {
    failsWith(changed((c) => c.units.sal.keys.push("P9")), facts, /unit sal names key P9/);
  });
  it("a part that names a unit that does not exist", () => {
    failsWith(config, { ...facts, parts: { rows: [{ id: "sal.head", unit: "salvatore", state: "planned" }] } }, /part sal\.head belongs to unit salvatore/);
  });
  it("the committed parts register passes, its code and sound rows belonging to no unit", () => {
    const register = JSON.parse(readFileSync(new URL("../parts/PARTS.json", import.meta.url), "utf8")) as { rows: { id: string; unit: string; state: string }[] };
    expect(register.rows.length).toBeGreaterThan(1000);
    expect(register.rows.some((r) => r.unit === "code")).toBe(true);
    expect(register.rows.some((r) => r.unit === "sound")).toBe(true);
    expect(validateConfig(config, { ...facts, parts: register })).toEqual([]);
  });
  it("a row of the register with a made-up unit", () => {
    const register = JSON.parse(readFileSync(new URL("../parts/PARTS.json", import.meta.url), "utf8")) as { rows: { id: string; unit: string; state: string }[] };
    const rows = [...register.rows, { id: "music.band", unit: "music", state: "stand-in" }];
    failsWith(config, { ...facts, parts: { ...register, rows } }, /part music\.band belongs to unit music, which is not in units/);
    // "none" itself is not a name the register uses: only code and sound are let through.
    failsWith(config, { ...facts, parts: { rows: [{ id: "x.y", unit: "none", state: "stand-in" }] } }, /part x\.y belongs to unit none/);
  });
  it("a voice that does not exist", () => {
    failsWith(changed((c) => (c.game.dealer = "Tony")), facts, /game\.dealer Tony has no voice/);
    failsWith(changed((c) => delete c.elevenlabs.voices.Vince), facts, /Vince/);
    failsWith(config, { ...facts, lines: [...facts.lines, { id: "x.1", speaker: "Tony", kind: "line" }] }, /line x\.1 is spoken by Tony/);
    failsWith(changed((c) => (c.elevenlabs.voices.Sal.id = "")), facts, /voices\.Sal has no voice id/);
  });
  it("a sound id that does not exist", () => {
    failsWith(changed((c) => (c.elevenlabs.priceTest.sound = "fan.tock")), facts, /fan\.tock is not a sound id/);
  });
  it("a line id that does not exist", () => {
    const reviewSet = copyOf(facts.reviewSet) as { pieces: { key: string; ids: string[] }[] };
    reviewSet.pieces[0].ids.push("no.such.line");
    failsWith(config, { ...facts, reviewSet }, /names line no\.such\.line/);
    failsWith(changed((c) => c.faces.earlyPieces.push("nothing")), facts, /earlyPieces names nothing/);
  });
  it("a missing approved picture", () => {
    const gone = config.keys.F1.file;
    failsWith(config, { ...facts, files: facts.files.filter((f) => f !== gone) }, /approved picture F1 is missing/);
  });
  it("a clock that breaks the rule in clock.note", () => {
    failsWith(changed((c) => (c.clock.tickHz = 50)), facts, /tickHz 50 does not divide evenly by captureFps 30/);
    failsWith(changed((c) => (c.clock.puppetStepHz = 12)), facts, /captureFps 30 does not divide evenly by puppetStepHz 12/);
    failsWith(changed((c) => (c.faces.stepHz = 24)), facts, /captureFps 30 does not divide evenly by faces\.stepHz 24/);
    failsWith(changed((c) => (c.clock.captureFps = 24)), facts, /does not divide evenly/);
  });
  it("formats.preview.fps not equal to clock.captureFps", () => {
    failsWith(changed((c) => (c.formats.preview.fps = 60)), facts, /formats\.preview\.fps 60 is not equal to clock\.captureFps 30/);
  });
  it("budgets.site.largestFileMb not equal to repo.hostedFileMaxMb", () => {
    failsWith(changed((c) => (c.budgets.site.largestFileMb = 20)), facts, /largestFileMb 20 is not equal to repo\.hostedFileMaxMb 10/);
  });
  it("talk.gapSeconds disagreeing with the script", () => {
    failsWith(changed((c) => (c.talk.gapSeconds["a beat"] = 1)), facts, /gapSeconds\["a beat"\] is 1 but script\/lines\.json has 0\.75/);
    failsWith(changed((c) => delete c.talk.gapSeconds["cuts in"]), facts, /cuts in/);
    const lines = copyOf(facts.lines) as LineRow[];
    const row = lines.find((r) => r.lands === "right away")!;
    row.gap_seconds = 0.3;
    failsWith(config, { ...facts, lines }, /gapSeconds\["right away"\] is 0\.2 but script\/lines\.json has 0\.3/);
  });
  it("a core grip with no authored grip once its thing is built", () => {
    const parts = { rows: [{ id: "table.whiskey_glass", unit: "table", state: "built", grip: "whiskey glass" }] };
    failsWith(config, { ...facts, parts, grips: ["card fan"] }, /grip "whiskey glass" is in hands\.coreGrips and its thing \(table\.whiskey_glass\) is built/);
    expect(validateConfig(config, { ...facts, parts, grips: ["whiskey glass"] })).toEqual([]);
    expect(validateConfig(config, { ...facts, parts: { rows: [{ ...parts.rows[0], state: "planned" }] }, grips: [] })).toEqual([]);
  });
  it("a shop thing with no price", () => {
    failsWith(changed((c) => delete c.shop.items[3].price), facts, /shop item beer has no price/);
    failsWith(changed((c) => (c.shop.items[0].price = 0)), facts, /shop item lighter has no price/);
  });
  it("the look file missing a light group the config names", () => {
    failsWith(config, { ...facts, look: { lightGroups: { lamp: {}, fill: {} } } }, /lightGroups names neon/);
  });
});
