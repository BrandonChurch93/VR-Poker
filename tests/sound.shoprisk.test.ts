// The buy menu's rows read before they are bought (the lead's word, Dec 2, 2026, 8:20 AM MT). Paper only: the
// list, the ledger and the records are read. No call is made and nothing is bought. The columns "Risk" and "Why"
// are a reading of words, not a measure; these tests hold the counts and the costs, not the reading.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error a plain module of the pipeline
import { shopRisk, shopRiskLines, READING, LEVELS } from "../pipeline/sound/shop-risk.mjs";
// @ts-expect-error a plain module of the pipeline
import { makePlan } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module of the pipeline
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";

const root = path.join(__dirname, "..");
const J = (p: string) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const list = J("sound/sounds.json").sounds as { id: string; group: string; kind: string }[];
const shopIds = new Set(list.filter((r) => r.group === "shop").map((r) => r.id));
// The ledger as it stood before the shop: the paper reads that, so it does not change while the shop is bought.
// A new take bought on a note from Brandon (kit/addenda/012, M56) is left out as well: it is held to pass marks of its own.
const before = (readLedger(path.join(root, "audio/LEDGER.csv")) as { kind: string; row_id: string; note: string }[]).filter((r) => !shopIds.has(r.row_id) && !/^on a note, /.test(r.note));
const d = shopRisk();

describe("the buy menu's rows on paper", () => {
  it("names every row of the shop once, and no other row", () => {
    const shop = list.filter((r) => r.group === "shop").map((r) => r.id).sort();
    expect(shop.length).toBe(44);
    expect(d.shop.map((s: { row: { id: string } }) => s.row.id).sort()).toEqual(shop);
    for (const id of Object.keys(READING)) expect(shop, id).toContain(id);
  });

  it("each row's calls and credits are the buyer's own plan's, as it stood before the shop", () => {
    const config = J("config/showcase.json");
    const plan = makePlan({ config, sounds: list, pieces: J(config.talk.reviewSet).pieces, lines: J("script/lines.json"), ledger: before, moments: J("script/moments.json").moments });
    const units = plan.rows.find((r: { key: string }) => r.key === "shop").units as { id: string; cost: number }[];
    for (const s of d.shop) {
      const mine = units.filter((u) => u.id === s.row.id);
      expect(mine.length, s.row.id).toBe(s.n);
      for (const u of mine) expect(u.cost, s.row.id).toBe(s.cost);
    }
    expect(d.shop.reduce((t: number, s: { n: number }) => t + s.n, 0)).toBe(units.length);
    expect(d.shop.reduce((t: number, s: { n: number; cost: number }) => t + s.n * s.cost, 0)).toBe(units.reduce((t, u) => t + u.cost, 0));
  });

  it("the worse risk stands first, and a row where nothing is looked for adds nothing", () => {
    const order = Object.keys(LEVELS);
    const at = d.shop.map((s: { read: { level: string } }) => order.indexOf(s.read.level));
    expect(at.every((v: number) => v >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const s of d.shop) {
      if (s.read.level === "C" || s.read.noRemake) expect(s.adds, s.row.id).toBe(0);
      else expect(s.adds, s.row.id).toBe(s.n * s.cost);
      expect(String(s.read.why ?? "x").length, s.row.id).toBeGreaterThan(0);
    }
  });

  it("the history counts every bought row's calls of the ledger once", () => {
    const ledger = before.filter((r) => r.kind === "sound");
    expect(d.soundCalls).toBe(ledger.length);
    expect(d.bought.length).toBe(list.filter((r) => r.group !== "shop").length);
    expect(d.bought.reduce((t: number, b: { calls: unknown[] }) => t + b.calls.length, 0)).toBe(ledger.length);
    // The five kinds and the whole-take calls of the `perf` rows are all the calls, each once.
    const inKinds = d.kinds.reduce((t: number, k: { calls: unknown[] }) => t + k.calls.length, 0);
    const wholePerf = d.whole.reduce((t: number, b: { whole: unknown[] }) => t + b.whole.length, 0);
    expect(inKinds + wholePerf).toBe(ledger.length);
    // No call bought one event a call failed a check at its first reading.
    for (const k of d.kinds.filter((x: { key: string }) => x.key.startsWith("perf"))) expect(k.failed.length, k.key).toBe(0);
  });

  it("the record in the repo is this table (but for the line that says when)", () => {
    const fresh = shopRiskLines("now").join("\n").split("\n");
    const kept = fs.readFileSync(path.join(root, "audio/records/SHOP-RISK.md"), "utf8").split("\n");
    expect(kept.length).toBe(fresh.length);
    kept.forEach((line, i) => { if (!line.startsWith("Written ")) expect(line, `line ${i + 1}`).toBe(fresh[i]); });
  });

  it("the script makes no call and writes nothing but its record", () => {
    const text = fs.readFileSync(path.join(root, "pipeline/sound/shop-risk.mjs"), "utf8");
    for (const word of ["fetch(", "curl", "HTTPS_PROXY", "child_process", "api.mjs"]) expect(text.includes(word), word).toBe(false);
    expect((text.match(/writeFileSync/g) ?? []).length).toBe(1);
  });
});
