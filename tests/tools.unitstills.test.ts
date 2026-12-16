// tools/unitstills.mjs: the plan of one still for every unit at its fixed test view (kit/07-QUALITY-BAR.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of the tools
import { unitStillPlan, unitStillLine, FIXED_TEST_VIEWS, BESIDE, MOMENT_OF } from "../tools/lib/unitstills-plan.mjs";
import { gamePresets } from "../src/capture/presets";

const top = join(__dirname, "..");
const cfg = JSON.parse(readFileSync(join(top, "config", "showcase.json"), "utf8"));
const kit = readFileSync(join(top, "kit", "07-QUALITY-BAR.md"), "utf8");

describe("the plan of the unit stills", () => {
  it("has one row for every unit of the config, at the kit's fixed test view", () => {
    const rows = unitStillPlan(cfg);
    expect(rows.map((r: { unit: string }) => r.unit)).toEqual(Object.keys(cfg.units));
    const line = kit.split("\n").find((l) => l.includes("the fixed test views are"))!;
    for (const r of rows) expect(line).toContain(`\`${r.view}\``);
    // the kit's line names as many views as there are units: none is left over
    expect(line.slice(line.indexOf("the fixed test views are")).match(/`[a-z0-9.]+`/g)!.length).toBe(rows.length);
  });
  it("sets each view beside the picture the kit's table names for it", () => {
    for (const [unit, view] of Object.entries(FIXED_TEST_VIEWS)) {
      const key = (BESIDE as Record<string, string | null>)[unit];
      const row = kit.split("\n").find((l) => l.startsWith(`| \`${unit}\` |`))!;
      const cell = row.split("|").find((c) => c.includes(`\`${view}\``))!;
      if (key) expect(cell).toMatch(new RegExp(`beside ${key}\\b`));
      else expect(cell).not.toMatch(/beside/);
    }
  });
  it("sizes a still from the picture it sits beside, and a still alone at seatStill", () => {
    const rows = unitStillPlan(cfg, { sizeOf: (key: string) => (key === "T" ? { width: 111, height: 77 } : null) });
    const of = (u: string) => rows.find((r: { unit: string }) => r.unit === u);
    expect(of("table").format).toBe("111x77");
    expect(of("room").format).toBe("2720x1530");
    expect(of("shop").format).toBe(`${cfg.formats.seatStill.width}x${cfg.formats.seatStill.height}`);
    expect(of("shop").alone).toBe(true);
    expect(of("shop").key).toBe(null);
  });
  it("takes only the units asked for and refuses a name that is no unit", () => {
    expect(unitStillPlan(cfg, { only: ["room", "shop"] }).map((r: { unit: string }) => r.unit)).toEqual(["room", "shop"]);
    expect(() => unitStillPlan(cfg, { only: ["bar"] })).toThrow(/No unit is named bar/);
  });
  it("takes the shop at its own moment, show.things frame 4, and every other unit at the tool's", () => {
    const rows = unitStillPlan(cfg, { preset: "hand.draw", frame: 9 });
    for (const r of rows as { unit: string; preset: string; frame: number }[]) {
      if (r.unit === "shop") expect([r.preset, r.frame]).toEqual(["show.things", 4]);
      else expect([r.unit, r.preset, r.frame]).toEqual([r.unit, "hand.draw", 9]);
    }
    const plain = unitStillPlan(cfg) as { unit: string; preset: string; frame: number }[];
    expect(plain.find((r) => r.unit === "sal")).toMatchObject({ preset: "hand.before-draw", frame: 0 });
    // a unit's own moment is a preset of the game
    for (const own of Object.values(MOMENT_OF as Record<string, { preset: string; frame: number }>)) {
      expect(Object.keys(gamePresets)).toContain(own.preset);
      expect(Number.isInteger(own.frame) && own.frame >= 0).toBe(true);
    }
  });
  it("never prints PASS: a made still still waits for its number", () => {
    const [row] = unitStillPlan(cfg, { only: ["room"] });
    const made = unitStillLine(row, { made: true, file: "out/work/unitstills/x.png", kept: null, seconds: 3 });
    const not = unitStillLine(row, { made: false, why: "The page names no view sal.seat." });
    expect(made).toMatch(/^MADE {2}room, room\.v1 beside V1/);
    expect(not).toMatch(/^NOT MADE {2}room/);
    expect(made + not).not.toMatch(/PASS|MET/);
  });
});
