// A piece of the review set is not a scene by itself (kit/addenda/004, section 5: the manager's call M17; the
// lead's Decision B23). The rule is read from script/moments.json, not from a list of ids. Nothing is bought.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { madeAs, momentOf, isConversation, proofLine, LINE_NOTE, LINE_PRICE_STOP, LINES_SUM_OVER_SCENE } from "../pipeline/sound/lib/lines.mjs";
// @ts-expect-error a plain module with no types
import { makePlan, guard, callCost } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow } from "../pipeline/sound/lib/ledger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const config = read("config/showcase.json");
const sounds = read("sound/sounds.json").sounds;
type Piece = { key: string; ids: string[]; characters: number };
const pieces = read(config.talk.reviewSet).pieces as Piece[];
const lines = read("script/lines.json") as { id: string; v4: string; kind: string }[];
type Moment = { id: string; play: string; reply_to: string | null; entries: { id: string }[] };
const moments = read("script/moments.json").moments as Moment[];
type Ledger = Record<string, string>[];
type Unit = { kind: string; id: string; take: number; cost: number; amount: number; state: string; line?: boolean; of?: string; why?: string };
const add = (ledger: Ledger, id: string, kind: string, amount: number, charged: number, why: string, close: string): Ledger => {
  const p = planRow(ledger, { time_mt: "Dec 2, 2026, 1:00:00 AM MT", row_id: id, kind, model: kind === "sound" ? "eleven_text_to_sound_v3" : "eleven_v4", seconds_or_characters: String(amount), planned_credits: String(charged || 1), note: why });
  return closeRow(p.rows, p.index, { charged, accountRemaining: 99000, note: close });
};
const proved = { hand: "made up for the test" };
const voiceUnits = (ledger: Ledger, lineProof: Record<string, string> = proved) => (makePlan({ config, sounds, pieces, lines, ledger, moments, lineProof }).rows as { units: Unit[] }[]).flatMap((r) => r.units).filter((u) => u.kind === "voice");
const before10 = new Date("2026-12-02T09:00:00Z");

describe("how a piece of the review set is voiced (kit/11-TALK.md, section 7; kit/addenda/004, section 5)", () => {
  it("falls on the one-line side only where every row sits in a moment that is neither a `sequence` nor a reply chain: `hand` alone of the eight", () => {
    const sides = Object.fromEntries(pieces.map((p) => [p.key, madeAs(p, moments)]));
    expect(sides).toEqual({ hand: "lines", debt: "scene", mustache: "scene", bottle: "scene", pride: "scene", weather: "scene", peanut: "scene", head: "scene" });
  });
  it("reads the rule from the moments: a sequence, a reply, and a moment that is replied to are conversations; a row in no moment guesses nothing", () => {
    const ms = [
      { id: "m1", play: "pick", reply_to: null, entries: [{ id: "a" }] },
      { id: "m2", play: "sequence", reply_to: null, entries: [{ id: "b" }] },
      { id: "m3", play: "who", reply_to: "m4", entries: [{ id: "c" }] },
      { id: "m4", play: "pick", reply_to: null, entries: [{ id: "d" }] },
    ];
    expect(madeAs({ ids: ["a"] }, ms)).toBe("lines");
    expect(madeAs({ ids: ["a", "b"] }, ms)).toBe("scene");
    expect(madeAs({ ids: ["c"] }, ms)).toBe("scene");
    expect(madeAs({ ids: ["d"] }, ms)).toBe("scene");
    expect(madeAs({ ids: ["a", "zz"] }, ms)).toBe("scene");
    expect(isConversation(momentOf("a", ms), ms)).toBe(false);
  });
  it("plans one call a row for `hand`, each rounded up, and the sum stays inside the piece's price as a scene and 7 in 100", () => {
    const hand = pieces.find((p) => p.key === "hand") as Piece;
    const units = voiceUnits([]).filter((u) => u.of === "hand");
    expect(units.map((u) => u.id)).toEqual(["A6.34", ...hand.ids.filter((id) => id !== "A6.34")]);
    expect(units.every((u) => u.line && u.state === "waiting")).toBe(true);
    // The scene bought for it before the rule is no unit of the order any more.
    expect(voiceUnits([]).some((u) => u.id === "hand")).toBe(false);
    for (const u of units) expect(u.amount).toBe((lines.find((l) => l.id === u.id) as { v4: string }).v4.length);
    const price = 0.44;
    const sum = units.reduce((t, u) => t + callCost(u.amount, price), 0);
    expect(sum).toBeLessThanOrEqual(Math.floor(callCost(hand.characters, price) * LINES_SUM_OVER_SCENE));
    expect(sum).toBeLessThanOrEqual(470);
  });
  it("the proof comes first: the shortest row of the piece alone, and no other row of it until the proof is written down (Decision B23)", () => {
    const hand = pieces.find((p) => p.key === "hand") as Piece;
    expect(proofLine(hand, lines)).toBe("A6.34");
    expect(proofLine({ ids: ["x", "y", "z"] }, [{ id: "x", v4: "abc" }, { id: "y", v4: "ab" }, { id: "z", v4: "ab" }])).toBe("y");
    const units = voiceUnits([], {}).filter((u) => u.of === "hand");
    expect(units[0]).toMatchObject({ id: "A6.34", state: "waiting" });
    expect(units.slice(1).every((u) => u.state === "held")).toBe(true);
    const plan = makePlan({ config, sounds, pieces, lines, ledger: [], moments, lineProof: {} });
    expect(guard(plan, { kind: "voice", id: "A1.02", take: 1 }, before10).ok).toBe(false);
    // The proof line bought and passed is not enough by itself: the proof is the checks on the file that ships, written down.
    const l = add([], "A6.34", "voice", 18, 8, `take 1 of 1; ${LINE_NOTE}, of the piece hand (A6.34); format pcm_48000`, "kept A6.34.take1.wav; checks passed");
    expect(voiceUnits(l, {}).filter((u) => u.of === "hand" && u.id !== "A6.34").every((u) => u.state === "held")).toBe(true);
    expect(voiceUnits(l).filter((u) => u.of === "hand" && u.id !== "A6.34").every((u) => u.state === "waiting")).toBe(true);
    // The scene bought before the rule is in the row's spend and is never due again.
    const old = add([], "hand", "voice", 997, 439, "take 1 of 1; one scene of 23 rows", "kept hand.take1.wav; check not passed: each cut is placed in silence");
    const scene = voiceUnits(old, {}).find((u) => u.id === "hand") as Unit;
    expect(scene.state).toBe("replaced");
    expect(guard(makePlan({ config, sounds, pieces, lines, ledger: old, moments, lineProof: {} }), { kind: "voice", id: "hand", take: 1 }, before10).ok).toBe(false);
  });
  it("a first line that costs more than one credit a character stops the piece: no second line is bought", () => {
    let l: Ledger = add([], "fan.tick", "sound", 4, 44, "take 1 of 1; format pcm_48000", "kept fan.tick.take1.wav; checks passed");
    l = add(l, "A6.34", "voice", 18, 19, `take 1 of 1; ${LINE_NOTE}, of the piece hand (A6.34); format pcm_48000`, "kept A6.34.take1.wav; checks passed");
    expect(19 / 18).toBeGreaterThan(LINE_PRICE_STOP);
    const units = voiceUnits(l).filter((u) => u.of === "hand");
    expect(units.find((u) => u.id === "A6.34")!.state).toBe("bought");
    for (const u of units.filter((x) => x.id !== "A6.34")) expect(u.state).toBe("held");
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l, moments });
    expect(guard(plan, { kind: "voice", id: "A1.02", take: 1 }, before10).ok).toBe(false);
    // At the scene's price a character the other lines wait their turn.
    let ok: Ledger = add([], "fan.tick", "sound", 4, 44, "take 1 of 1; format pcm_48000", "kept fan.tick.take1.wav; checks passed");
    ok = add(ok, "A6.34", "voice", 18, 8, `take 1 of 1; ${LINE_NOTE}, of the piece hand (A6.34); format pcm_48000`, "kept A6.34.take1.wav; checks passed");
    expect(voiceUnits(ok).filter((u) => u.of === "hand" && u.id !== "A6.34").every((u) => u.state === "waiting")).toBe(true);
  });
  it("a line that failed a machine check is remade once, alone; a scene that failed one is held for the buyer", () => {
    let l: Ledger = add([], "A6.34", "voice", 18, 8, `take 1 of 1; ${LINE_NOTE}, of the piece hand (A6.34); format pcm_48000`, "kept A6.34.take1.wav; check not passed: no word is clipped");
    expect(voiceUnits(l).find((u) => u.id === "A6.34")!.state).toBe("remake due");
    l = add(l, "A6.34", "voice", 18, 8, `remake of take 1 of 1: failed check, no word is clipped; ${LINE_NOTE}, of the piece hand (A6.34)`, "kept A6.34.take1.remake.wav; check not passed: no word is clipped");
    expect(voiceUnits(l).find((u) => u.id === "A6.34")!.state).toBe("failed");
    const s = add([], "debt", "voice", 244, 108, "take 1 of 1; one scene of 5 rows", "kept debt.take1.wav; check not passed: each cut is placed in silence");
    expect(voiceUnits(s).find((u) => u.id === "debt")!.state).toBe("held");
  });
});
