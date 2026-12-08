// THE THIRD TAKE OF rocket.launch IS HELD (the lead's B3628, Dec 8, 2026): "The third take: (b), held. ... A pass
// that rests on one sliver of 0.01 s standing 1 dB over the line of silence is not one sound without a hole, and
// Brandon's word is that the sound's quality is not traded for a shipped file. Nothing ships; rocket.launch stays
// NOT MET by name; no fourth buy."
// The kit's check as it stands passed the take (longest silence 0.730 s where 0.75 s is allowed), so the ledger's
// row says "checks passed" and the plan reads take 1 as bought. These rows hold that the ship step ships nothing
// of the row while the hold stands, that the game's list keeps it not shipped by name, and that the sampler's card
// of the waiting rows counts the third call. Nobody in the build can hear: how the take sounds is UNKNOWN.
import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll } from "vitest";
// @ts-expect-error plain .mjs modules, no types
import { THIRD_HELD, thirdHold } from "../pipeline/sound/lib/thirdhold.mjs";
// @ts-expect-error plain .mjs modules, no types
import { shipSound } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error plain .mjs modules, no types
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error plain .mjs modules, no types
import { unitState } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error plain .mjs modules, no types
import { heldCostsOf, heldWordsOf } from "../tools/lib/samplers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ID = "rocket.launch";
const FILE = "rocket.launch.take1.third.wav";
const scratch = mkdtempSync(join(tmpdir(), "vr-poker-thirdhold-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

describe("the hold on the third take of rocket.launch (B3628)", () => {
  it("names the row, its take, its file and the lead's ruling; no other row, take or file is held", () => {
    expect(Object.keys(THIRD_HELD)).toEqual([ID]);
    const h = thirdHold(ID, 1, join("x", FILE));
    expect(h.rule).toContain("B3628");
    expect(h.file).toBe(FILE);
    expect(h.why).toContain("0.730 s");
    expect(h.why).toContain("0.01 s");
    expect(thirdHold(ID, 2, join("x", "rocket.launch.take2.third.wav"))).toBeNull();
    expect(thirdHold(ID, 1, join("x", "rocket.launch.take1.remake.wav"))).toBeNull();
    expect(thirdHold("tape.load", 1, join("x", "tape.load.take1.third.wav"))).toBeNull();
  });

  it("the ship step ships nothing of the row though the ledger reads the take as bought, and says why by name", () => {
    const sourceDir = join(scratch, "source");
    mkdirSync(sourceDir, { recursive: true });
    // Files with nothing in them: a step that went on to decode one would throw, so nothing here is decoded.
    for (const f of ["rocket.launch.take1.wav", "rocket.launch.take1.remake.wav", FILE, "rocket.launch.take2.wav", "rocket.launch.take2.remake.wav"]) writeFileSync(join(sourceDir, f), "");
    const ctx = { root: scratch, sourceDir, state: (_id: string, take: number) => (take === 1 ? "bought" : "failed") };
    const got = shipSound({ id: ID, kind: "one", group: "shop", takes: 2, keep: 1, seconds: 3 }, ctx) as { entries: unknown[]; notShipped: { row: string; take: number; why: string }[]; lines: string[] };
    expect(got.entries).toEqual([]);
    expect(got.notShipped.map((n) => n.take)).toEqual([1, 2]);
    const one = got.notShipped[0];
    expect(one.row).toBe(ID);
    expect(one.why).toContain(`\`${FILE}\``);
    expect(one.why).toContain("held by the lead's ruling B3628");
    expect(one.why).toContain("ships nothing");
    expect(one.why).toContain("no fourth buy");
    expect(got.lines.join("\n")).toContain("Take 1: NOTHING SHIPS");
  });

  it("on the tree: the ledger reads the third take as passed, and the game's list has no file of the row and names the hold", () => {
    const rows = readLedger(join(root, "audio/LEDGER.csv"));
    expect(unitState(rows, ID, "sound", 1, 1).state).toBe("bought");
    const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown>; notShipped: { row: string; take: number; why: string }[] };
    expect(list.items[ID]).toBeUndefined();
    const mine = list.notShipped.filter((n) => n.row === ID);
    expect(mine.map((n) => n.take).sort()).toEqual([1, 2]);
    expect(mine.find((n) => n.take === 1)!.why).toContain("held by the lead's ruling B3628");
    expect(mine.find((n) => n.take === 1)!.why).toContain(FILE);
  });

  it("the sampler's card of the waiting rows counts the third call and says it passed and does not ship", () => {
    const text = readFileSync(join(root, "audio/LEDGER.csv"), "utf8");
    const c = heldCostsOf(text, [ID]).get(ID);
    expect([c.calls, c.takes, c.remakes, c.thirds, c.failed]).toEqual([5, 2, 2, 1, 4]);
    expect(c.creditsCharged).toBe(165);
    const words = heldWordsOf({ id: ID }, c);
    expect(words).toContain(`${ID}: waiting. Every take and its one remake failed the check "one sound, no hole"`);
    expect(words).toContain("1 third take");
    expect(words).toContain("does not ship");
    expect(words).toContain("165 credits charged, for 5 calls");
    // A row with no third call reads as it did.
    const tape = heldCostsOf(text, ["tape.load"]).get("tape.load");
    expect(tape.thirds).toBe(0);
    expect(heldWordsOf({ id: "tape.load" }, tape)).not.toContain("third");
  });
});
