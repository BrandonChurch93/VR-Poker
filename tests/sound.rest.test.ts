// The lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3). No call is made here. What is held: how
// the rows without a voice become units (a `sequence` moment one scene, a row answered with its replies one scene,
// every other row alone); the order (the most plays in a night for each credit first, an exchange at the place of
// its most played line); that no row is in two units; that a shop row not on the lead's list holds its unit; the
// walk to a ceiling; the share of a night with a voice; and the job's guard (the ceiling, the order, one take of
// every unit before any second).
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { unitState, keptTake, keptFileId } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { REST9, REST_TAKES, heldWithOtherWord, isRest9Row, rest9Charged, rest9ChargedB2638, restUnits, restWalk, shareVoiced, rest9Guard, playsOf, B626, shipOrStay, secondWhy, SECOND_WHY9, OWN_GATE, ownGateDue, b3885Guard, oneChangeOf, B3885_TAKES, b4173Guard, b4173String } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { restNow, tagsBilled } from "../pipeline/sound/restplan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
type L = Record<string, string>;
type Unit = { key: string; how: string; ids: string[]; keep: string[]; characters: number; credits: number; plays: number; place: number; perCredit: number; held: string[]; mostPlayed: string };
const line = (id: string, speaker: string, v4: string, part = id[0]) => ({ id, part, block: id.split(".")[0], speaker, kind: "line", text: v4, spoken: v4, v4 });
const play = (id: string, n: number, kind = "line") => ({ id, kind, playsANight: { first: n, later: n, doing: n } });
const moment = (id: string, playAs: string, ids: string[], reply_to: string | null = null) => ({ id, play: playAs, reply_to, entries: ids.map((x) => ({ id: x })) });

// A small script: two calls of the game, one exchange of three rows, one row answered by two replies, a shop row.
const lines = [
  line("A1.01", "Sal", "[brisk] Ante up."), // 16 characters
  line("A1.02", "Sal", "[brisk] Ante up, gentlemen."), // 27
  line("D1.01", "Sal", "[dry] You again."), // 16
  line("D1.02", "Donnie", "[loud] Me again!"), // 16
  line("D1.03", "Vince", "[flat] Him again."), // 17
  line("A4.07", "Sal", "[plain] Who dealt?"), // 18
  line("A4.09", "Vince", "[flat] You did."), // 15
  line("A4.10", "Donnie", "[loud] He did!"), // 14
  line("G1.01", "Sal", "[warm] Nice watch."), // 18
  line("G1.02", "Sal", "[warm] Nice hat."), // 16
];
const moments = [
  moment("A1.m01", "pick", ["A1.01", "A1.02"]),
  moment("D1.m01", "sequence", ["D1.01", "D1.02", "D1.03"]),
  moment("A4.m02", "pick", ["A4.07"]),
  moment("A4.m03", "pick", ["A4.09", "A4.10"], "A4.07"),
  moment("G1.m01", "pick", ["G1.01", "G1.02"]),
];
const plays = [play("A1.01", 8), play("A1.02", 1), play("D1.01", 2), play("D1.02", 2), play("D1.03", 2), play("A4.07", 3), play("A4.09", 1.5), play("A4.10", 1.5), play("G1.01", 0.5), play("G1.02", 0)];
const make = (over: Partial<{ voiced: Set<string>; shop: Set<string>; maxCharacters: number; namedInScene: string[] }> = {}) =>
  restUnits({ lines, moments, plays, voiced: new Set<string>(), shop: new Set(["G1.01", "G1.02"]), price: 0.5, maxCharacters: 2000, ...over }) as Unit[];
const bought = (rows: L[], key: string, planned: number, charged: number, tail = "kept x.wav; checks passed", why = `${REST9.reason}: take 1 of 1`): L[] => {
  const p = planRow(rows, { time_mt: "Dec 5, 2026, 1:00:00 AM MT", row_id: key, kind: "voice", model: "eleven_v4", seconds_or_characters: "20", planned_credits: String(planned), note: `${why}; one line alone` });
  return closeRow(p.rows, p.index, { charged, accountRemaining: 1, note: tail });
};

describe("the rows without a voice as units", () => {
  it("a sequence is one scene; a row answered and its replies are one scene; every other row is alone", () => {
    const u = make();
    const by = Object.fromEntries(u.map((x) => [x.key, x]));
    expect(by["rest.D1.m01"].how).toBe("scene");
    expect(by["rest.D1.m01"].ids).toEqual(["D1.01", "D1.02", "D1.03"]);
    expect(by["rest.A4.m03"].ids).toEqual(["A4.07", "A4.09", "A4.10"]);
    expect(by["A1.01"].how).toBe("line");
    expect(by["A1.01"].ids).toEqual(["A1.01"]);
    // The row answered is in its replies' scene and in no unit of its own.
    expect(by["A4.07"]).toBeUndefined();
  });

  it("no row is in two units, and every row without a voice is in one", () => {
    const kept = make().flatMap((x) => x.keep);
    expect(new Set(kept).size).toBe(kept.length);
    expect([...kept].sort()).toEqual(lines.map((l) => l.id).sort());
  });

  it("a unit's characters are the texts as sent, and its credits those times the price, rounded up", () => {
    const by = Object.fromEntries(make().map((x) => [x.key, x]));
    expect(by["A1.01"].characters).toBe(16);
    expect(by["A1.01"].credits).toBe(8);
    expect(by["rest.D1.m01"].characters).toBe(16 + 16 + 17);
    expect(by["rest.D1.m01"].credits).toBe(Math.ceil(49 * 0.5));
  });

  it("a row with a voice is left out of what is kept; a scene whose rows all have one is no unit", () => {
    const some = Object.fromEntries(make({ voiced: new Set(["D1.02", "A1.01"]) }).map((x) => [x.key, x]));
    expect(some["A1.01"]).toBeUndefined();
    // The scene still sends the voiced row, so the men answer each other, and keeps only the two without a voice.
    expect(some["rest.D1.m01"].ids).toEqual(["D1.01", "D1.02", "D1.03"]);
    expect(some["rest.D1.m01"].keep).toEqual(["D1.01", "D1.03"]);
    const none = make({ voiced: new Set(["D1.01", "D1.02", "D1.03"]) });
    expect(none.find((x) => x.key === "rest.D1.m01")).toBeUndefined();
  });

  it("the order: the most plays in a night for each credit first; an exchange stands at the place of its most played line", () => {
    const u = make();
    // A1.01: 8 plays over 8 credits = 1. The reply scene: its most played row is A4.07, 3 plays over 9 credits.
    // The sequence: 2 plays over 8 credits (D1.01 alone). A1.02: 1 over 14. G1.01: 0.5 over 9. G1.02: 0.
    expect(u.map((x) => x.key)).toEqual(["A1.01", "rest.A4.m03", "rest.D1.m01", "A1.02", "G1.01", "G1.02"]);
    expect(u[1].mostPlayed).toBe("A4.07");
    expect(u[1].place).toBeCloseTo(3 / 9, 9);
    expect(u[2].place).toBeCloseTo(2 / 8, 9);
    expect(u[2].plays).toBeCloseTo(6, 9);
    // The lead's mail B766 (2): the order is the unit's own plays for each credit of its whole call.
    for (let i = 1; i < u.length; i++) expect(u[i].perCredit).toBeLessThanOrEqual(u[i - 1].perCredit + 1e-12);
    expect(u[2].perCredit).toBeCloseTo(6 / u[2].credits, 9);
  });

  it("plays in a night are the mean of the table's three kinds of night", () => {
    expect(playsOf({ playsANight: { first: 1, later: 2, doing: 6 } })).toBeCloseTo(3, 9);
    expect(playsOf(undefined)).toBe(0);
  });

  it("a shop row that is not on the lead's list holds its unit; a scene over a request's characters is held", () => {
    const u = make({ shop: new Set(["G1.01"]) });
    expect(u.find((x) => x.key === "G1.01")!.held).toEqual([]);
    expect(u.find((x) => x.key === "G1.02")!.held[0]).toContain("not on the lead's list");
    const small = make({ maxCharacters: 40 });
    expect(small.find((x) => x.key === "rest.D1.m01")!.held[0]).toContain("over elevenlabs.dialogueMaxCharacters");
  });
});

describe("the walk to a ceiling, and the share of a night", () => {
  it("buys down the order while a unit fits; one that does not fit is passed over; a held or unspoken unit is never bought", () => {
    const u = make({ shop: new Set(["G1.02"]) }); // G1.01 is held; G1.02 has no plays
    const w = restWalk(u, 40);
    // 8, then the reply scene (24), then the sequence (25) does not fit in 40; A1.02 (14) does not fit either: 8 + 24 = 32.
    expect(w.buy.map((x: Unit) => x.key)).toEqual(["A1.01", "rest.A4.m03"]);
    expect(w.credits).toBe(32);
    expect(w.over.map((x: Unit) => x.key)).toEqual(["rest.D1.m01", "A1.02"]);
    expect(w.held.map((x: Unit) => x.key)).toEqual(["G1.01"]);
    expect(w.unplayed.map((x: Unit) => x.key)).toEqual(["G1.02"]);
    // With 46: the sequence does not fit after 32, the cheaper line further down does.
    expect(restWalk(u, 46).buy.map((x: Unit) => x.key)).toEqual(["A1.01", "rest.A4.m03", "A1.02"]);
    // What is charged already counts.
    expect(restWalk(u, 40, 30).buy.map((x: Unit) => x.key)).toEqual(["A1.01"]);
  });

  it("the share is the plays of rows with a voice over all plays, for one kind of night; a cue is not counted", () => {
    const table = [...plays, play("D1.c1", 5, "cue")];
    const s = shareVoiced(table, new Set(["A1.01", "D1.c1"]), "first");
    expect(s.plays).toBeCloseTo(21.5, 9);
    expect(s.withVoice).toBeCloseTo(8, 9);
    expect(s.share).toBeCloseTo(8 / 21.5, 9);
  });
});

describe("the job's guard", () => {
  const u = make();
  const first = u[0];
  it("lets the order's next unit through, and no other", () => {
    expect(rest9Guard([], first, u, first.credits).ok).toBe(true);
    const no = rest9Guard([], u[2], u, u[2].credits);
    expect(no.ok).toBe(false);
    expect(no.why).toContain("the order's next unit is A1.01");
  });

  it("a row of this job is known by its reason, and its charge is counted; other rows are not", () => {
    const rows = bought(bought([], "A1.01", 8, 7), "peanut.note", 73, 72, "kept y.wav", "another job");
    expect(isRest9Row(rows[0])).toBe(true);
    expect(isRest9Row(rows[1])).toBe(false);
    expect(rest9Charged(rows)).toBe(7);
  });

  it("one take of every unit before any second: a unit with its take is refused, and the next one is the order's next", () => {
    const rows = bought([], "A1.01", 8, 7);
    expect(rest9Guard(rows, first, u, first.credits).why).toContain("one take of every line before any second take");
    expect(rest9Guard(rows, u[1], u, u[1].credits).ok).toBe(true);
  });

  it("refuses a call that would take the job over its ceiling, and a held unit", () => {
    const g = rest9Guard(bought([], "A1.01", 8, 7), u[1], u, u[1].credits, { ceiling: 30 });
    expect(g.ok).toBe(false);
    expect(g.why).toContain("7 of its 30 charged");
    const held = make({ shop: new Set<string>() }).find((x) => x.key === "G1.01")!;
    expect(rest9Guard([], held, u, held.credits).why).toContain("is held");
    // The lead's mail B827 (2), Dec 5, 2026, 9:08 AM MT, set 11,800 and 23,000 (it was 7,500). His ruling B2180 (3),
    // Dec 6, 2026, 11:22 PM MT: "move REST9.ledgerMax from 23,000 to 24,850 ... The floor of 150 stands." The job's
    // ceiling is that same line seen from the job: 24,850 less the 11,180 the ledger holds of other jobs.
    expect(REST9.ledgerMax).toBe(24850);
    expect(REST9.ceiling).toBe(13670);
    expect(REST9.ledgerMax).toBe(REST9.b2143.budget - REST9.b2143.floorFree);
  });

  // The lead's ruling B2143 (3) and (4), Dec 6, 2026, 10:39 PM MT: "a first take of each of the 52 spoken lines never
  // bought, by the plan's own calls (scenes as scenes), with the same voice model and settings as the rows that
  // passed, in this order"; "gets no second take now"; "never under a floor of 150 free credits".
  describe("first takes of lines never bought, in the lead's order (B2143 (3), (4))", () => {
    const L = REST9.b2143;
    const lead = { lead: true, leadOrder: ["A1.02", "A1.01"] };
    const a2 = u.find((x) => x.key === "A1.02")!;
    it("the numbers are the lead's: a floor of 150 free credits of 25,000, and his order's first group", () => {
      expect([L.budget, L.floorFree]).toEqual([25000, 150]);
      expect(L.rule).toContain("B2143 (3)");
      expect(L.order[0]).toEqual(["A11.04", "B4.01", "B7.02", "A11.01", "rest.B13.m01", "B4.04", "rest.E8.m04"]);
      // His ruling B2180 (3), Dec 6, 2026, 11:22 PM MT, moved the ledger's line to the floor for every call.
      expect([REST9.ceiling, REST9.ledgerMax]).toEqual([13670, 24850]);
    });
    it("only with the ruling asked for: his order's next unit goes through, though the plan's order names another; no other unit does", () => {
      const yes = rest9Guard([], a2, u, a2.credits, lead);
      expect([a2.key, yes.ok]).toEqual(["A1.02", true]);
      expect(yes.note).toContain(`${REST9.reason}: take 1 of 1`);
      expect(yes.note).toContain("B2143 (3)");
      expect(yes.note).not.toMatch(/checks passed|check not passed|;/);
      expect(rest9Guard([], a2, u, a2.credits).ok).toBe(false); // without the ruling asked for: the plan's order
      const no = rest9Guard([], first, u, first.credits, lead);
      expect(no.ok).toBe(false);
      expect(no.why).toContain("the lead's order's next unit is A1.02");
      const after = bought([], "A1.02", 8, 7);
      expect(rest9Guard(after, first, u, first.credits, lead).ok).toBe(true);
      expect(rest9Guard(after, u[1], u, u[1].credits, lead).why).toContain("is not a unit of the lead's order");
      expect(rest9Guard(bought(after, "A1.01", 8, 7), first, u, first.credits, lead).why).toContain("has its take in the ledger");
    });
    it("the job's old ceiling does not stop it; the floor does: a call that would leave under 150 free credits is refused", () => {
      const spent = bought([], "X9.99", 24000, 24000, "kept y.wav", "another job");
      const fits = rest9Guard(spent, a2, u, 850, lead);
      expect(fits.ok).toBe(true); // 24,850 of 25,000: 150 free
      const under = rest9Guard(spent, a2, u, 851, lead);
      expect(under.ok).toBe(false);
      expect(under.why).toContain("under the floor of 150 free credits");
      expect(rest9Guard(bought([], "A1.01", 14000, 13900), a2, u, a2.credits, lead).ok).toBe(true); // over the job's ceiling: the floor alone holds a call of his order
    });
    it("a first take of his order gets no second take now, though it missed a check; a held unit stays held", () => {
      const missed = bought([], "A1.02", 8, 7, "kept x.wav; check not passed: words heard");
      const g = rest9Guard(missed, a2, u, a2.credits, { ...lead, second: "the words heard" });
      expect(g.ok).toBe(false);
      expect(g.why).toContain("no second take now");
      const third = rest9Guard(missed, a2, u, a2.credits, { ...lead, third: "other words" });
      expect(third.ok).toBe(false);
      const held = make({ shop: new Set<string>() }).find((x) => x.key === "G1.01")!;
      expect(rest9Guard([], held, u, held.credits, { lead: true, leadOrder: ["G1.01"] }).why).toContain("is held");
    });
    it("every unit of his order is a unit of the plan as it stands, not held and spoken in a night, or has its one take in the ledger, made on his ruling", () => {
      const units = restNow().units as Unit[];
      const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
      for (const key of L.order.flat()) {
        const unit = units.find((x) => x.key === key);
        const takes = ledger.filter((l) => l.includes(`,${key},voice,`) && l.includes(REST9.reason));
        if (takes.length) {
          expect(takes, key).toHaveLength(1); // one take, no second now
          expect(takes[0], key).toContain("B2143 (3)");
          expect(takes[0], key).toContain(`kept ${key}.take1.wav`);
        } else {
          expect(unit, key).toBeDefined();
          expect(unit!.held, key).toEqual([]);
          expect(unit!.plays, key).toBeGreaterThan(0);
        }
      }
    });
  });

  // The lead's ruling B2267, Dec 7, 2026, 12:57 AM MT: "ranks 1 to 25 of your table, 1,002 planned credits"; "Stop
  // before any call that would take the ledger's free credits under 750 (the floor of 150 and the 600 kept), whatever
  // rank that is. A take that fails its row's checks is made again once at most inside the same cut; a unit that does
  // not meet its checks after that is named as not met and not joined".
  describe("the lead's cut of the units never bought, by rank (B2267)", () => {
    const C = REST9.b2267;
    const a2 = u.find((x) => x.key === "A1.02")!;
    const lead = { lead: true, leadOrder: ["A1.02", "A1.01"], cut: { ...C, order: ["A1.02"] } };
    it("the numbers are the lead's: 25 units by rank at 1,002 planned, a stop at 750 free credits, and the 14 not bought at 439, none of them in the ledger", () => {
      expect(C.rule).toContain("B2267");
      expect([C.floorFree, C.planned, C.order.length]).toEqual([750, 1002, 25]);
      expect(C.order.slice(0, 5)).toEqual(["rest.G5.m01", "rest.G4.m11", "H1.04", "C5.06", "H1.10"]);
      expect(C.order.slice(-3)).toEqual(["G5.16", "C11.13", "D3.23"]);
      expect([C.notBought.planned, C.notBought.keys.length]).toEqual([439, 14]);
      expect([C.notBought.keys[0], C.notBought.keys[13]]).toEqual(["D3.24", "rest.D1.m15"]);
      expect(new Set([...REST9.b2143.order.flat(), ...C.order, ...C.notBought.keys]).size).toBe(7 + 25 + 14);
      const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
      // None of them in the ledger by the cut. Since Dec 7, 2026, 11:21 AM MT the 14 are bought on the lead's later
      // ruling B2638 (2) (Brandon's word of 10:21 AM MST to finish the rest of the audio): those rows name B2638 and
      // none names the cut, and a unit has at most its one take and two more (B2638 (4)).
      for (const key of C.notBought.keys) {
        const rows = ledger.filter((l) => l.includes(`,${key},voice,`));
        expect(rows.filter((l) => !l.includes("B2638")), key).toEqual([]);
        for (const l of rows) expect(l, key).not.toContain("B2267");
        expect(rows.length, key).toBeLessThanOrEqual(1 + REST9.b2638.more);
      }
    });
    it("a call of the cut stops at 750 free credits by what the ledger charged; a unit of B2143's first group keeps its 150; after that group the next unit is rank 1", () => {
      const spent = bought([], "X9.99", 24000, 24000, "kept y.wav", "another job");
      const fits = rest9Guard(spent, a2, u, 250, lead);
      expect(fits.ok).toBe(true); // 24,250 of 25,000: 750 free
      expect(fits.note).toContain(`${REST9.reason}: take 1 of 1`);
      expect(fits.note).toContain("B2267");
      expect(fits.note).toContain("750 free credits");
      expect(fits.note).not.toMatch(/checks passed|check not passed|;/);
      const under = rest9Guard(spent, a2, u, 251, lead);
      expect(under.ok).toBe(false);
      expect(under.why).toContain("under the floor of 750 free credits");
      expect(under.why).toContain("B2267");
      // By charged credits, not planned ones: a row planned at 24,300 and charged 24,000 counts 24,000.
      expect(rest9Guard(bought([], "X9.99", 24300, 24000, "kept y.wav", "another job"), a2, u, 250, lead).ok).toBe(true);
      // A unit of his order that is not of the cut keeps the floor of 150.
      expect(rest9Guard(spent, first, u, 251, { ...lead, leadOrder: ["A1.01"] }).ok).toBe(true);
      // With nothing given, the order is B2143's first group and then the cut by rank.
      const seven = REST9.b2143.order.flat().reduce((rows: L[], key: string) => bought(rows, key, 8, 7), [] as L[]);
      const unit = (key: string) => ({ ...a2, key, held: [] }) as Unit;
      expect(rest9Guard(seven, unit("rest.G5.m01"), u, 70, { lead: true }).ok).toBe(true);
      expect(rest9Guard(seven, unit("H1.04"), u, 41, { lead: true }).why).toContain("next unit is rest.G5.m01");
      expect(rest9Guard(seven, unit("D3.24"), u, 25, { lead: true }).why).toContain("is not a unit of the lead's order");
    });
    it("a take of the cut that missed a check is made again once, over the same stop; not after a pass, not twice, never a third; a unit outside the cut has none", () => {
      const missed = bought([], "A1.02", 8, 7, "kept x.wav; check not passed: words heard");
      const g = rest9Guard(missed, a2, u, a2.credits, { ...lead, second: "the words heard" });
      expect(g.ok).toBe(true);
      expect(g.note).toMatch(/^remake of take 1 of 1: the words heard; /);
      expect(g.note).toContain("B2267");
      expect(rest9Guard(bought([], "A1.02", 8, 7), a2, u, a2.credits, { ...lead, second: "a wish" }).why).toContain("missed no check");
      expect(rest9Guard([], a2, u, a2.credits, { ...lead, second: "a wish" }).why).toContain("has no take to make again");
      const twice = bought(missed, "A1.02", 8, 7, "kept x.take2.wav; check not passed: words heard", g.note);
      const no = rest9Guard(twice, a2, u, a2.credits, { ...lead, second: "again" });
      expect(no.ok).toBe(false);
      expect(no.why).toContain("not met and not joined");
      expect(rest9Guard(missed, a2, u, a2.credits, { ...lead, third: "other words" }).ok).toBe(false);
      // The stop holds the take made again too: 24,007 charged and 244 planned would leave 749 free.
      const spent = bought(missed, "X9.99", 24000, 24000, "kept y.wav", "another job");
      expect(rest9Guard(spent, a2, u, 243, { ...lead, second: "x" }).ok).toBe(true);
      expect(rest9Guard(spent, a2, u, 244, { ...lead, second: "x" }).why).toContain("under the floor of 750 free credits");
      // A unit of his order outside the cut (B2143's first group) still has no second take.
      const other = bought([], "A1.01", 8, 7, "kept x.wav; check not passed: words heard");
      expect(rest9Guard(other, first, u, 8, { ...lead, second: "x" }).why).toContain("no second take now");
    });
    it("every unit of the cut is a unit of the plan as it stands, not held and spoken in a paper night, or has its takes in the ledger made on the cut: one, or one and its one take again", () => {
      const units = restNow().units as Unit[];
      const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
      for (const key of C.order) {
        const unit = units.find((x) => x.key === key);
        // A take: a ledger row that kept a file. A call that failed and kept nothing is no take.
        const all = ledger.filter((l) => l.includes(`,${key},voice,`) && l.includes(REST9.reason) && /\bkept [^\s;]+\.wav/.test(l));
        // Takes bought after the cut, on the lead's later ruling B2638 (Brandon's word of Dec 7, 2026, 10:21 AM MST, to
        // finish the rest of the audio), are that ruling's and are held by its own rows below; each names B2638 and
        // none names the cut. Every other take of a unit of the cut was made on the cut.
        // The same holds the takes of his ruling B2728 (2), 12:08 PM MT, on the same word: each names B2728.
        const isLater = (l: string) => l.includes("B2638") || l.includes("B2728");
        const later = all.filter(isLater);
        for (const t of later) expect(t, key).not.toContain("B2267");
        const takes = all.filter((l) => !isLater(l));
        if (takes.length) {
          expect(takes.length, key).toBeLessThanOrEqual(2);
          for (const t of takes) expect(t, key).toContain("B2267");
          if (takes.length === 2) expect(takes[1], key).toContain("remake of take 1 of 1");
        } else if (later.length) {
          // Never bought on the cut and bought since on B2638: at most its one take and two more (B2638 (4)).
          expect(later.length, key).toBeLessThanOrEqual(1 + REST9.b2638.more);
        } else {
          expect(unit, key).toBeDefined();
          expect(unit!.held, key).toEqual([]);
          expect(unit!.plays, key).toBeGreaterThan(0);
        }
      }
    });
  });
  // The lead's ruling B2638, Dec 7, 2026, 10:25 AM MT, on Brandon's word of 10:21 AM MST ("I also think you're OK to
  // finish generating the rest of the audio."): "Buy one take of each of the 23 rows that have no voice file ... 20
  // units, 681 credits, in this order: the two units not met (G5.01 with G5.02; C5.06), the four never reached (G2.02,
  // G5.16, C11.13, D3.23), then ranks 26 to 39"; "A unit that misses may be bought again, at most two more takes of
  // that unit; after that it comes to me with its numbers"; "The hard stop: no call that would carry the meter past
  // 26,400."
  describe("one take of each unit with no voice file, on Brandon's word to finish (B2638)", () => {
    const R = REST9.b2638;
    const a2 = u.find((x) => x.key === "A1.02")!;
    const unit = (key: string, credits = 10) => ({ ...a2, key, credits, held: [] }) as Unit;
    const three = [unit("A1.02"), unit("A1.01"), unit("D1.01")];
    const on = { b2638: true, rule: { ...R, groups: [["A1.02"], ["A1.01", "D1.01"]] } };
    const tail = (stem: string, passed: boolean) => `kept ${stem}.wav; ${passed ? "checks passed" : "check not passed: words heard"}`;
    it("the numbers are the lead's: 26,400, 20 units in three groups of 2, 4 and 14 in his order, and at most two takes more", () => {
      expect(R.rule).toContain("B2638");
      expect([R.budget, R.more, R.groups.map((g: string[]) => g.length)]).toEqual([26400, 2, [2, 4, 14]]);
      expect(R.groups[0]).toEqual(["rest.G5.m01", "C5.06"]);
      expect(R.groups[1]).toEqual(["G2.02", "G5.16", "C11.13", "D3.23"]);
      expect(R.groups[2]).toEqual(REST9.b2267.notBought.keys);
      expect(R.groups.flat()).not.toContain("H1.10");
      expect(REST_TAKES.map((t: { stem: (k: string) => string }) => t.stem("X1.01"))).toEqual(["X1.01.take1", "X1.01.take1.remake", "X1.01.take1.third", "X1.01.take1.fourth", "X1.01.take1.fifth"]);
    });
    it("a first take goes in his order and no other, and is not asked for twice; a unit outside his list is refused; so are --second, --third and --retry", () => {
      const g = rest9Guard([], three[0], three, 10, on);
      expect(g.ok).toBe(true);
      expect(g.note).toContain(`${REST9.reason}: take 1 of 1`);
      expect(g.note).toContain("B2638");
      expect(g.note).not.toMatch(/checks passed|check not passed|;/);
      expect(g.stem).toBe("A1.02.take1");
      expect(rest9Guard([], three[1], three, 10, on).why).toContain("next unit is A1.02");
      const one = bought([], "A1.02", 10, 10, tail("A1.02.take1", true), g.note);
      expect(rest9Guard(one, three[0], three, 10, on).why).toContain("has its take of B2638");
      expect(rest9Guard(one, three[1], three, 10, on).ok).toBe(true);
      expect(rest9Guard([], unit("G1.01"), three, 10, on).why).toContain("is not a unit of the lead's list");
      expect(rest9Guard([], three[0], three, 10, { ...on, second: "x" }).ok).toBe(false);
      expect(rest9Guard([], three[0], three, 10, { ...on, third: "x" }).ok).toBe(false);
      expect(rest9Guard([], three[0], three, 10, { ...on, retry: "x" }).why).toContain("goes to the lead");
      expect(rest9Guard([], { ...three[0], held: ["a hold"] }, three, 10, on).why).toContain("is held");
    });
    // The lead's mail B2655 (1), Dec 7, 2026, 11:02 AM MT, on D3.23 (its take passed the measure, was held out of the
    // game's list at ship for its words, and the hearings wrote "Kyle" and "Cal" for "Pal"): "held out at ship
    // together with a hearing that wrote a word other than the row's counts as a miss for the guard. Open the guard
    // for exactly that case ... then ONE take again ... If it is held out again: no third take; both takes kept".
    it("a unit held out at ship with a hearing that wrote a word other than the row's counts as a miss: one take again, no third (B2655 (1))", () => {
      const H = R.heldOut;
      expect(H.rule).toContain("B2655 (1)");
      expect(H.more).toBe(1);
      const g1 = rest9Guard([], three[0], three, 10, on);
      const passed = bought([], "A1.02", 10, 10, tail("A1.02.take1", true), g1.note);
      // Passed and not held out so: closed, as before.
      expect(rest9Guard(passed, three[0], three, 10, { ...on, more: "x" }).why).toContain("only after a miss");
      // Another unit is held out so: closed.
      expect(rest9Guard(passed, three[0], three, 10, { ...on, more: "x", heldOut: ["A1.01"] }).ok).toBe(false);
      const g2 = rest9Guard(passed, three[0], three, 10, { ...on, more: "held out at ship, a hearing wrote Kyle for Pal", heldOut: ["A1.02"] });
      expect(g2.ok).toBe(true);
      expect(g2.note).toMatch(/^remake of take 1 of 1: held out at ship, a hearing wrote Kyle for Pal; /);
      expect(g2.note).toContain("B2655 (1)");
      expect(g2.note).toContain("B2638");
      expect(g2.note).not.toMatch(/checks passed|check not passed/);
      expect(g2.stem).toBe("A1.02.take1.remake");
      // Its one take again is in the ledger: no third, whether it passed, missed or is held out again.
      for (const ok of [true, false]) {
        const again = bought(passed, "A1.02", 10, 10, tail("A1.02.take1.remake", ok), g2.note);
        const no = rest9Guard(again, three[0], three, 10, { ...on, more: "x", heldOut: ["A1.02"] });
        expect(no.ok, String(ok)).toBe(false);
        expect(no.why, String(ok)).toContain("no third take");
        expect(no.why, String(ok)).toContain("B2655 (1)");
      }
      // The hard stop holds for it as for every call.
      const dear = bought([], "A1.02", 26395, 26395, tail("A1.02.take1", true), g1.note);
      expect(rest9Guard(dear, three[0], three, 10, { ...on, more: "x", heldOut: ["A1.02"] }).why).toContain("past 26400");
    });
    it("held out with another word heard is read from the game's list and the hearings' record, row by row (B2655 (1))", () => {
      const notShipped = [{ row: "D3.23", heldForItsWords: true }, { row: "C11.13", heldForItsWords: true }, { row: "hand", why: "its checks" }];
      const heard = {
        "D3.23": { first: { model: "small.en", pass: false, other: ["kyle"] }, second: { model: "medium.en", pass: false, other: ["cal"] } },
        "C11.13": { first: { model: "small.en", pass: true, other: [] }, second: null },
        "G2.02": { first: { model: "small.en", pass: false, other: ["x"] }, second: null },
      };
      // Held out and a hearing wrote another word: the case.
      expect(heldWithOtherWord(["D3.23"], notShipped, heard)).toEqual([{ id: "D3.23", other: ["small.en: kyle", "medium.en: cal"] }]);
      // Held out and every hearing wrote the row's words (C11.13): not the case.
      expect(heldWithOtherWord(["C11.13"], notShipped, heard)).toEqual([]);
      // Another word heard and not held out: not the case. No record: not the case.
      expect(heldWithOtherWord(["G2.02"], notShipped, heard)).toEqual([]);
      expect(heldWithOtherWord(["D3.23"], notShipped, {})).toEqual([]);
      expect(heldWithOtherWord(["D3.23"], [], heard)).toEqual([]);
    });
    // The lead's mail B2728 (2), Dec 7, 2026, 12:08 PM MT (it replaces B2717 (3)): "The rows without a voice.
    // Brandon's words of Dec 7, 10:21 AM: 'I also think you're OK to finish generating the rest of the audio.' So buy
    // them: H1.10, D2.r02 and the 29 F1 units, first takes, 481 planned. Before the first call say in HANDOVER, one
    // line each, why the row had no voice; a row the night can never play is not bought. Stops: this job's ceiling
    // 700 credits (the meter at 25,769 at the most); one more take at the most for a row whose words check fails; no
    // call that would put the meter over 26,100; the hard stop of 26,400 stands. Each answer must name eleven_v4; a
    // call that names another model is stopped and mailed."
    it("the rows left without a voice: the six a night can play, one take each and one more at the most, 700 credits for the job, 26,100 on the meter (B2728 (2))", () => {
      const B = REST9.b2728;
      expect(B.rule).toContain("B2728 (2)");
      expect([B.tag, B.ceiling, B.meter, B.budget, B.more]).toEqual(["B2728", 700, 26100, 26400, 1]);
      expect(B.groups).toEqual([["H1.10", "D2.r02", "F1.01", "F1.02", "F1.05", "F1.17"]]);
      // the 25 named by no code of the night, not bought; with the six they are the 31 units the plan held
      expect(B.neverPlayed.keys.length).toBe(25);
      expect(B.neverPlayed.keys.every((k: string) => /^F1\.\d\d$/.test(k) && !B.groups.flat().includes(k))).toBe(true);
      const rule = { ...B, groups: [["A1.02", "A1.01"]] };
      const add = { b2638: true, rule };
      // a unit never bought: take 1 of 1
      const g1 = rest9Guard([], three[0], three, 10, add);
      expect(g1.ok, g1.why).toBe(true);
      expect(g1.stem).toBe("A1.02.take1");
      expect(g1.note).toContain(`${REST9.reason}: take 1 of 1`);
      expect(g1.note).toContain("B2728 (2)");
      expect(g1.note).not.toContain("B2638");
      expect(g1.note).not.toMatch(/checks passed|check not passed/);
      expect(rest9Guard([], three[1], three, 10, add).why).toContain("next unit is A1.02");
      expect(rest9Guard([], unit("G1.01"), three, 10, add).why).toContain("is not a unit of the lead's list");
      // two takes on older rulings, none kept: its take of this ruling is the row's third, under its own file
      const old = bought(bought([], "A1.02", 10, 10, tail("A1.02.take1", false)), "A1.02", 10, 10, tail("A1.02.take1.remake", true), `remake of take 1 of 1: words; ${REST9.reason}`);
      const g3 = rest9Guard(old, three[0], three, 10, add);
      expect(g3.ok, g3.why).toBe(true);
      expect(g3.stem).toBe("A1.02.take1.third");
      expect(g3.note).toMatch(/^third take of the row: /);
      expect(g3.note).toContain("B2728 (2)");
      expect(g3.note).not.toContain("B2337");
      expect(g3.note).not.toMatch(/checks passed|check not passed/);
      // one take more after a miss, and no further; none after a pass
      const missed = bought([], "A1.02", 10, 10, tail("A1.02.take1", false), g1.note);
      expect(rest9Guard(missed, three[0], three, 10, add).why).toContain("has its take of B2728");
      const again = rest9Guard(missed, three[0], three, 10, { ...add, more: "the words check missed" });
      expect(again.ok, again.why).toBe(true);
      expect(again.stem).toBe("A1.02.take1.remake");
      expect(again.note).toContain("take 2 of at most 2");
      const twice = bought(missed, "A1.02", 10, 10, tail("A1.02.take1.remake", false), again.note);
      const no = rest9Guard(twice, three[0], three, 10, { ...add, more: "x" });
      expect(no.ok).toBe(false);
      expect(no.why).toContain("B2728 (2)");
      const passed = bought([], "A1.02", 10, 10, tail("A1.02.take1", true), g1.note);
      expect(rest9Guard(passed, three[0], three, 10, { ...add, more: "x" }).why).toContain("only after a miss");
      // the job's ceiling: 700 credits charged to this ruling, a take again counted with the first takes still owed
      const spent = (n: number) => bought(passed, "D1.01", n, n, tail("D1.01.take1", true), g1.note);
      expect(rest9Guard(spent(680), three[1], three, 10, add).ok).toBe(true);
      expect(rest9Guard(spent(681), three[1], three, 10, add).why).toContain("700");
      // the meter: no call over 26,100, whatever charged it
      const meter = (n: number) => bought(passed, "D1.01", n, n, tail("D1.01.take1", true));
      expect(rest9Guard(meter(26100 - 10 - 10), three[1], three, 10, add).ok).toBe(true);
      expect(rest9Guard(meter(26100 - 10 - 9), three[1], three, 10, add).why).toContain("26100");
      // the list of B2638 is not opened by it, and its own notes are not counted as B2638's
      expect(rest9ChargedB2638(passed)).toBe(0);
    });
    it("a unit that stood as not met (two takes on an older ruling) has its one take of B2638 as the row's third take, under its own file", () => {
      const old = bought(bought([], "A1.02", 10, 10, tail("A1.02.take1", false)), "A1.02", 10, 10, tail("A1.02.take1.remake", false), `remake of take 1 of 1: words; ${REST9.reason}`);
      const g = rest9Guard(old, three[0], three, 10, on);
      expect(g.ok).toBe(true);
      expect(g.note).toMatch(/^third take of the row: /);
      expect(g.note).toContain("B2638");
      expect(g.stem).toBe("A1.02.take1.third");
      const third = bought(old, "A1.02", 10, 10, tail("A1.02.take1.third", true), g.note);
      expect(unitState(third, "A1.02", "voice", 1).state).toBe("bought");
    });
    it("a take that missed is made again with its reason, at most twice; not unmeasured, not after a pass; the fourth and fifth takes of a row are read as its takes", () => {
      const g1 = rest9Guard([], three[0], three, 10, on);
      const unmeasured = bought([], "A1.02", 10, 10, "kept A1.02.take1.wav", g1.note);
      expect(rest9Guard(unmeasured, three[0], three, 10, { ...on, more: "x" }).why).toContain("is not measured");
      const passed = bought([], "A1.02", 10, 10, tail("A1.02.take1", true), g1.note);
      expect(rest9Guard(passed, three[0], three, 10, { ...on, more: "x" }).why).toContain("passed");
      expect(rest9Guard([], three[0], three, 10, { ...on, more: "x" }).why).toContain("has no take of B2638 to make again");
      const m1 = bought([], "A1.02", 10, 10, tail("A1.02.take1", false), g1.note);
      const g2 = rest9Guard(m1, three[0], three, 10, { ...on, more: "the words heard" });
      expect(g2.ok).toBe(true);
      expect(g2.note).toMatch(/^remake of take 1 of 1: the words heard; /);
      expect(g2.note).toContain("B2638");
      expect(g2.stem).toBe("A1.02.take1.remake");
      const m2 = bought(m1, "A1.02", 10, 10, tail("A1.02.take1.remake", false), g2.note);
      const g3 = rest9Guard(m2, three[0], three, 10, { ...on, more: "the words heard" });
      expect(g3.ok).toBe(true);
      expect(g3.note).toMatch(/^third take of the row: the words heard; /);
      expect(g3.stem).toBe("A1.02.take1.third");
      const m3 = bought(m2, "A1.02", 10, 10, tail("A1.02.take1.third", false), g3.note);
      const no = rest9Guard(m3, three[0], three, 10, { ...on, more: "again" });
      expect(no.ok).toBe(false);
      expect(no.why).toContain("comes to the lead with its numbers");
      expect(unitState(m3, "A1.02", "voice", 1).state).toBe("failed");
      // A unit that stood as not met: its three takes of B2638 are the row's third, fourth and fifth.
      const old = bought(bought([], "A1.02", 10, 10, tail("A1.02.take1", false)), "A1.02", 10, 10, tail("A1.02.take1.remake", false), `remake of take 1 of 1: words; ${REST9.reason}`);
      const t3 = rest9Guard(old, three[0], three, 10, on);
      const o3 = bought(old, "A1.02", 10, 10, tail("A1.02.take1.third", false), t3.note);
      const t4 = rest9Guard(o3, three[0], three, 10, { ...on, more: "w" });
      expect([t4.ok, t4.stem]).toEqual([true, "A1.02.take1.fourth"]);
      expect(t4.note).toMatch(/^fourth take of the row: w; /);
      const o4 = bought(o3, "A1.02", 10, 10, tail("A1.02.take1.fourth", false), t4.note);
      const t5 = rest9Guard(o4, three[0], three, 10, { ...on, more: "w" });
      expect([t5.ok, t5.stem]).toEqual([true, "A1.02.take1.fifth"]);
      const o5 = bought(o4, "A1.02", 10, 10, tail("A1.02.take1.fifth", true), t5.note);
      expect(unitState(o4, "A1.02", "voice", 1).state).toBe("failed");
      expect(unitState(o5, "A1.02", "voice", 1).state).toBe("bought");
      expect(keptTake(["A1.02.take1", "A1.02.take1.remake", "A1.02.take1.third", "A1.02.take1.fourth", "A1.02.take1.fifth"], o5)).toBe("A1.02.take1.fifth");
      expect(keptFileId("A1.02.take1.fourth.wav")).toBe("A1.02");
      expect(keptFileId("rest.G5.m01.take1.fifth.json")).toBe("rest.G5.m01");
      expect(rest9Guard(o5, three[0], three, 10, { ...on, more: "w" }).ok).toBe(false);
    });
    it("the hard stop is 26,400 by what the ledger charged, and a take again leaves the credits of every first take still owed", () => {
      const spent = bought([], "X9.99", 26390, 26390, "kept y.wav", "another job");
      expect(rest9Guard(spent, three[0], three, 10, on).ok).toBe(true); // 26,400
      const over = rest9Guard(spent, three[0], three, 11, on);
      expect(over.ok).toBe(false);
      expect(over.why).toContain("past 26400");
      expect(over.why).toContain("B2638");
      // A take again: A1.01 and D1.01 have no take yet and are planned at 10 each.
      const g1 = rest9Guard([], three[0], three, 10, on);
      const m1 = bought(bought([], "X9.99", 26360, 26360, "kept y.wav", "another job"), "A1.02", 10, 10, tail("A1.02.take1", false), g1.note);
      expect(rest9Guard(m1, three[0], three, 10, { ...on, more: "w" }).ok).toBe(true); // 26,370 + 10 + 20 owed
      const owed = rest9Guard(m1, three[0], three, 11, { ...on, more: "w" });
      expect(owed.ok).toBe(false);
      expect(owed.why).toContain("20 credits of first takes");
    });
    it("every unit of his list is a unit of the plan as it stands and not held, or has a voice file by a take made on B2638", () => {
      const units = restNow().units as Unit[];
      const ledger = readFileSync(join(root, "audio/LEDGER.csv"), "utf8").split("\n");
      for (const key of R.groups.flat()) {
        const unitNow = units.find((x) => x.key === key);
        const takes = ledger.filter((l) => l.includes(`,${key},voice,`) && l.includes(REST9.reason) && l.includes("B2638") && /\bkept [^\s;]+\.wav/.test(l));
        expect(takes.length, key).toBeLessThanOrEqual(1 + R.more);
        if (unitNow) expect(unitNow.held, key).toEqual([]);
        else expect(takes.length, key).toBeGreaterThan(0);
      }
    });
  });

  it("a second take: only for a unit that missed a check, only once, only after the whole first pass", () => {
    const missed = bought([], "A1.01", 8, 7, "kept x.wav; check not passed: words heard");
    // The first pass is not over.
    expect(rest9Guard(missed, first, u, 8, { second: "words heard" }).why).toContain("the first pass is not over");
    // Two rows alone may have it before the pass is over, on the lead's word (B612 (4)); each once, and only after a missed check.
    expect(REST9.secondOnTheLeadsWord.keys).toEqual(["F1.31", "F1.05", "A6.18"]);
    for (const key of REST9.secondOnTheLeadsWord.keys) {
      const named = { ...first, key };
      const one = bought([], key, 20, 20, "kept x.wav; check not passed: stop-start");
      const g = rest9Guard(one, named, u, 20, { second: "stop-start" });
      expect(g.ok, key).toBe(true);
      expect(g.note, key).toContain("before the first pass is over on the lead's word (the lead's mails B612 (4) and B637 (1), Dec 5, 2026)");
      expect(rest9Guard(bought([], key, 20, 20, "kept x.wav; checks passed"), named, u, 20, { second: "x" }).why, key).toContain("missed no check");
      expect(rest9Guard(bought(one, key, 20, 20, g.note), named, u, 20, { second: "x" }).why, key).toContain("has had its one second take");
      expect(rest9Guard(one, named, u, 20, { second: "x", ceiling: 30 }).ok, key).toBe(false);
    }
    // With every other unit that has plays bought, it is allowed, once.
    let rows = missed;
    for (const x of u.slice(1, 5)) rows = bought(rows, x.key, x.credits, x.credits);
    const ok = rest9Guard(rows, first, u, 8, { second: "words heard" });
    expect(ok.ok).toBe(true);
    // Its note begins as every remake's does, so that the rules that read the ledger know it for one.
    expect(ok.note).toMatch(/^remake of take 1 of 1: words heard; /);
    expect(isRest9Row({ note: ok.note })).toBe(true);
    expect(unitState(bought(rows, "A1.01", 8, 7, "kept x2.wav; checks passed", ok.note), "A1.01", "voice", 1).state).toBe("bought");
    const twice = bought(rows, "A1.01", 8, 7, "kept x2.wav; checks passed", ok.note);
    expect(rest9Guard(twice, first, u, 8, { second: "again" }).why).toContain("has had its one second take");
    // A unit that missed nothing has no second take.
    expect(rest9Guard(rows, u[1], u, u[1].credits, { second: "a wish" }).why).toContain("missed no check");
  });

  it("a failed call that kept nothing has one retry, and a unit with its take has none", () => {
    const failed = bought([], "A1.01", 8, 0, "failed call: HTTP 500, no answer");
    expect(rest9Guard(failed, first, u, 8).why).toContain("has its take in the ledger");
    const ok = rest9Guard(failed, first, u, 8, { retry: "HTTP 500" });
    expect(ok.ok).toBe(true);
    expect(ok.note).toMatch(/^retry of take 1 of 1: HTTP 500; /);
    expect(isRest9Row({ note: ok.note })).toBe(true);
    const again = bought(failed, "A1.01", 8, 0, "failed call: HTTP 500, no answer", ok.note);
    expect(rest9Guard(again, first, u, 8, { retry: "once more" }).why).toContain("has had its 1 retry");
    expect(rest9Guard(bought([], "A1.01", 8, 7), first, u, 8, { retry: "a wish" }).why).toContain("has its take");
    expect(rest9Guard([], first, u, 8, { retry: "a wish" }).why).toContain("no failed call");
  });

  it("B514: a charge more than 10 in 100 over the plan's number stops every further call", () => {
    const dear = bought([], "A1.01", 10, 12);
    expect(rest9Guard(dear, u[1], u, u[1].credits).why).toContain("more than 10 in 100 over");
    const near = bought([], "A1.01", 10, 11);
    expect(rest9Guard(near, u[1], u, u[1].credits).ok).toBe(true);
  });
});

describe("the plan on the real files", () => {
  const now = restNow();
  const units = now.units as Unit[];
  it("every id of the lead's shop list is a row of the script", () => {
    const ids = new Set((now.lines as { id: string }[]).map((l) => l.id));
    expect([...now.shop].filter((id) => !ids.has(id as string))).toEqual([]);
    expect(now.shop.size).toBe(122);
  });

  it("every row without a voice is in one unit and no row is in two; no unit is held but one left with only rows named in their scene's take or one that keeps a row whose tag holds a clause; none is over a request's characters", () => {
    const kept = units.flatMap((x) => x.keep);
    expect(new Set(kept).size).toBe(kept.length);
    const none = (now.lines as { id: string; kind: string }[]).filter((l) => !now.voiced.has(l.id)).map((l) => l.id);
    expect([...kept].sort()).toEqual([...none].sort());
    // A unit is held for one cause alone: every row it still has is a row with no word that the stop-start check
    // named inside its scene's take (pipeline/sound/rest/not-kept-in-scene.json; the lead's mails B597 and B612 (2)).
    const namedFile = join(root, "pipeline/sound/rest/not-kept-in-scene.json");
    const named: string[] = existsSync(namedFile) ? (JSON.parse(readFileSync(namedFile, "utf8")).rows as { id: string }[]).map((r) => r.id) : [];
    // From Dec 5, 2026, 8:22 AM MT a second cause holds a unit (the lead's mail B801 (3)): it keeps a row whose tag
    // holds a clause, which is not bought before the lead has ruled a shorter tag for it (REST9.tagHeld).
    for (const u of units.filter((x) => x.held.length)) {
      const byName = u.keep.every((id) => named.includes(id));
      // From 9:47 AM MT the second cause is gone (the lead's mail B869 (2): "THE 29 HELD UNITS ARE FREE TO BUY"): he
      // read the 33 shorter tags, and no unit is held for its tag any more.
      expect(byName, u.key).toBe(true);
      expect(u.held, u.key).toHaveLength(1);
      expect(u.held.some((h) => h.includes("not bought twice in this pass")), u.key).toBe(true);
      expect(u.held.some((h) => h.includes("the tag held a clause")), u.key).toBe(false);
    }
    expect(REST9.tagHeld.freed).toContain("B869 (2)");
    // Until Dec 7, 2026, 11:26 AM MT a unit that kept such a row and was not held still stood in the plan, and this
    // line asked for one. The last of them were bought on the lead's ruling B2638 (2): every one of the 33 rows has a
    // voice file now. The line holds what it held: such a unit is never held; while one stands it is free, and when
    // none stands every such row has its voice.
    const withTag = units.filter((x) => x.keep.some((id) => REST9.tagHeld.ids.includes(id)));
    expect(withTag.filter((x) => x.held.length)).toEqual([]);
    if (!withTag.length) expect(REST9.tagHeld.ids.filter((id: string) => !now.voiced.has(id))).toEqual([]);
    else expect(withTag.filter((x) => !x.held.length).length).toBeGreaterThan(0);
    expect(Math.max(...units.map((x) => x.characters))).toBeLessThanOrEqual(now.config.elevenlabs.dialogueMaxCharacters);
  });

  it("the table of plays was made on this tree's script", () => {
    const { createHash } = require("node:crypto") as typeof import("node:crypto");
    // The lead's mail B778 (1), Dec 5, 2026, 7:57 AM MT: the tags of D2.99 and D2.101 lost their clause ("[flat, that's
    // the whole answer]" is "[flat, curt]", "[flat, that was the name]" is "[flat, matter-of-fact]"), and `v4` with
    // them; `spoken`, `how` and every other field stand. No night reads a tag, so the joiner's table stands: it was
    // made on this tree's script but for those four strings, which are put back here before the script is hashed.
    const script = readFileSync(join(root, "script/lines.json"), "utf8");
    const back: [string, string][] = [
      ['  "tag": "[flat, curt]",', '  "tag": "[flat, that\'s the whole answer]",'],
      ['  "v4": "[flat, curt] Big."', '  "v4": "[flat, that\'s the whole answer] Big."'],
      ['  "tag": "[flat, matter-of-fact]",', '  "tag": "[flat, that was the name]",'],
      ['  "v4": "[flat, matter-of-fact] Dog."', '  "v4": "[flat, that was the name] Dog."'],
    ];
    // The lead's mails B827 (3) and B846 (3), Dec 5, 2026: 33 rows more got a shorter tag, `tag` and `v4` only
    // (pipeline/sound/rest/shorter-tags.json holds old and new of each). They are put back the same way.
    const shorter = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/shorter-tags.json"), "utf8")) as { rows: { id: string; before: string; after: string; v4Before: string; v4After: string }[] };
    expect(shorter.rows).toHaveLength(33);
    for (const r of shorter.rows) {
      back.push([`  "tag": ${JSON.stringify(r.after)},`, `  "tag": ${JSON.stringify(r.before)},`]);
      back.push([`  "v4": ${JSON.stringify(r.v4After)}`, `  "v4": ${JSON.stringify(r.v4Before)}`]);
    }
    // The lead's mails B1520 (3) and B1524 (2), Dec 6, 2026: the field `to` on sound rows is the sound's owner's, and
    // F1.27 got `to: "Donnie"`. No file under src/talk reads `to`; only the men's look does
    // (src/scenes/sal/puppet/system.ts), so no night on paper is spoken differently and the joiner's table stands.
    // The field is put back (taken out) the same way before the script is hashed.
    back.push(['  "optional": false,\n  "to": "Donnie"\n }', '  "optional": false\n }']);
    let before = script;
    for (const [is, was] of back) {
      expect(before.split(is).length - 1, is).toBe(1);
      before = before.replace(is, () => was);
    }
    expect(now.table.sources["script/lines.json"]).toBe(createHash("sha256").update(before).digest("hex"));
    expect(now.table.rows).toHaveLength(now.lines.length);
  });

  it("the order goes down by plays for each credit, and what the ceiling buys stays inside it", () => {
    // The rows with no word that the lead ordered first (B582 (1), B591; tests/sound.noword.test.ts) stand at the
    // head in his order; after them the order goes down by plays for each credit, as before.
    const head = units.filter((u) => (u as Unit & { first: number | null }).first !== null).length;
    expect(units.slice(head).every((u) => (u as Unit & { first: number | null }).first === null)).toBe(true);
    // The lead's mail B766 (2), Dec 5, 2026: by the unit's own plays a night for each credit of its call, not by its most played row's.
    for (let i = head + 1; i < units.length; i++) expect(units[i].perCredit).toBeLessThanOrEqual(units[i - 1].perCredit + 1e-12);
    const w = restWalk(units, REST9.ceiling, 0);
    expect(w.credits).toBeLessThanOrEqual(REST9.ceiling);
    // Nothing that no night speaks is bought, but the rows the lead ordered first (the bodies laugh to them).
    expect(w.buy.every((x: Unit) => x.plays > 0 || (x as Unit & { first: number | null }).first !== null)).toBe(true);
  });

  it("the tags' characters are billed: every kept voice call was charged its characters sent times 0.44, to the nearest credit", () => {
    const t = tagsBilled(now.ledger);
    expect(t.calls).toBeGreaterThanOrEqual(40);
    expect(t.asRounded044).toBe(t.calls);
    expect(t.ledgerCountsSent).toBe(t.calls);
    expect(t.perOutside.most / t.perOutside.least).toBeGreaterThan(2);
  });
});

describe("a row that is in the list is not taken out before its replacement is in (B626 (a))", () => {
  it("a take that passes ships; a row in the list whose take does not pass, or that is held, stays with its old file; a row not in the list stays out", () => {
    expect(shipOrStay({ inList: true, passes: true, held: false })).toBe(B626.ships);
    expect(shipOrStay({ inList: false, passes: true, held: false })).toBe(B626.ships);
    expect(shipOrStay({ inList: true, passes: false, held: false })).toBe(B626.stays);
    expect(shipOrStay({ inList: true, passes: true, held: true })).toBe(B626.stays);
    expect(shipOrStay({ inList: false, passes: false, held: false })).toBe(B626.out);
    expect(shipOrStay({ inList: false, passes: true, held: true })).toBe(B626.out);
  });

  it("ship asks it before it takes a row's files and entry away", () => {
    const src = readFileSync(join(root, "pipeline/sound/sound.mjs"), "utf8");
    const at = src.indexOf("if (shipOrStay({ inList, passes: sceneOk.get(scene), held }) === B626.stays)");
    expect(at).toBeGreaterThan(0);
    const removes = src.indexOf("m.voice = m.voice.filter((v) => v.id !== id);", at);
    expect(removes).toBeGreaterThan(at);
    // Nothing between the question and the removal takes a file away, and the question ends in `continue`.
    expect(src.slice(at, removes)).toContain("continue;");
    expect(src.slice(0, at).lastIndexOf("fs.rmSync(path.join(P.ship, set.name, \"voice\"")).toBeLessThan(src.slice(0, at).lastIndexOf("if (!sceneOk.get(scene) || held) {"));
  });
});

describe("a scene left with only rows that have no word and were named in its take (the lead's mails B597 and B612 (2))", () => {
  it("is held, so no command buys such a row twice in this pass; a scene with another row without a voice is not held", () => {
    const left = make({ voiced: new Set(["D1.01", "D1.02"]), namedInScene: ["D1.03"] });
    const scene = left.find((x) => x.key === "rest.D1.m01")!;
    expect(scene.keep).toEqual(["D1.03"]);
    expect(scene.held.join(" ")).toContain("not bought twice in this pass");
    const two = make({ voiced: new Set(["D1.01"]), namedInScene: ["D1.03"] });
    expect(two.find((x) => x.key === "rest.D1.m01")!.held).toEqual([]);
    expect(make({ voiced: new Set(["D1.01", "D1.02"]) }).find((x) => x.key === "rest.D1.m01")!.held).toEqual([]);
  });
});

describe("a second take's words and its one line of why stand in the plan's row (the lead's mail B676 (4))", () => {
  const lines = [
    { id: "C10.12", spoken: "You're closest to the floor; kid.", text: "You're closest to the floor; kid." },
    { id: "C10.r01", spoken: "", text: "a snort" },
  ];
  const unit = { key: "rest.C10.m04", ids: ["C10.12", "C10.r01"] };
  const why = secondWhy({ unit, missed: "the words heard in each cut file are the row's own words; check not passed", lines });

  it("names the check missed, the rule, every row's words as they are sent, and says the words are not new", () => {
    expect(why.startsWith("failed check, the words heard in each cut file are the row's own words")).toBe(true);
    expect(why).toContain(SECOND_WHY9.rule);
    expect(why).toContain("C10.12 You're closest to the floor, kid.");
    expect(why).toContain("C10.r01 [a snort] ...");
    expect(why).toContain("one more draw of the same words");
  });

  it("holds no phrase by which a tool reads a verdict off a note, no semicolon inside the words, and no double quote", () => {
    expect(why).not.toMatch(/checks passed|check not passed/);
    expect(why).not.toContain('"');
    expect(why.split(";")).toHaveLength(1);
  });

  it("the guard puts it whole in the second take's ledger note, which still begins as every remake's does", () => {
    const u = { key: "A1.01", how: "line", ids: ["A1.01"], keep: ["A1.01"], credits: 10, held: [], plays: 1, place: 1, first: null };
    const row = { row_id: "A1.01", kind: "voice", credits_charged: "10", planned_credits: "10", note: `${REST9.reason}: take 1 of 1; check not passed: x` };
    const g = rest9Guard([row], u as never, [u] as never, 10, { second: why });
    expect(g.ok).toBe(true);
    expect(g.note!.startsWith("remake of take 1 of 1: failed check, ")).toBe(true);
    expect(g.note).toContain(why);
  });
});

describe("the loop's gate: my own test files before each push, and a unit that does not fit is skipped (the lead's mail B1082 (3) and (4))", () => {
  const src = readFileSync(join(root, "pipeline/sound/restbuyer.mjs"), "utf8");

  it("the files are every tests/sound.*.test.ts; they took 247 s, over 60 s, so they run every third unit with no push between", () => {
    expect(OWN_GATE.measuredSeconds).toBe(247);
    expect(OWN_GATE.measuredSeconds).toBeGreaterThan(OWN_GATE.overSeconds);
    expect(OWN_GATE.overSeconds).toBe(60);
    expect(OWN_GATE.every).toBe(3);
    expect(OWN_GATE.files.test("sound.retime.test.ts")).toBe(true);
    expect(OWN_GATE.files.test("sound.listenfirst.test.ts")).toBe(true);
    expect(OWN_GATE.files.test("talk.siren.test.ts")).toBe(false);
    expect(ownGateDue({ unpushed: 0 })).toBe(false);
    expect(ownGateDue({ unpushed: 1 })).toBe(false);
    expect(ownGateDue({ unpushed: 2 })).toBe(false);
    expect(ownGateDue({ unpushed: 3 })).toBe(true);
    // When the run stops, what is committed and not pushed is tested and pushed; nothing to push, nothing run.
    expect(ownGateDue({ unpushed: 1, stopping: true })).toBe(true);
    expect(ownGateDue({ unpushed: 0, stopping: true })).toBe(false);
  });

  it("the loop pushes in one place only, after the files read 0 failed; a failed file stops the run with nothing pushed", () => {
    expect(src.split('git("push"').length - 1).toBe(1);
    const fn = src.indexOf("const ownGateAndPush = ");
    const run = src.indexOf('sh("npx", ["vitest", "run", ...files])', fn);
    const failed = src.indexOf("if (t.status !== 0)", run);
    const push = src.indexOf('git("push"', fn);
    expect(fn).toBeGreaterThan(0);
    expect(run).toBeGreaterThan(fn);
    expect(failed).toBeGreaterThan(run);
    expect(push).toBeGreaterThan(failed);
    expect(src.slice(failed, push)).toContain(", 28)");
    expect(src).toContain("if (ownGateDue({ unpushed })) ownGateAndPush();");
    expect(src).toContain("ownGateDue({ unpushed, stopping: true })");
  });

  it("a unit that does not fit is skipped for the next that fits: the run no longer stops there", () => {
    expect(src).not.toContain("no smaller unit after it is bought in its place");
    expect(src).toContain("is skipped for the next that fits");
    // The order's walk is what picks it, as before (above: "one that does not fit is passed over"): the loop takes its first.
    expect(src).toContain("let unit = walk.buy[0] ?? null;");
  });
});

// The lead's mail B3885 (3), Dec 8, 2026, 11:01 AM MT: "D2.r02, the one trigger row with no take that ships.
// Brandon's word of Dec 7, 10:21 AM MT covers finishing the audio inside the hard stop of 26,400. My word for this
// row: up to 4 more paid calls (36 credits at 9 a call), the same voice and model as Sal's rows that ship; each call
// has one named change from the last, written in the ledger before the call; stop at the first take that passes the
// wordless check and your other gates. If none of the 4 passes, the row ships as it does today and you mail me the
// four reads and what the player hears on that trigger today. No other paid call."
describe("D2.r02 alone: four calls at the most, 36 credits, one named change in each, and none after a take that passes (B3885 (3))", () => {
  const R = REST9.b3885;
  const row = { key: "D2.r02", held: [] } as unknown as Unit;
  const tail = (stem: string, passed: boolean) => `kept ${stem}.wav; ${passed ? "checks passed" : "check not passed: a row with no word is not stop-start"}`;
  const A = "[snickers] Hmhmhmhm.";
  const B = "[chuckles] Hmhmhmhm.";
  const C = "[chuckles] Hmhm.";
  // the four takes of older rulings, each a miss
  const old = ["D2.r02.take1", "D2.r02.take1.remake", "D2.r02.take1.third", "D2.r02.take1.fourth"].reduce((rows, stem) => bought(rows, "D2.r02", 9, 9, tail(stem, false)), [] as L[]);
  it("the numbers are the lead's, and a take has a file of its own up to the row's eighth", () => {
    expect(R.rule).toContain("B3885 (3)");
    expect([R.tag, R.unit, R.calls, R.credits, R.budget]).toEqual(["B3885", "D2.r02", 4, 36, 26400]);
    expect([...REST_TAKES, ...B3885_TAKES].map((t: { stem: (k: string) => string }) => t.stem("D2.r02")).slice(4)).toEqual(["D2.r02.take1.fifth", "D2.r02.take1.sixth", "D2.r02.take1.seventh", "D2.r02.take1.eighth"]);
  });
  it("one thing changed is the bracket or the letters outside it, never both and never nothing", () => {
    expect(oneChangeOf(A, B).what).toBe("the bracket");
    expect(oneChangeOf(B, C).what).toBe("the letters outside the bracket");
    expect(oneChangeOf(A, C)).toBe(null);
    expect(oneChangeOf(A, A)).toBe(null);
    expect(oneChangeOf(A, "Hmhmhmhm.")).toBe(null);
    expect(oneChangeOf(null, B)).toBe(null);
  });
  it("the first call: the row's fifth take, its change named in the note that the ledger holds before the call", () => {
    const g = b3885Guard(old, row, 9, { change: "the bracket, snickers to chuckles", sent: B, before: A });
    expect(g.ok, g.why).toBe(true);
    expect(g.stem).toBe("D2.r02.take1.fifth");
    expect(g.note).toMatch(/^fifth take of the row: one thing changed from the take before it, the bracket: /);
    expect(g.note).toContain("the bracket, snickers to chuckles");
    expect(g.note).toContain(B);
    expect(g.note).toContain(A);
    expect(g.note).toContain("call 1 of at most 4");
    expect(g.note).toContain("B3885 (3)");
    expect(isRest9Row({ note: g.note })).toBe(true);
    expect(g.note).not.toMatch(/checks passed|check not passed|failed call|refused|thrown away|cut off/);
    // the planned row stands in the ledger before any answer, with the change in it
    const p = planRow(old, { time_mt: "Dec 8, 2026, 11:30:00 AM MT", row_id: "D2.r02", kind: "voice", model: "eleven_v4", seconds_or_characters: "20", planned_credits: "9", note: `${g.note}; one line alone` });
    expect(p.rows[p.index].note).toContain("the bracket, snickers to chuckles");
    expect(p.rows[p.index].credits_charged ?? "").toBe("");
  });
  it("no call for another row, without a named change, with the same words again, or with two things changed", () => {
    expect(b3885Guard(old, { key: "F1.05", held: [] } as unknown as Unit, 9, { change: "x", sent: B, before: A }).why).toContain("D2.r02 alone");
    expect(b3885Guard(old, row, 9, { sent: B, before: A }).why).toContain("--change");
    expect(b3885Guard(old, row, 9, { change: " ", sent: B, before: A }).why).toContain("--change");
    expect(b3885Guard(old, row, 9, { change: "x", sent: A, before: A }).why).toContain("one thing");
    expect(b3885Guard(old, row, 9, { change: "x", sent: C, before: A }).why).toContain("one thing");
  });
  it("a call only after the last take is measured and missed; four at the most; none after a take that passes", () => {
    const g1 = b3885Guard(old, row, 9, { change: "the bracket", sent: B, before: A });
    const open = bought(old, "D2.r02", 9, 9, "kept D2.r02.take1.fifth.wav", g1.note);
    expect(b3885Guard(open, row, 9, { change: "the letters", sent: C, before: B }).why).toContain("not measured");
    const one = bought(old, "D2.r02", 9, 9, tail("D2.r02.take1.fifth", false), g1.note);
    const g2 = b3885Guard(one, row, 9, { change: "the letters", sent: C, before: B });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.stem).toBe("D2.r02.take1.sixth");
    expect(g2.note).toContain("call 2 of at most 4");
    const two = bought(one, "D2.r02", 9, 9, tail("D2.r02.take1.sixth", false), g2.note);
    const g3 = b3885Guard(two, row, 9, { change: "the bracket", sent: A.replace("Hmhmhmhm", "Hmhm"), before: C });
    expect(g3.ok, g3.why).toBe(true);
    expect(g3.stem).toBe("D2.r02.take1.seventh");
    const three = bought(two, "D2.r02", 9, 9, tail("D2.r02.take1.seventh", false), g3.note);
    const g4 = b3885Guard(three, row, 9, { change: "the bracket", sent: C, before: A.replace("Hmhmhmhm", "Hmhm") });
    expect(g4.ok, g4.why).toBe(true);
    expect(g4.stem).toBe("D2.r02.take1.eighth");
    expect(g4.note).toContain("call 4 of at most 4");
    const four = bought(three, "D2.r02", 9, 9, tail("D2.r02.take1.eighth", false), g4.note);
    const g5 = b3885Guard(four, row, 9, { change: "the letters", sent: B, before: C });
    expect(g5.ok).toBe(false);
    expect(g5.why).toContain("4 calls");
    expect(g5.why).toContain("the lead");
    const passed = bought(old, "D2.r02", 9, 9, tail("D2.r02.take1.fifth", true), g1.note);
    expect(b3885Guard(passed, row, 9, { change: "the letters", sent: C, before: B }).why).toContain("first take that passes");
  });
  it("36 credits for the four and the hard stop of 26,400 on the whole ledger", () => {
    const g1 = b3885Guard(old, row, 9, { change: "the bracket", sent: B, before: A });
    const dear = bought(old, "D2.r02", 28, 28, tail("D2.r02.take1.fifth", false), g1.note);
    expect(b3885Guard(dear, row, 8, { change: "the letters", sent: C, before: B }).ok).toBe(true);
    expect(b3885Guard(dear, row, 9, { change: "the letters", sent: C, before: B }).why).toContain("36");
    const meter = (n: number) => bought(old, "A1.01", n, n);
    expect(b3885Guard(meter(26400 - 36 - 9), row, 9, { change: "the bracket", sent: B, before: A }).ok).toBe(true);
    expect(b3885Guard(meter(26400 - 36 - 8), row, 9, { change: "the bracket", sent: B, before: A }).why).toContain("26400");
  });
});

// The lead's mail B4173, Dec 8, 2026: "(3) ... With it read, buy in your order, one take each, the hums last. (4) A
// miss: a take that gives the sound twice with a silence of 0.3 s or more between may be cut to one by
// pipeline/sound/onesound.mjs at no call ... Any other miss is one take again with the second string. A third call
// for a row only with my word. ... (5) The hums ... Before one is bought, the check's rule for the kind". B4155 (3):
// "every row is bought once; a take again is bought only for a row whose first take misses the wordless check, in
// the list's order, until the cap." B4117: "The cap on the whole of the 29 is 700 credits (to 25,999)".
describe("a wordless row bought alone by the rule: the list's rows in its order, the first string once, the second once after a miss, no third, nothing over 25,999 (B4173 (3), (4))", () => {
  const R = REST9.b4173;
  const list = {
    rows: ["F1.05", "F1.06", "F1.15"],
    byId: {
      "F1.05": { sentAs: "[chuckles] Hmhm.", again: "[low] Hmhmhm.", sound: "a run" },
      "F1.06": { sentAs: "[pained] Ugh.", again: "[sour] Ugh.", sound: "one" },
      "F1.15": { sentAs: "[tuneless] Hmmhmmhmm.", again: "[idle] Hmmhmmhmm.", sound: "a hum", seconds: 3.53 as number | null },
    },
  };
  const unit = (key: string) => ({ key, held: [] }) as unknown as Unit;
  const tail = (stem: string, passed: boolean) => `kept ${stem}.wav; ${passed ? "checks passed" : "check not passed: a row with no word is not stop-start"}`;
  // F1.05's four takes of older rulings, each a miss
  const old = ["F1.05.take1", "F1.05.take1.remake", "F1.05.take1.third", "F1.05.take1.fourth"].reduce((rows, stem) => bought(rows, "F1.05", 19, 18, tail(stem, false)), [] as L[]);
  const hum = { ...R, humCheck: "humFaults" };
  it("the numbers are the lead's", () => {
    expect(R.rule).toContain("B4173");
    expect([R.tag, R.calls, R.budget]).toEqual(["B4173", 2, 25999]);
  });
  it("a row not in the list is refused; the list's first row goes first and sends its first string, kept as the next file of the row", () => {
    expect(b4173Guard(old, unit("F1.26"), 8, { list, sent: "[dry] Hah!" }).why).toContain("not a row");
    expect(b4173Guard(old, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).why).toContain("F1.05 goes first");
    expect(b4173Guard(old, unit("F1.05"), 8, { list, sent: "[low] Hmhmhm." }).why).toContain("first string");
    expect(b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm.", miss: "stop-start" }).why).toContain("no take of B4173");
    const g = b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." });
    expect(g.ok, g.why).toBe(true);
    expect(g.stem).toBe("F1.05.take1.fifth");
    expect(g.note).toContain("call 1 of at most 2");
    expect(g.note).toContain("[chuckles] Hmhm.");
    const open = bought(old, "F1.05", 8, 7, "kept F1.05.take1.fifth.wav", g.note);
    expect(b4173Guard(open, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).why).toContain("not measured");
    const one = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", true), g.note);
    const g2 = b4173Guard(one, unit("F1.06"), 6, { list, sent: "[pained] Ugh." });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.stem).toBe("F1.06.take1");
    expect(b4173Guard(one, unit("F1.05"), 8, { list, sent: "[low] Hmhmhm.", miss: "stop-start" }).why).toContain("passed");
  });
  it("a hum is not bought before the check holds the rule of its kind (B4173 (5))", () => {
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", true), b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." }).note);
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", true), b4173Guard(a, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).note);
    // the check stands since Dec 8, 2026, 4:20 PM MT (lib/noword.mjs, humFaults; its row is in tests/sound.noword.test.ts)
    expect(R.humCheck).toBe("humFaults");
    expect(b4173Guard(b, unit("F1.15"), 10, { list, sent: "[tuneless] Hmmhmmhmm.", rule: { ...R, humCheck: null } }).why).toContain("B4173 (5)");
    expect(b4173Guard(b, unit("F1.15"), 10, { list, sent: "[tuneless] Hmmhmmhmm.", rule: hum }).ok).toBe(true);
    // "the whole inside the row's length": a hum whose row has no length written is not bought, the check could only miss
    const noLength = { ...list, byId: { ...list.byId, "F1.15": { ...list.byId["F1.15"], seconds: null } } };
    expect(b4173Guard(b, unit("F1.15"), 10, { list: noLength, sent: "[tuneless] Hmmhmmhmm.", rule: hum }).why).toContain("no length written");
  });
  it("a take again: only after every row has its first take, only for a measured miss, with a reason, the second string, in the list's order; no third call", () => {
    const g1 = b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm.", rule: hum });
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", false), g1.note);
    expect(b4173Guard(a, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", miss: "stop-start", rule: hum }).why).toContain("every row is bought once");
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", false), b4173Guard(a, unit("F1.06"), 6, { list, sent: "[pained] Ugh.", rule: hum }).note);
    const c = bought(b, "F1.15", 10, 9, tail("F1.15.take1", true), b4173Guard(b, unit("F1.15"), 10, { list, sent: "[tuneless] Hmmhmmhmm.", rule: hum }).note);
    expect(b4173Guard(c, unit("F1.06"), 6, { list, sent: "[sour] Ugh.", miss: "stop-start", rule: hum }).why).toContain("F1.05 goes first");
    expect(b4173Guard(c, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", rule: hum }).why).toContain("--miss");
    expect(b4173Guard(c, unit("F1.05"), 6, { list, sent: "[chuckles] Hmhm.", miss: "stop-start", rule: hum }).why).toContain("second string");
    const g2 = b4173Guard(c, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", miss: "stop-start", rule: hum });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.stem).toBe("F1.05.take1.sixth");
    expect(g2.note).toContain("call 2 of at most 2");
    expect(g2.note).toContain("[low] Hmhmhm.");
  });
  it("a row with no older take has its take again as its remake; after it no third call, and a take cut to one sound at no call is not bought again (B4173 (4))", () => {
    const g1 = b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm.", rule: hum });
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", true), g1.note);
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", false), b4173Guard(a, unit("F1.06"), 6, { list, sent: "[pained] Ugh.", rule: hum }).note);
    const c = bought(b, "F1.15", 10, 9, tail("F1.15.take1", true), b4173Guard(b, unit("F1.15"), 10, { list, sent: "[tuneless] Hmmhmmhmm.", rule: hum }).note);
    const g2 = b4173Guard(c, unit("F1.06"), 6, { list, sent: "[sour] Ugh.", miss: "stop-start", rule: hum });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.stem).toBe("F1.06.take1.remake");
    expect(g2.note).toContain("call 2 of at most 2");
    const d = bought(c, "F1.06", 6, 6, tail("F1.06.take1.remake", false), g2.note);
    const g3 = b4173Guard(d, unit("F1.06"), 6, { list, sent: "[sour] Ugh.", miss: "stop-start", rule: hum });
    expect(g3.ok).toBe(false);
    expect(g3.why).toContain("third call");
    // a take cut to one sound at no call reads as passed, and is not bought again
    const cut = c.map((r) => (r.row_id === "F1.06" ? { ...r, note: `${r.note}; cut again with no call: checks passed` } : r));
    expect(b4173Guard(cut, unit("F1.06"), 6, { list, sent: "[sour] Ugh.", miss: "stop-start", rule: hum }).why).toContain("passed");
  });
  // The lead's mail B4192 (a), (c), Dec 8, 2026: "The two hums (F1.15, F1.40) wait for (5)'s rule in the check."
  // "A take again only with the second string, and only after a measured miss the cut cannot mend."
  it("a hum that may not be bought yet does not hold the other rows' takes again (B4192)", () => {
    const g1 = b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." });
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", false), g1.note);
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", true), b4173Guard(a, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).note);
    const wait = { ...R, humCheck: null };
    expect(b4173Guard(b, unit("F1.15"), 10, { list, sent: "[tuneless] Hmmhmmhmm.", rule: wait }).why).toContain("B4173 (5)");
    const g2 = b4173Guard(b, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", miss: "line (d)", rule: wait });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.stem).toBe("F1.05.take1.sixth");
    // with the kind's check named, the hum is a row as any other and is bought once first
    expect(b4173Guard(b, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", miss: "line (d)", rule: hum }).why).toContain("every row is bought once");
  });
  // The lead's mail B4243 (b), Dec 8, 2026: "One call more for F1.15 with the second string, [idle] Hmmhmmhmm., by the
  // guard's road. If it reads 3 notes or more, it ships as F1.15 in a commit of its own and F1.40 is bought, one call.
  // If under 3: no further call of a hum; both takes kept, none shipped".
  it("a hum that waits on another hum: F1.40 is not bought until F1.15 has a take that passed, and does not hold F1.15's take again (B4243 (b))", () => {
    const f140 = { sentAs: "[cheerful] Hmmhmmhmmhmm.", again: "[easy] Hmmhmmhmmhmm.", sound: "a hum", seconds: 4 as number | null };
    const two = { rows: [...list.rows, "F1.40"], byId: { ...list.byId, "F1.40": { ...f140, after: "F1.15" } } };
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", true), b4173Guard(old, unit("F1.05"), 8, { list: two, sent: "[chuckles] Hmhm." }).note);
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", true), b4173Guard(a, unit("F1.06"), 6, { list: two, sent: "[pained] Ugh." }).note);
    const c = bought(b, "F1.15", 10, 9, tail("F1.15.take1", false), b4173Guard(b, unit("F1.15"), 10, { list: two, sent: "[tuneless] Hmmhmmhmm.", rule: hum }).note);
    // F1.15's first take missed: F1.40 is refused, and it does not close F1.15's take again
    expect(b4173Guard(c, unit("F1.40"), 11, { list: two, sent: f140.sentAs, rule: hum }).why).toContain("B4243 (b)");
    const g = b4173Guard(c, unit("F1.15"), 8, { list: two, sent: "[idle] Hmmhmmhmm.", miss: "the hum rule: 2 notes, under 3", rule: hum });
    expect(g.ok, g.why).toBe(true);
    expect(g.note).toContain("call 2 of at most 2");
    // the take again a miss too: no further call of a hum
    const d = bought(c, "F1.15", 8, 7, tail(g.stem!, false), g.note);
    expect(b4173Guard(d, unit("F1.40"), 11, { list: two, sent: f140.sentAs, rule: hum }).why).toContain("B4243 (b)");
    expect(b4173Guard(d, unit("F1.15"), 8, { list: two, sent: "[idle] Hmmhmmhmm.", miss: "the hum rule", rule: hum }).why).toContain("third call");
    // the take again passed: F1.40 is open with its first string
    const e = bought(c, "F1.15", 8, 7, tail(g.stem!, true), g.note);
    const g40 = b4173Guard(e, unit("F1.40"), 11, { list: two, sent: f140.sentAs, rule: hum });
    expect(g40.ok, g40.why).toBe(true);
    expect(g40.stem).toBe("F1.40.take1");
    // a row that names no other waits on none: B4173 (3) as before, every row once before any take again
    const plain = { ...two, byId: { ...two.byId, "F1.40": f140 } };
    expect(b4173Guard(c, unit("F1.15"), 8, { list: plain, sent: "[idle] Hmmhmmhmm.", miss: "the hum rule", rule: hum }).why).toContain("every row is bought once");
    // the list itself names it
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { rows: { id: string; after?: string; afterBy?: string }[] };
    const row = file.rows.find((r) => r.id === "F1.40")!;
    expect(row.after).toBe("F1.15");
    expect(row.afterBy).toContain("B4243 (b)");
    expect(file.rows.filter((r) => r.after).map((r) => r.id)).toEqual(["F1.40"]);
  });
  // The lead's mail B4638 (3), Dec 8, 2026: "F1.01, a third try, inside the rule as it stands; (iv) is not lifted: at
  // most 2 calls, the stop 25,412. First call (c): one new one-word manner of your choosing ... Only if the check names
  // that take: a second call ... If both are named: F1.01 stays NOT MET by name and the stand-in stays."
  it("a call after a row's two only on the lead's word written on the row: its strings in their order, each after a measured miss, none past the word's stop, none after the last (B4638 (3))", () => {
    const word = { by: "the lead's mail B4638 (3), Dec 8, 2026", stop: 500, strings: ["[soft] Hmhmhm.", "[deep] Hmhmhm."] };
    const mk = (W: unknown) => ({ rows: list.rows, byId: { ...list.byId, "F1.05": { ...list.byId["F1.05"], onTheLeadsWord: W } } });
    const on = mk(word);
    const g1 = b4173Guard(old, unit("F1.05"), 8, { list: on, sent: "[chuckles] Hmhm." });
    expect(g1.onWord).toBeNull();
    const a = bought(old, "F1.05", 8, 7, tail("F1.05.take1.fifth", false), g1.note);
    const b = bought(a, "F1.06", 6, 6, tail("F1.06.take1", true), b4173Guard(a, unit("F1.06"), 6, { list: on, sent: "[pained] Ugh." }).note);
    const wait = { ...R, humCheck: null };
    const g2 = b4173Guard(b, unit("F1.05"), 6, { list: on, sent: "[low] Hmhmhm.", miss: "line (d)", rule: wait });
    expect(g2.ok, g2.why).toBe(true);
    expect(g2.onWord).toBeNull();
    expect(g2.note).toContain("call 2 of at most 2");
    // the row's two are both misses: with no word on the row, no third call, as before
    const c = bought(b, "F1.05", 6, 6, tail(g2.stem!, false), g2.note);
    expect(b4173Guard(c, unit("F1.05"), 6, { list, sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("third call for a row only with the lead's word");
    // with the word: string 1 of it, only with the miss named, only that string
    expect(b4173String(c, "F1.05", on.byId["F1.05"], true)).toBe("[soft] Hmhmhm.");
    expect(b4173String(c, "F1.05", on.byId["F1.05"], false)).toBe("[chuckles] Hmhm.");
    expect(b4173String(b, "F1.05", on.byId["F1.05"], true)).toBe("[low] Hmhmhm.");
    expect(b4173Guard(c, unit("F1.05"), 6, { list: on, sent: "[soft] Hmhmhm.", rule: wait }).why).toContain("--miss");
    expect(b4173Guard(c, unit("F1.05"), 6, { list: on, sent: "[deep] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("string 1 of the lead's word");
    expect(b4173Guard(c, unit("F1.05"), 6, { list: on, sent: "[low] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("string 1 of the lead's word");
    const g3 = b4173Guard(c, unit("F1.05"), 6, { list: on, sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait });
    expect(g3.ok, g3.why).toBe(true);
    expect(g3.onWord).toEqual({ call: 1, of: 2, stop: 500, by: word.by });
    expect(g3.call).toBe(3);
    expect(g3.stem).toBe("F1.05.take1.seventh");
    expect(g3.note).toContain("call 1 of at most 2 on the lead's word (the lead's mail B4638 (3), Dec 8, 2026), under its stop at 500");
    expect(g3.note).toContain("(sent as [soft] Hmhmhm.)");
    expect(g3.note).toContain("B4173");
    // the word's own stop: the ledger stands at 91 here, so a stop under it refuses, and a word with no stop refuses
    expect(b4173Guard(c, unit("F1.05"), 6, { list: mk({ ...word, stop: 96 }), sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("past the stop of the lead's word at 96");
    expect(b4173Guard(c, unit("F1.05"), 5, { list: mk({ ...word, stop: 96 }), sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait }).ok).toBe(true);
    expect(b4173Guard(c, unit("F1.05"), 6, { list: mk({ ...word, stop: undefined }), sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("no stop written");
    const big = { ...word, stop: 1000 };
    // not measured yet: no further call; passed: the row is not bought again
    const open = bought(c, "F1.05", 6, 6, "kept F1.05.take1.seventh.wav", g3.note);
    expect(b4173Guard(open, unit("F1.05"), 6, { list: mk(big), sent: "[deep] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("not measured");
    const won = bought(c, "F1.05", 6, 6, tail(g3.stem!, true), g3.note);
    expect(b4173Guard(won, unit("F1.05"), 6, { list: mk(big), sent: "[deep] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("passed its checks");
    // named again: string 2 of the word, the last; after it none
    const d = bought(c, "F1.05", 6, 6, tail(g3.stem!, false), g3.note);
    expect(b4173String(d, "F1.05", on.byId["F1.05"], true)).toBe("[deep] Hmhmhm.");
    expect(b4173Guard(d, unit("F1.05"), 6, { list: mk(big), sent: "[soft] Hmhmhm.", miss: "line (d)", rule: wait }).why).toContain("string 2 of the lead's word");
    const g4 = b4173Guard(d, unit("F1.05"), 6, { list: mk(big), sent: "[deep] Hmhmhm.", miss: "line (d)", rule: wait });
    expect(g4.ok, g4.why).toBe(true);
    expect(g4.onWord).toEqual({ call: 2, of: 2, stop: 1000, by: word.by });
    const e = bought(d, "F1.05", 6, 6, tail(g4.stem!, false), g4.note);
    const end = b4173Guard(e, unit("F1.05"), 6, { list: mk(big), sent: "[deep] Hmhmhm.", miss: "line (d)", rule: wait }).why;
    expect(end).toContain("and its 2 on the lead's word");
    expect(end).toContain("third call for a row only with the lead's word");
    // the list itself: F1.01 alone carries a word, the lead's own stop and at most 2 strings
    const file = JSON.parse(readFileSync(join(root, "pipeline/sound/rest/first.json"), "utf8")) as { rows: { id: string; onTheLeadsWord?: { by: string; stop: number; strings: string[] } }[] };
    const withWord = file.rows.filter((r) => r.onTheLeadsWord);
    for (const r of withWord) {
      expect(r.id).toBe("F1.01");
      expect(r.onTheLeadsWord!.by).toContain("B4638 (3)");
      expect(r.onTheLeadsWord!.stop).toBe(25412);
      expect(r.onTheLeadsWord!.strings.length).toBeGreaterThanOrEqual(1);
      expect(r.onTheLeadsWord!.strings.length).toBeLessThanOrEqual(2);
    }
  });
  it("a row's sixth take is read as its other later takes are: by the plan's state, by the take that is cut, and by the name of its file", () => {
    const rows = [
      ["F1.05.take1", `${REST9.reason}: take 1 of 1`],
      ["F1.05.take1.remake", `remake of take 1 of 1: x; ${REST9.reason}`],
      ["F1.05.take1.third", `third take of the row: x; ${REST9.reason}`],
      ["F1.05.take1.fourth", `fourth take of the row: x; ${REST9.reason}`],
    ].reduce((r, [stem, why]) => bought(r, "F1.05", 19, 18, tail(stem, false), why), [] as L[]);
    const g5 = b4173Guard(rows, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." });
    expect(g5.note).toMatch(/^fifth take of the row: /);
    const five = bought(rows, "F1.05", 8, 7, tail("F1.05.take1.fifth", false), g5.note);
    const b = bought(five, "F1.06", 6, 6, tail("F1.06.take1", true), b4173Guard(five, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).note);
    const g6 = b4173Guard(b, unit("F1.05"), 6, { list, sent: "[low] Hmhmhm.", miss: "line (d)", rule: { ...R, humCheck: null } });
    expect(g6.note).toMatch(/^sixth take of the row: /);
    const stems = ["F1.05.take1", "F1.05.take1.remake", "F1.05.take1.third", "F1.05.take1.fourth", "F1.05.take1.fifth", "F1.05.take1.sixth"];
    const missed = bought(b, "F1.05", 6, 6, tail("F1.05.take1.sixth", false), g6.note);
    const passed = bought(b, "F1.05", 6, 6, tail("F1.05.take1.sixth", true), g6.note);
    expect(unitState(b, "F1.05", "voice", 1).state).toBe("failed");
    expect(unitState(missed, "F1.05", "voice", 1).state).toBe("failed");
    expect(unitState(passed, "F1.05", "voice", 1).state).toBe("bought");
    expect(keptTake(stems, passed)).toBe("F1.05.take1.sixth");
    for (const x of ["third", "fourth", "fifth", "sixth", "seventh", "eighth"]) expect(keptFileId(`F1.05.take1.${x}.wav`), x).toBe("F1.05");
  });
  it("the cap of 25,999 on the whole ledger, and a charge more than 10 in 100 over its plan stops the buying", () => {
    const meter = (n: number) => bought(old, "A1.01", n, n);
    const spent = old.reduce((t, r) => t + Number(r.credits_charged), 0);
    expect(b4173Guard(meter(25999 - spent - 8), unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." }).ok).toBe(true);
    expect(b4173Guard(meter(25999 - spent - 7), unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." }).why).toContain("25999");
    const g1 = b4173Guard(old, unit("F1.05"), 8, { list, sent: "[chuckles] Hmhm." });
    const dear = bought(old, "F1.05", 8, 12, tail("F1.05.take1.fifth", true), g1.note);
    expect(b4173Guard(dear, unit("F1.06"), 6, { list, sent: "[pained] Ugh." }).why).toContain("B514");
  });
});
