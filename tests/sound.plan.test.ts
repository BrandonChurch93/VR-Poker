// The order of buying, the projection and the guard (kit/12-SOUND.md, sections 4 and 5; kit/addenda/002; the manager's call M7).
// The config and the counted lists are the repo's own; the ledgers are made here. Nothing is bought.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { rowKey, makePlan, guard, nextCall, unitState, checksSay, callCost, shopMayOpen, SHOP_NOT_BEFORE, HOLDS, B17, holdOf, notKept, keptTake, keptFileId } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { descriptionVerdict, descriptionNote, mayDescribe, ASKS } from "../pipeline/sound/lib/described.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow } from "../pipeline/sound/lib/ledger.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const config = read("config/showcase.json");
const sounds = read("sound/sounds.json").sounds;
const pieces = read(config.talk.reviewSet).pieces;
const lines = read("script/lines.json");
type Ledger = Record<string, string>[];
type Unit = { kind: string; id: string; take: number; cost: number; amount: number; state: string; was?: string; why?: string };
type PlanRow = { words: string; key: string; units: Unit[]; above: boolean; atPrice: number; calls: number; left: number; open: boolean; held: number; heldCost: number; failed: number; bought: number; waiting: number };

/** One closed ledger row. */
const add = (ledger: Ledger, id: string, kind: string, amount: number, charged: number, why: string, close: string): Ledger => {
  const p = planRow(ledger, { time_mt: "Dec 2, 2026, 1:00:00 AM MT", row_id: id, kind, model: kind === "sound" ? "eleven_text_to_sound_v3" : "eleven_v4", seconds_or_characters: String(amount), planned_credits: String(charged || 1), note: why });
  return closeRow(p.rows, p.index, { charged, accountRemaining: 99000, note: close });
};
/** The ledger as it stood before the first bed: the price test with its remake and the two early scenes, one refused first. */
const start = (): Ledger => {
  let l: Ledger = [];
  l = add(l, "fan.tick", "sound", 4, 44, "take 1 of 1; format pcm_48000", "charged by the API's header; kept fan.tick.take1.wav");
  l = add(l, "fan.tick", "sound", 4, 44, "remake of take 1 of 1: separate pieces: 2 pieces found", "charged by the API's header; kept fan.tick.take1.remake.wav");
  l = add(l, "bottle", "voice", 277, 122, "take 1 of 1; one scene of 4 rows", "charged by the API's character-cost header; kept bottle.take1.wav");
  l = add(l, "mustache", "voice", 253, 0, "take 1 of 1; one scene of 5 rows", "failed call: HTTP 400, input_text_empty; charged by the drop between the two account reads");
  l = add(l, "mustache", "voice", 257, 113, "retry of take 1 of 1: The first call was refused before any sound was made", "charged by the API's character-cost header; kept mustache.take1.wav");
  return l;
};
// The order and the guard are tested with no hold; Decision B17 has its own tests at the end.
// They count whole takes, as the kit and the manager's hand count do; rows bought one event a call (Decision B19)
// have their own tests in tests/sound.pieces.test.ts.
const planOf = (ledger: Ledger, cfg = config) => makePlan({ config: cfg, sounds, pieces, lines, ledger, holds: [], oneEventACall: false });
const planHeld = (ledger: Ledger) => makePlan({ config, sounds, pieces, lines, ledger, holds: [B17], oneEventACall: false });
const row = (plan: { rows: PlanRow[] }, key: string) => plan.rows.find((r) => r.key === key) as PlanRow;
/** Buys every unit of the rows named, each passing its checks. */
const buyRows = (ledger: Ledger, keys: string[]): Ledger => {
  let l = ledger;
  for (const key of keys) for (const u of row(planOf(l), key).units) if (u.state !== "bought") l = add(l, u.id, u.kind, u.amount, u.cost, `take ${u.take} of ${u.take}; format pcm_48000`, "charged by the API's header; kept the file; checks passed");
  return l;
};
const before10 = new Date("2026-12-02T16:59:59Z");
const at10 = new Date(SHOP_NOT_BEFORE.utc);

describe("the rows of elevenlabs.order, named by their words", () => {
  it("knows every row of the config's order, and the stop", () => {
    expect(config.elevenlabs.order.map(rowKey)).toEqual(["priceTest", "early", "order1", "order2", "order3", "review", "shop", "stop", "unknown", "unknown"]);
  });
  it("keeps the shop's sounds out of the game's rows and the price test out of the beds", () => {
    const plan = planOf(start());
    const shopIds = new Set(sounds.filter((s: { group: string }) => s.group === "shop").map((s: { id: string }) => s.id));
    for (const key of ["order1", "order2", "order3"]) for (const u of row(plan, key).units) expect(shopIds.has(u.id)).toBe(false);
    expect(row(plan, "order1").units.map((u) => u.id)).not.toContain(config.elevenlabs.priceTest.sound);
    expect(row(plan, "shop").units.every((u) => shopIds.has(u.id))).toBe(true);
    // Every take of every sound row is in one row of the order, once.
    const all = plan.rows.flatMap((r: PlanRow) => r.units.filter((u) => u.kind === "sound"));
    expect(all.length).toBe(sounds.reduce((t: number, s: { takes: number }) => t + s.takes, 0));
  });
});

describe("the projection (kit/12-SOUND.md, section 5) at the measured prices", () => {
  it("rounds each call up", () => {
    expect(callCost(4, 11)).toBe(44);
    expect(callCost(2.5, 11)).toBe(28);
    expect(callCost(277, 0.44)).toBe(122);
  });
  // 7,611 as the manager counted by hand; 7,617 since the lead's B4285 (3), Dec 8, 2026: the row table.fingertap,
  // 0.5 s at 11 a second, rounded up to 6, in order 3 (1,926 before).
  it("counts the sounds as the manager did by hand, and the tap of B4285 (3) with them: 7,617 in all", () => {
    const plan = planOf(start());
    expect(plan.prices.sound).toBe(11);
    expect(row(plan, "priceTest").atPrice + row(plan, "order1").atPrice).toBe(1254);
    expect(row(plan, "order2").atPrice).toBe(2278);
    expect(row(plan, "order3").atPrice).toBe(1932);
    expect(row(plan, "shop").atPrice).toBe(2153);
    expect(row(plan, "review").units.reduce((t, u) => t + u.amount, 0)).toBe(3606 + 3 * 4);
  });
  it("adds what is spent to what is left above the stop, and leaves out what is below", () => {
    const plan = planOf(start());
    expect(plan.spent).toBe(323);
    expect(plan.left).toBe(plan.rows.filter((r: PlanRow) => r.above).reduce((t: number, r: PlanRow) => t + r.left, 0));
    expect(plan.projection).toBe(plan.spent + plan.left);
    expect(plan.projection).toBeLessThanOrEqual(config.elevenlabs.cap);
    for (const r of plan.rows.filter((x: PlanRow) => !x.above)) expect(r.left).toBe(0);
  });
});

describe("the state of a take, read from the ledger alone", () => {
  it("reads the last word on the checks; no word is a pass", () => {
    expect(checksSay("take 1 of 1; kept x.wav")).toBe("passed");
    expect(checksSay("take 1 of 1; kept x.wav; check not passed: the loop's join")).toBe("not passed");
    expect(checksSay("take 1 of 1; check not passed: no word is clipped; cut again with no call: checks passed")).toBe("passed");
  });
  it("does not take a retry's reason for a failed call", () => {
    expect(unitState(start(), "mustache", "voice", 1).state).toBe("bought");
    expect(unitState(start(), "fan.tick", "sound", 1).state).toBe("bought");
  });
  it("allows one retry after a failed call, then marks the take failed", () => {
    let l = add(start(), "bed.neon", "sound", 15, 0, "take 1 of 1", "failed call: HTTP 500, no answer");
    expect(unitState(l, "bed.neon", "sound", 1).state).toBe("retry due");
    l = add(l, "bed.neon", "sound", 15, 0, "retry of take 1 of 1: the first call did not come back", "failed call: HTTP 500, no answer");
    expect(unitState(l, "bed.neon", "sound", 1).state).toBe("failed");
  });
});

describe("the order guard", () => {
  it("buys only in the next open row, and names it by its words", () => {
    const plan = planOf(start());
    expect(plan.nextOpen.key).toBe("order1");
    expect(guard(plan, { kind: "sound", id: "bed.room_tone", take: 1, remake: false }, before10).ok).toBe(true);
    const later = row(plan, "order2").units[0];
    const no = guard(plan, { kind: "sound", id: later.id, take: 1, remake: false }, before10);
    expect(no.ok).toBe(false);
    expect(no.why).toContain("beds: the rest of the sounds of order 1");
    expect(no.why).toContain("Nothing was bought");
    expect(guard(plan, { kind: "voice", id: "hand", take: 1, remake: false }, before10).ok).toBe(false);
    expect(guard(plan, { kind: "sound", id: "fan.tick", take: 1, remake: false }, before10).ok).toBe(false); // bought already
    expect(guard(plan, { kind: "sound", id: "no.such.sound", take: 1, remake: false }, before10).ok).toBe(false);
  });

  it("moves to the next row when a row is bought", () => {
    const l = buyRows(start(), ["order1"]);
    const plan = planOf(l);
    expect(plan.nextOpen.key).toBe("order2");
    expect(nextCall(plan, before10).unit.id).toBe(row(plan, "order2").units[0].id);
    expect(guard(plan, { kind: "sound", id: "bed.room_tone", take: 1, remake: false }, before10).ok).toBe(false);
  });

  it("puts a remake that is due before everything, once, and then moves on", () => {
    let l = add(start(), "bed.room_tone", "sound", 30, 330, "take 1 of 1; format pcm_48000", "charged by the API's header; kept bed.room_tone.take1.wav; check not passed: the loop's join");
    let plan = planOf(l);
    expect(nextCall(plan, before10)).toMatchObject({ remake: true, unit: { id: "bed.room_tone" } });
    expect(guard(plan, { kind: "sound", id: "bed.neon", take: 1, remake: false }, before10).ok).toBe(false);
    expect(guard(plan, { kind: "sound", id: "bed.room_tone", take: 1, remake: false }, before10).ok).toBe(false);
    expect(guard(plan, { kind: "sound", id: "bed.room_tone", take: 1, remake: true }, before10).ok).toBe(true);
    l = add(l, "bed.room_tone", "sound", 30, 330, "remake of take 1 of 1: failed check, the loop's join", "charged by the API's header; kept bed.room_tone.take1.remake.wav; check not passed: the loop's join");
    plan = planOf(l);
    expect(unitState(l, "bed.room_tone", "sound", 1).state).toBe("failed");
    expect(guard(plan, { kind: "sound", id: "bed.room_tone", take: 1, remake: true }, before10).ok).toBe(false);
    expect(nextCall(plan, before10).unit.id).not.toBe("bed.room_tone");
    expect(nextCall(plan, before10).row.key).toBe("order1");
    expect(row(plan, "order1").left).toBe(1210 - 330);
  });

  it("refuses the buy menu's sounds before Dec 2, 2026, 10:00 AM MT, and whenever the projection with them would pass the cap (M7)", () => {
    const l = buyRows(start(), ["order1", "order2", "order3", "review"]);
    const plan = planOf(l);
    expect(plan.nextOpen.key).toBe("shop");
    const first = row(plan, "shop").units[0];
    const ask = { kind: "sound", id: first.id, take: 1, remake: false };
    const early = guard(plan, ask, before10);
    expect(early.ok).toBe(false);
    expect(early.why).toContain("10:00 AM MT");
    expect(nextCall(plan, before10).unit).toBeNull();
    expect(guard(plan, ask, at10).ok).toBe(true);
    expect(nextCall(plan, at10).unit.id).toBe(first.id);
    // The same ledger under a cap the shop's sounds would pass.
    const tight = planOf(l, { ...config, elevenlabs: { ...config.elevenlabs, cap: plan.spent + row(plan, "shop").left - 1 } });
    expect(shopMayOpen(tight, at10).ok).toBe(false);
    const over = guard(tight, ask, at10);
    expect(over.ok).toBe(false);
    expect(over.why).toContain("over the cap");
    expect(nextCall(tight, at10).unit).toBeNull();
  });

  it("never buys anything at or below the stop row", () => {
    const l = buyRows(start(), ["order1", "order2", "order3", "review", "shop"]);
    const plan = planOf(l);
    expect(plan.nextOpen).toBeNull();
    expect(nextCall(plan, at10).unit).toBeNull();
    expect(plan.left).toBe(0);
    // With the shop's row moved below the stop (what the manager does if Brandon says no), no shop sound is bought at any hour.
    const order = [...config.elevenlabs.order];
    const shopAt = order.findIndex((w: string) => rowKey(w) === "shop");
    const [shopRow] = order.splice(shopAt, 1);
    order.splice(order.findIndex((w: string) => rowKey(w) === "stop") + 1, 0, shopRow);
    const moved = planOf(buyRows(start(), ["order1", "order2", "order3", "review"]), { ...config, elevenlabs: { ...config.elevenlabs, order } });
    const first = row(moved, "shop").units[0];
    const no = guard(moved, { kind: "sound", id: first.id, take: 1, remake: false }, at10);
    expect(no.ok).toBe(false);
    expect(no.why).toContain("below the stop row");
    expect(row(moved, "shop").left).toBe(0);
    expect(nextCall(moved, at10).unit).toBeNull();
  });
});

describe("Decision B17: a row that keeps more than one piece is held", () => {
  type Sound = { id: string; kind: string; keep: number; group: string; order: number; takes: number; seconds: number };
  const many = (s: Sound) => s.kind === "perf" && s.keep > 1;
  it("holds every `perf` row that keeps more than one piece, and no other", () => {
    // The hold is off in the build since road (b) is in the code (kit/addenda/007, section 3.5); it is still tested as a hold.
    expect(HOLDS.length).toBe(0);
    for (const s of sounds as Sound[]) expect(holdOf(s, [B17]) !== null).toBe(many(s));
    expect((sounds as Sound[]).some(many)).toBe(true);
    expect((sounds as Sound[]).some((s) => !many(s))).toBe(true);
  });
  it("buys no first take of a held row: the guard refuses it and the next call passes over it", () => {
    let l = buyRows(start(), ["order1"]);
    const plan = planHeld(l);
    const held = row(plan, "order2").units.filter((u) => u.state === "held");
    expect(held.length).toBeGreaterThan(0);
    for (const u of held) {
      expect(many((sounds as Sound[]).find((s) => s.id === u.id) as Sound)).toBe(true);
      const g = guard(plan, { kind: "sound", id: u.id, take: u.take, remake: false }, before10);
      expect(g.ok).toBe(false);
      expect(g.why).toContain("Decision B17");
    }
    // Every call the buyer is given, to the stop, is of a row that keeps one piece or is a voice scene.
    for (let i = 0; i < 400; i++) {
      const n = nextCall(planHeld(l), before10);
      if (!n.unit) break;
      if (n.unit.kind === "sound") expect(many((sounds as Sound[]).find((s) => s.id === n.unit.id) as Sound)).toBe(false);
      l = add(l, n.unit.id, n.unit.kind, n.unit.amount, n.unit.cost, `take ${n.unit.take} of ${n.unit.takes}`, "kept the file; checks passed");
    }
    const end = planHeld(l);
    expect(nextCall(end, before10).unit).toBeNull();
    for (const key of ["order2", "order3"]) {
      expect(row(end, key).waiting).toBe(0);
      expect(row(end, key).held).toBeGreaterThan(0);
    }
    expect(row(end, "review").bought).toBe(6);
  });
  it("buys no remake of a held row: a failed take waits, and nothing else is stopped by it", () => {
    let l = buyRows(start(), ["order1"]);
    const id = row(planHeld(l), "order2").units.find((u) => u.state === "held")!.id;
    const s = (sounds as Sound[]).find((x) => x.id === id) as Sound;
    l = add(l, id, "sound", s.seconds, 55, `take 1 of ${s.takes}; format pcm_48000`, "kept the file; check not passed: length + separate pieces");
    const plan = planHeld(l);
    const u = row(plan, "order2").units.find((x) => x.id === id && x.take === 1) as Unit;
    expect(u.state).toBe("held");
    expect(u.was).toBe("remake due");
    expect(plan.remakeDue.length).toBe(0);
    expect(guard(plan, { kind: "sound", id, take: 1, remake: true }, before10).ok).toBe(false);
    const n = nextCall(plan, before10);
    expect(n.remake).toBe(false);
    expect(n.unit.id).not.toBe(id);
    // With no hold the same ledger asks for the remake first.
    expect(nextCall(planOf(l), before10).remake).toBe(true);
  });
  it("leaves a take that is bought or failed as it is, and keeps what is held in the projection", () => {
    const l = start();
    const held = planHeld(l);
    const free = planOf(l);
    expect(held.projection).toBe(free.projection);
    expect(held.held).toBeGreaterThan(0);
    expect(held.left + held.held).toBe(free.left);
    // The price test (a row of three pieces) is bought: the hold does not unmake it.
    expect(row(held, "priceTest").units[0].state).toBe("bought");
  });
});

describe("the order guard's clock (the manager's mail of Dec 2, 2026, 1:15 AM MT, check b)", () => {
  it("with a clock passed in, no shop row gets through before Dec 2, 2026, 10:00 AM MT, whatever is asked", () => {
    expect(SHOP_NOT_BEFORE.utc).toBe("2026-12-02T17:00:00Z");
    const l = buyRows(start(), ["order1", "order2", "order3", "review"]);
    const plan = planOf(l);
    const shop = row(plan, "shop");
    expect(shop.units.length).toBeGreaterThan(0);
    const clocks = [new Date("2026-12-02T08:00:00Z"), new Date("2026-12-02T16:59:59Z"), new Date(Date.parse(SHOP_NOT_BEFORE.utc) - 1), new Date("2026-11-30T00:00:00Z")];
    for (const now of clocks) {
      expect(shopMayOpen(plan, now).ok).toBe(false);
      expect(nextCall(plan, now).unit).toBeNull();
      for (const u of shop.units) {
        for (const remake of [false, true]) {
          // Every key an ask could carry is tried; none of them is read by the guard.
          const ask = { kind: u.kind, id: u.id, take: u.take, remake, force: true, orderOpen: true, open: true, now: at10, shop: true };
          expect(guard(plan, ask, now).ok).toBe(false);
        }
      }
    }
    expect(guard(plan, { kind: "sound", id: shop.units[0].id, take: 1, remake: false }, new Date(SHOP_NOT_BEFORE.utc)).ok).toBe(true);
  });
  it("no flag and no environment value reaches the guard: the commands pass it the machine's clock and nothing else", () => {
    const src = (f: string) => readFileSync(join(root, "pipeline", "sound", f), "utf8");
    const all = ["sound.mjs", "buyer.mjs", "lib/plan.mjs"].map(src).join("\n");
    // The only environment values read anywhere in the buying code: the proxy's (is the call wrapped) and the credential's handle.
    const env = [...all.matchAll(/process\.env\.([A-Za-z_]+)/g)].map((m) => m[1]).sort();
    expect([...new Set(env)]).toEqual(["HTTPS_PROXY", "SOUND_CREDENTIAL", "https_proxy"]);
    expect(/order-open|orderOpen|--force|--now|--clock|--date/.test(all)).toBe(false);
    // Every call of guard, shopMayOpen and nextCall in the commands passes `new Date()` or a `now` made from it.
    const calls = [...(src("sound.mjs") + src("buyer.mjs")).matchAll(/\b(guard|nextCall|shopMayOpen)\(([^;]*);/g)].map((m) => m[0]);
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(/new Date\(\)|\bnow\b/.test(c)).toBe(true);
    expect(/const now = new Date\(\);/.test(src("sound.mjs"))).toBe(true);
  });
});

describe("the blind description of a sound (kit/addenda/006, the manager's call M12)", () => {
  const ok = { fails: false };
  const bad = { fails: true };
  it("a description that fails once and then passes twice starts no remake; one that fails twice starts one", () => {
    expect(ASKS).toBe(3);
    const once = descriptionVerdict([bad, ok, ok]);
    expect(once.remake).toBe(false);
    expect(once.pass).toBe(true);
    expect(once.listenFirst).toBe(true); // named at Review stop 2 among those to listen to first
    expect(descriptionNote(once, "x")).toBeNull();
    for (const asks of [[bad, bad, ok], [bad, ok, bad], [bad, bad, bad]]) {
      const v = descriptionVerdict(asks);
      expect(v.remake).toBe(true);
      expect(v.pass).toBe(false);
      expect(checksSay(`kept a.wav; checks passed; ${descriptionNote(v, "Dec 2, 2026, 1:30 AM MT")}`)).toBe("not passed");
    }
  });
  it("a first description that passes is asked once; a first that fails is asked twice more of the same file before any verdict", () => {
    expect(descriptionVerdict([ok])).toMatchObject({ pass: true, askAgain: 0, remake: false });
    expect(descriptionVerdict([bad])).toMatchObject({ pass: null, askAgain: 2, remake: false });
    expect(descriptionVerdict([bad, bad])).toMatchObject({ pass: null, askAgain: 1, remake: false });
    expect(descriptionVerdict([])).toMatchObject({ pass: null, remake: false });
  });
  it("a sound is described only after its measured checks pass", () => {
    expect(mayDescribe("passed")).toBe(true);
    expect(mayDescribe("not passed")).toBe(false);
    expect(mayDescribe("not run")).toBe(false);
  });
});

describe("credits that went to takes not kept (kit/addenda/007, section 3.5)", () => {
  it("a take is kept if a file cut from it ships; a take a remake replaced and a failed take are not", () => {
    let l: Ledger = [];
    l = add(l, "bed.neon", "sound", 15, 165, "take 1 of 1", "charged by the API's header; kept bed.neon.take1.wav; check not passed: not silent");
    l = add(l, "bed.neon", "sound", 15, 165, "remake of take 1 of 1: too quiet", "charged by the API's header; kept bed.neon.take1.remake.wav; checks passed");
    l = add(l, "cards.deal", "sound", 6, 66, "take 1 of 1", "charged by the API's header; kept cards.deal.take1.wav; check not passed: separate pieces");
    l = add(l, "money.drop", "sound", 5, 55, "take 1 of 1", "charged by the API's header; kept money.drop.take1.wav; checks passed");
    l = add(l, "hand", "voice", 100, 44, "scene, take 1", "charged by the API's header; kept hand.take1.wav");
    l = add(l, "hand", "voice", 100, 44, "scene, take 2", "charged by the API's header; kept hand.take2.wav");
    l = add(l, "debt", "voice", 100, 40, "scene, take 1", "failed call: HTTP 500; the account dropped 40");
    const shipped = { soundFiles: new Set(["bed.neon.take1.remake.wav", "money.drop.take1.wav"]), voicePieces: new Set(["hand"]) };
    const nk = notKept(l, shipped);
    expect(nk.credits).toBe(165 + 66 + 44 + 40);
    expect(nk.rows.map((r: { file: string | null }) => r.file)).toEqual(["bed.neon.take1.wav", "cards.deal.take1.wav", "hand.take1.wav", null]);
  });
});

describe("a take checked again after its remake was bought (Decision B30)", () => {
  const line = (l: Ledger, id: string, first: string, remake: string): Ledger => {
    l = add(l, id, "voice", 52, 23, `take 1 of 1; one line alone, of the piece hand (${id})`, `charged by the API's character-cost header; kept ${id}.take1.wav; ${first}`);
    return add(l, id, "voice", 52, 23, `remake of take 1 of 1: failed check, the timing data covers the words that are said; one line alone, of the piece hand (${id})`, `charged by the API's character-cost header; kept ${id}.take1.remake.wav; ${remake}`);
  };
  const failed = "check not passed: the timing data covers the words that are said";
  const again = `${failed}; checked again with no call (Dec 2, 2026, 3:20:00 AM MT: Decision B30): checks passed`;
  it("a row whose take and remake both failed is failed; checked again and passing, it is bought", () => {
    expect(unitState(line([], "A5.16", failed, failed), "A5.16", "voice", 1).state).toBe("failed");
    expect(unitState(line([], "A5.16", again, again), "A5.16", "voice", 1).state).toBe("bought");
    // The first take passes when it is checked again and the remake does not: the row is bought by its first take.
    expect(unitState(line([], "A5.16", again, failed), "A5.16", "voice", 1).state).toBe("bought");
  });
  it("the cuts are made from the first take where it passes, from the remake where only the remake does", () => {
    const stems = ["A5.16.take1", "A5.16.take1.remake"];
    expect(keptTake(stems, line([], "A5.16", again, again))).toBe("A5.16.take1");
    expect(keptTake(stems, line([], "A5.16", again, failed))).toBe("A5.16.take1");
    expect(keptTake(stems, line([], "A5.16", failed, again))).toBe("A5.16.take1.remake");
    expect(keptTake(stems, line([], "A5.16", failed, failed))).toBe("A5.16.take1.remake"); // as before: the last take
    expect(keptTake(["bottle.take1"], start())).toBe("bottle.take1");
    expect(keptTake([], start())).toBe(null);
  });
  it("where both pass, the remake is the take not kept, and the first take is kept", () => {
    const l = line([], "A5.16", again, again);
    const shipped = { soundFiles: new Set<string>(), voicePieces: new Set(["A5.16"]), voiceTakes: new Map([["A5.16", "A5.16.take1.wav"]]) };
    const nk = notKept(l, shipped);
    expect(nk.credits).toBe(23);
    expect(nk.rows.map((r: { file: string | null }) => r.file)).toEqual(["A5.16.take1.remake.wav"]);
    expect(nk.rows[0].why).toContain("the first take");
    // Where the cut that ships is made from the remake, the first take is the one not kept (as before).
    const nk2 = notKept(line([], "A5.16", failed, again), { ...shipped, voiceTakes: new Map([["A5.16", "A5.16.take1.remake.wav"]]) });
    expect(nk2.rows.map((r: { file: string | null }) => r.file)).toEqual(["A5.16.take1.wav"]);
  });
});

describe("the row a kept source file belongs to, from its name (`npm run sound -- check`)", () => {
  it("knows a take, a remake, a piece bought one event a call and a scene's timing file", () => {
    expect(keptFileId("bed.neon.take1.wav")).toBe("bed.neon");
    expect(keptFileId("beer.cap.take2.remake.wav")).toBe("beer.cap");
    expect(keptFileId("table.knock.piece4.wav")).toBe("table.knock");
    expect(keptFileId("cards.deal.piece5.remake.wav")).toBe("cards.deal");
    expect(keptFileId("A5.16.take1.remake.json")).toBe("A5.16");
    expect(keptFileId("mustache.take1.wav")).toBe("mustache");
  });
});
