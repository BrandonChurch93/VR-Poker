// Rows of several pieces bought one event a call (kit/addenda/007, sections 3.4 to 3.6 and 5; the lead's Decision
// B19; the manager's calls M14 and M15), the shape hold (M16) and a row's own hole number (Decision B22).
// The config and the counted lists are the repo's own; the ledgers are made here. Nothing is bought.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { makePlan, guard, nextCall, callCost, M16 } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { THIRD_BUY_ROWS, THIRD_BUY_CAP, eventKind, eventsOf, pieceWords, callSecondsAt, levelGains, loudDb, LEVEL_WITHIN_DB, NAMED_APART } from "../pipeline/sound/lib/pieces.mjs";
// @ts-expect-error a plain module with no types
import { readOneSilence, checksFor, holeNumber, mayGetOwnNumber, waitsOnNoCostRoads, failedChecks, NO_CUT_PASSES } from "../pipeline/sound/lib/shape.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow } from "../pipeline/sound/lib/ledger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const config = read("config/showcase.json");
type Sound = { id: string; kind: string; keep: number; group: string; order: number; takes: number; seconds: number; words: string; sounds_like: string; loop?: boolean };
const sounds = read("sound/sounds.json").sounds as Sound[];
const pieces = read(config.talk.reviewSet).pieces;
const lines = read("script/lines.json");
type Ledger = Record<string, string>[];
type Unit = { kind: string; id: string; take: number; cost: number; amount: number; state: string; was?: string; why?: string; piece?: boolean; road?: string; decision?: string };
const PRICE = 11;
const add = (ledger: Ledger, id: string, kind: string, amount: number, charged: number, why: string, close: string): Ledger => {
  const p = planRow(ledger, { time_mt: "Dec 2, 2026, 1:00:00 AM MT", row_id: id, kind, model: kind === "sound" ? "eleven_text_to_sound_v3" : "eleven_v4", seconds_or_characters: String(amount), planned_credits: String(charged || 1), note: why });
  return closeRow(p.rows, p.index, { charged, accountRemaining: 99000, note: close });
};
/** A ledger that gives the measured price (11 credits a second) and nothing else. */
const priced = (): Ledger => add([], "fan.tick", "sound", 4, 44, "take 1 of 1; format pcm_48000", "kept fan.tick.take1.wav; checks passed");
/** The whole take and its one remake of a row, both failed (the six rows of section 3.4). */
const failedTwice = (l: Ledger, s: Sound): Ledger => {
  const c = callCost(s.seconds, PRICE);
  let out = add(l, s.id, "sound", s.seconds, c, `take 1 of ${s.takes}; format pcm_48000`, "kept the file; check not passed: separate pieces");
  out = add(out, s.id, "sound", s.seconds, c, `remake of take 1 of ${s.takes}: failed check, separate pieces`, "kept the file; check not passed: separate pieces");
  return out;
};
const all = (plan: { rows: { units: Unit[] }[] }) => plan.rows.flatMap((r) => r.units);
const ready = Object.fromEntries(THIRD_BUY_ROWS.map((id: string) => [id, "a second cut at no cost was tried; the cause is in the row's record"]));
const before10 = new Date("2026-12-02T09:00:00Z");
// fan.tick is the price test: it was bought as a whole take and stays one.
const many = sounds.filter((s) => s.kind === "perf" && s.keep > 1 && s.id !== "fan.tick");

describe("a row of several pieces is bought one event a call (Decision B19)", () => {
  it("every `perf` row not yet bought has one call for each piece it keeps, and the calls together cost no more than the row's planned take", () => {
    const plan = makePlan({ config, sounds, pieces, lines, ledger: priced() });
    for (const s of many) {
      const units = all(plan).filter((u) => u.id === s.id);
      expect(units.length, s.id).toBe(s.keep);
      expect(units.every((u) => u.piece), s.id).toBe(true);
      expect(units.reduce((t, u) => t + u.cost, 0), s.id).toBeLessThanOrEqual(callCost(s.seconds, PRICE));
      expect(callSecondsAt(s, PRICE), s.id).toBeGreaterThanOrEqual(0.5);
    }
  });
  it("the same words are sent for every piece of one event, and a row that names two events has words and a piece for each (M15)", () => {
    for (const s of many) {
      const events = eventsOf(s) as { words: string; pieces: number }[];
      expect(events.reduce((t, e) => t + e.pieces, 0), s.id).toBe(s.keep);
      expect(events.every((e) => e.pieces >= 1), s.id).toBe(true);
      const sent = Array.from({ length: s.keep }, (_, i) => (pieceWords(s, i + 1) as { words: string }).words);
      expect(new Set(sent).size, s.id).toBe(events.length);
    }
    for (const id of ["peanut.land", "coins.single", "beer.down"]) expect((eventsOf(sounds.find((s) => s.id === id)) as unknown[]).length, id).toBe(2);
  });
  it("each row's record can say which kind of event it is, and the manager's list reads as several sounds", () => {
    for (const id of ["cards.toss", "cards.pickup", "table.knock", "keys.drop", "dice.roll", "lamp.chain"]) expect(eventKind(sounds.find((s) => s.id === id)).kind, id).toBe("several sounds");
    for (const s of sounds) expect(["one sound", "several sounds", "two events"]).toContain(eventKind(s).kind);
  });
  it("the pieces of a row are brought to within 1 dB of each other, and none above the ceiling", () => {
    const got = levelGains([{ loudDb: -30, peakDb: -20 }, { loudDb: -12, peakDb: -3 }, { loudDb: -21, peakDb: -9 }], -2) as { gains: number[]; targetDb: number };
    const after = [-30, -12, -21].map((v, i) => v + got.gains[i]);
    expect(Math.max(...after) - Math.min(...after)).toBeLessThanOrEqual(LEVEL_WITHIN_DB);
    [-20, -3, -9].forEach((p, i) => expect(p + got.gains[i]).toBeLessThanOrEqual(-2 + 1e-9));
    // The measure holds for a short sound: the RMS of its loudest 0.05 s, the same for a click and for the click with silence after it.
    const rate = 48000;
    const click = new Float32Array(rate * 0.1).map((_, i) => 0.5 * Math.sin((2 * Math.PI * 800 * i) / rate));
    const padded = new Float32Array(rate * 2);
    padded.set(click, 0);
    expect(Math.abs(loudDb(click, rate) - loudDb(padded, rate))).toBeLessThan(0.1);
  });
});

describe("the third buys of the six rows (kit/addenda/007, sections 3.4 and 5)", () => {
  const six = THIRD_BUY_ROWS.map((id: string) => sounds.find((s) => s.id === id) as Sound);
  const twice = () => six.reduce((l: Ledger, s: Sound) => failedTwice(l, s), priced());
  it("a third buy waits until a second cut at no cost was tried and the cause is in the row's record", () => {
    const plan = makePlan({ config, sounds, pieces, lines, ledger: twice(), thirdReady: {} });
    for (const s of six) expect(all(plan).filter((u) => u.id === s.id && u.piece).every((u) => u.state === "held"), s.id).toBe(true);
    expect(guard(plan, { kind: "sound", id: six[0].id, take: 1, piece: true }, before10).ok).toBe(false);
  });
  it("a fourth buy of a row of 3.4 is refused", () => {
    const s = six[0];
    let l = twice();
    // The third buy: every piece bought, and every piece failed with its one remake.
    const c = callCost(callSecondsAt(s, PRICE), PRICE);
    let spent = 0;
    for (let n = 1; n <= s.keep && spent + c <= callCost(s.seconds, PRICE); n++) {
      l = add(l, s.id, "sound", 1, c, `piece ${n} of ${s.keep}; format pcm_48000`, "kept the file; checks passed");
      spent += c;
    }
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l, thirdReady: ready });
    // No whole take of it is bought again, in any form.
    for (const ask of [{ take: 1 }, { take: 1, remake: true }, { take: 2 }]) expect(guard(plan, { kind: "sound", id: s.id, ...ask }, before10).ok, JSON.stringify(ask)).toBe(false);
    // And no piece past the row's planned price: what the third buy has cost plus one more call would pass it.
    const due = all(plan).filter((u) => u.id === s.id && u.piece && u.state !== "bought");
    for (const u of due) {
      expect(u.state, `piece ${u.take}`).toBe("failed");
      expect(guard(plan, { kind: "sound", id: s.id, take: u.take, piece: true }, before10).ok).toBe(false);
    }
    expect(all(plan).filter((u) => u.id === s.id && u.piece && u.state === "bought").length * c).toBeLessThanOrEqual(callCost(s.seconds, PRICE));
  });
  it("the third buys stop at 500 credits", () => {
    let l = twice();
    // 490 credits of third buys are in the ledger, on five of the six rows.
    const amounts = [98, 98, 98, 98, 98];
    amounts.forEach((a, i) => {
      l = add(l, six[i].id, "sound", 1, a, `piece 1 of ${six[i].keep}; format pcm_48000`, "kept the file; checks passed");
    });
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l, thirdReady: ready });
    const last = all(plan).filter((u) => u.id === six[5].id && u.piece);
    expect(last[0].cost).toBeGreaterThan(THIRD_BUY_CAP - 490);
    for (const u of last) {
      expect(u.state).toBe("failed");
      expect(u.why).toContain("500");
      expect(guard(plan, { kind: "sound", id: six[5].id, take: u.take, piece: true }, before10).ok).toBe(false);
    }
    const n = nextCall(plan, before10);
    if (n.unit) expect(THIRD_BUY_ROWS).not.toContain(n.unit.id);
  });
});

describe("a take that failed only a shape check buys no remake until it was tried again at no cost (M16, B20, B22)", () => {
  const one = sounds.find((s) => s.id === "dice.floor") as Sound;
  const firstFailed = (close: string) => add(priced(), one.id, "sound", one.seconds, 28, `take 1 of ${one.takes}; format pcm_48000`, `kept dice.floor.take1.wav; ${close}`);
  const unit = (l: Ledger) => all(makePlan({ config, sounds, pieces, lines, ledger: l })).find((u) => u.id === one.id && u.take === 1) as Unit;
  it("reads the failed checks from a ledger note and knows a shape check from another", () => {
    expect(failedChecks("kept x.wav; check not passed: length + one sound, no hole")).toEqual(["length", "one sound, no hole"]);
    expect(waitsOnNoCostRoads("check not passed: one sound, no hole")).toBe(true);
    expect(waitsOnNoCostRoads("check not passed: the loop's two ends")).toBe(true);
    expect(waitsOnNoCostRoads("check not passed: separate pieces")).toBe(true);
    expect(waitsOnNoCostRoads("check not passed: length + one sound, no hole")).toBe(false);
    expect(waitsOnNoCostRoads("check not passed: not silent")).toBe(false);
    expect(waitsOnNoCostRoads(`check not passed: one sound, no hole; ${NO_CUT_PASSES}`)).toBe(false);
  });
  it("holds the take, buys no remake of it and moves on; another fault still buys the remake at once", () => {
    const l = firstFailed("check not passed: one sound, no hole");
    const u = unit(l);
    expect(u.state).toBe("held");
    expect(u.was).toBe("remake due");
    expect(u.decision).toBe(M16.decision);
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l });
    expect(plan.remakeDue.length).toBe(0);
    expect(guard(plan, { kind: "sound", id: one.id, take: 1, remake: true }, before10).ok).toBe(false);
    const n = nextCall(plan, before10);
    expect(n.unit && n.unit.id === one.id && n.unit.take === 1).toBe(false);
    expect(unit(firstFailed("check not passed: length")).state).toBe("remake due");
  });
  it("a `loop` take that fails only its two ends starts no remake before the cut of kit/addenda/008, section 3.3, was tried", () => {
    const loop = sounds.find((s) => s.kind === "loop" || (s as unknown as { loop?: boolean }).loop === true) as Sound;
    const l = add(priced(), loop.id, "sound", loop.seconds, callCost(loop.seconds, PRICE), `take 1 of ${loop.takes}; format pcm_48000`, "kept the file; check not passed: the loop's two ends");
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l });
    const u = all(plan).find((x) => x.id === loop.id && x.take === 1) as Unit;
    expect(u.state).toBe("held");
    expect(u.decision).toBe(M16.decision);
    expect(plan.remakeDue.length).toBe(0);
    expect(guard(plan, { kind: "sound", id: loop.id, take: 1, remake: true }, before10).ok).toBe(false);
    // The join is not a check of shape alone: with it the remake is due at once.
    const l2 = add(priced(), loop.id, "sound", loop.seconds, callCost(loop.seconds, PRICE), `take 1 of ${loop.takes}; format pcm_48000`, "kept the file; check not passed: length + the loop's two ends");
    expect((all(makePlan({ config, sounds, pieces, lines, ledger: l2 })).find((x) => x.id === loop.id && x.take === 1) as Unit).state).toBe("remake due");
  });
  it("the hold ends when a cut at no cost passes (bought) or when no cut of the take passes (the one remake is due)", () => {
    expect(unit(firstFailed("check not passed: one sound, no hole; checked again with no call (B22): checks passed")).state).toBe("bought");
    expect(unit(firstFailed(`check not passed: one sound, no hole; ${NO_CUT_PASSES}: both roads of B22 were tried`)).state).toBe("remake due");
  });
  it("a voice scene that failed a check is never remade unattended", () => {
    let l = priced();
    l = add(l, "bottle", "voice", 277, 122, "take 1 of 1; one scene of 4 rows", "kept bottle.take1.wav; check not passed: each cut is placed in silence");
    const plan = makePlan({ config, sounds, pieces, lines, ledger: l });
    const u = all(plan).find((x) => x.kind === "voice" && x.id === "bottle") as Unit;
    expect(u.state).toBe("held");
    expect(guard(plan, { kind: "voice", id: "bottle", take: 1, remake: true }, before10).ok).toBe(false);
    expect(plan.remakeDue.length).toBe(0);
  });
});

describe("a row's own oneSilenceMaxSeconds (Decision B22, road i)", () => {
  const data = readOneSilence() as { maxSeconds: number; rows: Record<string, { seconds: number; files: Record<string, { hole: number; heard: string[] }>; reason: string }> };
  const checks = config.elevenlabs.checks;
  it("no row's number is above 1.5 s, each is its measured hole rounded up to the next 0.05 s, and the config's number is not changed", () => {
    expect(data.maxSeconds).toBe(1.5);
    expect(checks.oneSilenceMaxSeconds).toBe(0.75);
    for (const [id, r] of Object.entries(data.rows)) {
      expect(r.seconds, id).toBeLessThanOrEqual(1.5);
      expect(r.seconds, id).toBeGreaterThan(checks.oneSilenceMaxSeconds);
      expect(r.seconds, id).toBeCloseTo(Math.max(...Object.values(r.files).map((f) => holeNumber(f.hole))), 6);
      expect(r.reason.length, id).toBeGreaterThan(20);
      expect(eventKind(sounds.find((s) => s.id === id)).kind, id).toBe("several sounds");
      for (const f of Object.values(r.files)) expect(f.heard.length, id).toBeGreaterThan(0);
    }
  });
  it("M44: crackers.string and tape.load name an event of more than one sound, so each may get its own number; no row's words change", () => {
    for (const id of ["crackers.string", "tape.load"]) {
      const row = sounds.find((s) => s.id === id)!;
      expect(row.kind, id).toBe("one");
      expect(eventKind(row).kind, id).toBe("several sounds");
      expect(eventKind(row).why, id).toContain("M44");
    }
    // A last sound the words name, 1.2 s after the main sound, with the row's own number: the check passes whole and nothing is trimmed.
    const given = { maxSeconds: 1.5, rows: { "crackers.string": { seconds: 1.2, files: { "crackers.string.take1.wav": { hole: 1.2, heard: ["x"] } }, reason: "M44" } } };
    expect(checksFor({ id: "crackers.string" }, checks, "crackers.string.take1.wav", given).oneSilenceMaxSeconds).toBe(1.2);
    expect(checksFor({ id: "crackers.string" }, checks, "crackers.string.take2.wav", given).oneSilenceMaxSeconds).toBe(0.75);
  });
  it("M47: six more `one` rows of the shop name sounds that come apart in time; the rows M47 leaves out are read as before; no call and no cost changes", () => {
    const six = ["coins.scatter", "camera.shot", "flare.strike", "tonic.splash", "tonic.grow", "rocket.launch"];
    for (const id of six) {
      const row = sounds.find((s) => s.id === id)!;
      expect(row.kind, id).toBe("one");
      expect(row.group, id).toBe("shop");
      expect(eventKind(row).kind, id).toBe("several sounds");
      expect(eventKind(row).why, id).toContain("M47");
      expect(NAMED_APART[id], id).toBe("M47");
    }
    // The list of rows whose words name a late sound is the two of M44 and the six of M47, and no other.
    expect(Object.keys(NAMED_APART).sort()).toEqual(["crackers.string", "tape.load", ...six].sort());
    for (const id of Object.keys(NAMED_APART)) expect(eventKind(sounds.find((s) => s.id === id)).kind, id).toBe("several sounds");
    // "Not in it" (M47): a late single coin or a late pop is not named by their words; two sounds that touch; a loop.
    for (const id of ["coins.break", "rocket.skitter", "ext.start", "clip.on", "clip.off"]) {
      expect(NAMED_APART[id], id).toBeUndefined();
      expect(eventKind(sounds.find((s) => s.id === id)).kind, id).toBe("one sound");
    }
    expect(sounds.find((s) => s.id === "clip.cut")!.loop).toBe(true);
    expect(NAMED_APART["clip.cut"]).toBeUndefined();
    // Rows bought before these calls are not opened again by them.
    for (const id of ["dice.floor", "beer.cap"]) expect(NAMED_APART[id], id).toBeUndefined();
    // No call and no cost: a `one` row is bought as whole takes of its own seconds, whatever its kind of event.
    // Read on the plan itself, with a ledger made here (one closed row gives the plan a measured price).
    const plan = makePlan({ config, sounds, pieces, lines, ledger: add([], "fan.tick", "sound", 4, 44, "take 1 of 1; format pcm_48000", "charged by the API's header; kept fan.tick.take1.wav; checks passed") });
    const shop = plan.rows.find((r: { key: string }) => r.key === "shop") as { calls: number; units: Unit[] };
    expect(shop.calls).toBe(87);
    for (const id of Object.keys(NAMED_APART)) {
      const row = sounds.find((s) => s.id === id)!;
      const units = shop.units.filter((u) => u.id === id);
      expect(units, id).toHaveLength(row.takes);
      for (const u of units) {
        expect(u.piece, id).toBeUndefined();
        expect(u.amount, id).toBe(row.seconds);
        expect(u.cost, id).toBe(callCost(row.seconds, plan.prices.sound));
      }
    }
    // Where the three rows of B141 stand in the shop's 87 calls, counted with no remake between.
    const at = (id: string) => shop.units.map((u, i) => (u.id === id ? i + 1 : 0)).filter(Boolean);
    expect(at("tape.load")).toEqual([48]);
    expect(at("crackers.string")).toEqual([61, 62]);
  });
  it("rounds a hole up and gives a number only for one hole of at most 1.5 s", () => {
    expect(holeNumber(1.16)).toBe(1.2);
    expect(holeNumber(1.3)).toBe(1.3);
    expect(holeNumber(0.86)).toBe(0.9);
    expect(mayGetOwnNumber([0.02, 1.16, 0.06], checks, 1.5)).toBe(true);
    expect(mayGetOwnNumber([0.8, 0.9], checks, 1.5)).toBe(false);
    expect(mayGetOwnNumber([1.51], checks, 1.5)).toBe(false);
    expect(mayGetOwnNumber([0.5], checks, 1.5)).toBe(false);
  });
  it("the row's number holds for the files it was given for and for no other file or row", () => {
    const given = { maxSeconds: 1.5, rows: { "test.row": { seconds: 1.3, files: { "test.row.take1.wav": { hole: 1.3, heard: ["x"] } } } } };
    expect(checksFor({ id: "test.row" }, checks, "test.row.take1.wav", given).oneSilenceMaxSeconds).toBe(1.3);
    expect(checksFor({ id: "test.row" }, checks, "test.row.take2.wav", given).oneSilenceMaxSeconds).toBe(0.75);
    expect(checksFor({ id: "other" }, checks, "test.row.take1.wav", given).oneSilenceMaxSeconds).toBe(0.75);
    expect(checksFor({ id: "beer.cap" }, checks, "beer.cap.take2.wav").oneSilenceMaxSeconds).toBe(0.75);
    expect(checks.oneSilenceMaxSeconds).toBe(0.75);
    expect(() => checksFor({ id: "x" }, checks, "x.wav", { maxSeconds: 1.5, rows: { x: { seconds: 1.6, files: { "x.wav": {} } } } })).toThrow();
  });
});
