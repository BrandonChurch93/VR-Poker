// The second takes bought now (the lead's mails B766 (1), B777 and B778, Dec 5, 2026). No call is made here. What is
// held: which units send a setting on their one second take, and that no other call sends one; that each such take
// carries its line of what is changed in what is sent and why; the lead's order; that the guard opens these second
// takes before the first pass is over, once; and the kit's rule of a line voiced alone whose one remake is not kept
// (kit/addenda/009, section 5): its first take ships, named to listen to first, not failed and not silent.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
// @ts-expect-error a plain module with no types
import { REST9, FIRST_SHIPS9, firstShips, restWalk, restSettings, secondWhySetting, secondWhyKit, secondNowOrder, rest9Guard, isRest9Row, kitRemakeOf, secondWhyKitNow, tagWordsHeard } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { planRow, closeRow } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { keptFileId, unitState, keptTake } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { hearing, readSameWords } from "../pipeline/sound/lib/words.mjs";
// @ts-expect-error a plain module with no types
import { measuredReasons } from "../pipeline/sound/listenfirst.mjs";

type L = Record<string, string>;
const SAME = "a line voiced alone is not heard with the same other word by both hearings";
const bought = (rows: L[], key: string, tail: string, why = `${REST9.reason}: take 1 of 1`): L[] => {
  const p = planRow(rows, { time_mt: "Dec 5, 2026, 1:00:00 AM MT", row_id: key, kind: "voice", model: "eleven_v4", seconds_or_characters: "20", planned_credits: "20", note: `${why}; one line alone` });
  return closeRow(p.rows, p.index, { charged: 20, accountRemaining: 1, note: tail });
};
const unit = (key: string, plays = 1, how = "line") => ({ key, how, ids: [key], keep: [key], characters: 40, credits: 20, plays, place: 0.1, perCredit: plays / 20, held: [] as string[], mostPlayed: key });
const verdict = /checks passed|check not passed/;

describe("the second takes bought now", () => {
  it("nine units send stability 1 on their one second take; a first take, a unit not listed and the kit's remakes send no settings", () => {
    expect(REST9.secondNow.keys).toEqual(["A3.01", "A8.03", "B1.04", "A2.03", "A5.24", "A6.53", "A6.60", "A9.29", "E2.03"]);
    expect(REST9.secondNow.kit.keys).toEqual(["rest.D2.m05", "rest.C10.m04", "A9.07", "E2.05", "A10.30"]);
    expect(REST9.secondNow.settings).toEqual({ stability: 1 });
    for (const key of REST9.secondNow.keys) {
      expect(restSettings(key, "why"), key).toEqual({ stability: 1 });
      expect(restSettings(key, null), key).toBeNull();
    }
    for (const key of [...REST9.secondNow.kit.keys, "A1.01", "rest.D2.m03", "A10.34"]) expect(restSettings(key, "why"), key).toBeNull();
    // The lead's mail B777 (2): "on no line whose bracket asks for feeling": E2.05 is not among the ten.
    // E2.05 ("then relishing it") and A9.07 ("hoping it holds") are not among them.
    expect(REST9.secondNow.keys).not.toContain("E2.05");
    expect(REST9.secondNow.keys).not.toContain("A9.07");
  });

  it("the why-line names what is changed in what is sent and why, and holds no verdict phrase and no semicolon", () => {
    const lines = [{ id: "A3.01", spoken: "Knock or bet." }];
    const w = secondWhySetting({ unit: unit("A3.01"), missed: `${SAME}; no cut passes`, lines }) as string;
    expect(w).toContain("what is changed in what is sent: settings.stability 1, where take 1 and every other voice call sent no settings");
    expect(w).toContain("why it answers the miss");
    expect(w).toContain("A3.01 Knock or bet.");
    expect(w).toContain("STATED by the service and UNKNOWN for this model");
    expect(w).not.toMatch(verdict);
    expect(w).not.toContain(";");
    for (const key of REST9.secondNow.kit.keys) {
      const k = secondWhyKit({ unit: unit(key), missed: "check not passed: words" }) as string;
      expect(k, key).toContain(REST9.secondNow.kit.why[key]);
      expect(k, key).not.toMatch(verdict);
      expect(k, key).not.toContain(";");
      expect(k, key).not.toMatch(/failed call|refused|thrown away|cut off/i);
    }
    // B778 (1): the two tags of the scene, before and after. B778 (3): no setting.
    expect(REST9.secondNow.kit.why["rest.D2.m05"]).toContain("'[flat, that's the whole answer]' and is '[flat, curt]'");
    expect(REST9.secondNow.kit.why["rest.D2.m05"]).toContain("'[flat, that was the name]' and is '[flat, matter-of-fact]'");
    expect(REST9.secondNow.kit.why["E2.05"]).toContain("as sent the first time, no setting");
  });

  it("the order: the ten by plays in a night, the most first, then the kit's remakes as the lead numbers them", () => {
    const units = [unit("E2.05", 9), unit("A9.29", 0.3), unit("rest.C10.m04", 5, "scene"), unit("A3.01", 6.4), unit("A10.30", 7), unit("A8.03", 5.4), unit("rest.D2.m05", 1, "scene"), unit("Z1.01", 99)];
    expect((secondNowOrder(units) as { key: string }[]).map((u) => u.key)).toEqual(["A3.01", "A8.03", "A9.29", "rest.D2.m05", "rest.C10.m04", "E2.05", "A10.30"]);
    expect((secondNowOrder([unit("A10.30"), unit("A9.07"), unit("E2.05")]) as { key: string }[]).map((u) => u.key)).toEqual(["A9.07", "E2.05", "A10.30"]);
  });

  it("the guard opens such a second take before the first pass is over, once, and only after a missed check", () => {
    const other = unit("Z1.01", 99);
    for (const key of [...REST9.secondNow.keys, ...REST9.secondNow.kit.keys]) {
      const u = unit(key);
      const one = bought([], key, `kept ${key}.take1.wav; check not passed: ${SAME}`);
      const g = rest9Guard(one, u, [other, u], 20, { second: "failed check, why" });
      expect(g.ok, key).toBe(true);
      expect(g.note, key).toMatch(/^remake of take 1 of 1: failed check, why; /);
      expect(g.note, key).toContain("before the first pass is over on the lead's word");
      expect(isRest9Row({ note: g.note }), key).toBe(true);
      expect(rest9Guard(bought(one, key, `kept ${key}.take1.remake.wav`, g.note), u, [other, u], 20, { second: "x" }).why, key).toContain("has had its one second take");
      expect(rest9Guard(bought([], key, "kept x.wav; checks passed"), u, [other, u], 20, { second: "x" }).why, key).toContain("missed no check");
      expect(rest9Guard(one, u, [other, u], 20, { second: "x", ceiling: 30 }).ok, key).toBe(false);
    }
    // A unit on neither list waits for the whole first pass, as before.
    const z = unit("A10.34");
    expect(rest9Guard(bought([], "A10.34", `kept x.wav; check not passed: ${SAME}`), z, [other, z], 20, { second: "x" }).why).toContain("the first pass is not over");
  });
});

describe("a line voiced alone whose one remake is not kept: the first take ships (kit/addenda/009, section 5; B777 (1))", () => {
  const key = "A3.01";
  const first = bought([], key, `kept ${key}.take1.wav; check not passed: ${SAME}`);
  const remakeWhy = `remake of take 1 of 1: failed check, why; ${REST9.reason}: the one second take`;

  it("the nine rows of the lead's mail, and the phrase written into the first take's row holds no verdict", () => {
    expect(FIRST_SHIPS9.keys).toEqual(["A3.01", "A8.03", "A9.07", "B1.04", "A2.03", "A5.24", "E2.03", "E2.05", "A10.30"]);
    expect(FIRST_SHIPS9.check).toBe(SAME);
    expect(FIRST_SHIPS9.says).not.toMatch(verdict);
    expect(FIRST_SHIPS9.says).not.toMatch(/failed call|refused|thrown away|cut off|\bkept [^\s;]+\.wav/i);
    expect(FIRST_SHIPS9.says).not.toContain(";");
  });

  it("not before the remake, not before it is measured, not if it passed; then yes, once", () => {
    expect(firstShips(first, key).why).toContain("the remake comes first");
    const unmeasured = bought(first, key, `kept ${key}.take1.remake.wav`, remakeWhy);
    expect(firstShips(unmeasured, key).why).toContain("not measured yet");
    const passed = bought(first, key, `kept ${key}.take1.remake.wav; checks passed`, remakeWhy);
    expect(firstShips(passed, key).why).toContain("the remake ships");
    const missed = bought(first, key, `kept ${key}.take1.remake.wav; check not passed: ${SAME}`, remakeWhy);
    const ok = firstShips(missed, key);
    expect(ok.ok).toBe(true);
    expect(ok.index).toBe(0);
    const done = missed.map((r, i) => (i === 0 ? { ...r, note: `${r.note}; ${FIRST_SHIPS9.says}; checks passed` } : r));
    expect(firstShips(done, key).ok).toBe(false);
  });

  it("only a row the lead names, and only a first take that missed the check of the same other word and no other", () => {
    const k = "A6.60";
    const rows = bought(bought([], k, `kept ${k}.take1.wav; check not passed: ${SAME}`), k, `kept ${k}.take1.remake.wav; check not passed: ${SAME}`, remakeWhy);
    expect(firstShips(rows, k).why).toContain("is not a row the lead's mail names");
    const two = bought(bought([], key, `kept ${key}.take1.wav; check not passed: ${SAME} + the cut's shape`), key, `kept ${key}.take1.remake.wav; check not passed: ${SAME}`, remakeWhy);
    expect(firstShips(two, key).why).toContain("not only the check of the same other word");
  });

  it("the listen-first list names a row made with the setting, and a first take shipped so, each with its reason", () => {
    const withSetting = measuredReasons({ id: "A3.01", of: REST9.of, made: "one line alone", madeWith: { rule: REST9.secondNow.rule, settings: { stability: 1 }, readBack: { stability: 1 }, same: true } }, "Knock or bet.", null) as string[];
    expect(withSetting).toHaveLength(1);
    expect(withSetting[0]).toContain("settings.stability 1 where every other voice call sent no settings");
    expect(withSetting[0]).toContain('{"stability":1}, the setting sent (MEASURED)');
    expect(withSetting[0]).toContain("UNKNOWN what the setting does");
    const unread = measuredReasons({ id: "A3.01", of: REST9.of, made: "one line alone", madeWith: { rule: REST9.secondNow.rule, settings: { stability: 1 }, readBack: null, same: null } }, "Knock or bet.", null) as string[];
    expect(unread[0]).toContain("UNKNOWN whether the setting was used");
    const firstTake = measuredReasons({ id: "A3.01", of: REST9.of, made: "one line alone", firstTakeShips: { rule: FIRST_SHIPS9.rule, heard: "A3.01: heard 'knock a bet'" } }, "Knock or bet.", null) as string[];
    expect(firstTake).toHaveLength(1);
    expect(firstTake[0]).toContain("its first take, shipped because its one remake was not kept");
    expect(firstTake[0]).toContain("not marked failed and not silent");
    expect(firstTake[0]).toContain("A3.01: heard 'knock a bet'");
    expect(measuredReasons({ id: "A1.01", of: REST9.of, made: "one line alone" }, "Ante up.", null)).toEqual([]);
  });
});

describe("a pair of the same words said, added on the lead's word (B778 (4))", () => {
  const { same, wordless } = readSameWords(JSON.parse(readFileSync("config/showcase.json", "utf8")));
  const hear = (spoken: string, heard: string) => hearing({ spoken, heard, same, syllables: wordless.syllables });

  it("'Damn it!' heard as 'dammit' is the row's words; without the pair it is not; another word still is another word", () => {
    expect(same.some((s: { said: string; heard: string; added: string }) => s.said === "damn it" && s.heard === "dammit" && s.added.includes("B778 (4)") && s.added.includes("A10.34"))).toBe(true);
    expect(hear("Damn it!", "DAMMIT!").pass).toBe(true);
    expect(hear("Damn it!", "Damn it!").pass).toBe(true);
    expect(hearing({ spoken: "Damn it!", heard: "DAMMIT!", same: [], syllables: wordless.syllables }).pass).toBe(false);
    expect(hear("Damn it!", "Darn it!").pass).toBe(false);
  });

  it("the row measured again with no call is the one the lead names, and the phrase written into its row holds no verdict", () => {
    expect(REST9.recheck.keys).toEqual(["A10.34", "E2.03", "C5.02"]);
    for (const says of [REST9.recheck.says, ...Object.values(REST9.recheck.saysOf as Record<string, string>)]) expect(says).not.toMatch(/checks passed|check not passed|failed call|refused|thrown away|cut off|;/);
  });

  it("'Ohh! Man down!' heard as 'Oh, man down!' is the row's words on the lead's word (B827 (4)); 'Aw' for 'Oh' is not", () => {
    expect(same.some((s: { said: string; heard: string; added: string }) => s.said === "ohh" && s.heard === "oh" && s.added.includes("B827 (4)") && s.added.includes("C5.02"))).toBe(true);
    expect(hear("Ohh! Man down!", "Oh, man down!").pass).toBe(true);
    expect(hearing({ spoken: "Ohh! Man down!", heard: "Oh, man down!", same: same.filter((s: { said: string }) => s.said !== "ohh"), syllables: wordless.syllables }).pass).toBe(false);
    expect(hear("Ohh! Man down!", "Aw, man down!").pass).toBe(false);
    expect(hear("Oh, come on.", "Aw, come on.").pass).toBe(false);
    expect(same.some((s: { said: string; heard: string }) => /^(aw|a|race)$/.test(s.said) || /^(aw|of|raise)$/.test(s.heard))).toBe(false);
  });

  it("'Pair.' heard as 'pear' is the row's word on the lead's word (B927 (1)), in every row; 'pair' heard as any other word is not", () => {
    expect(same.some((s: { said: string; heard: string; added: string }) => s.said === "pair" && s.heard === "pear" && s.added.includes("B927 (1)") && s.added.includes("A9.07"))).toBe(true);
    for (const heard of ["Pear", "Pear.", "PEAR", "Pair.", "PAIR"]) expect(hear("Pair.", heard).pass).toBe(true);
    expect(hear("Pair of sevens.", "Pear of sevens.").pass).toBe(true);
    expect(hearing({ spoken: "Pair.", heard: "Pear.", same: same.filter((s: { said: string }) => s.said !== "pair"), syllables: wordless.syllables }).pass).toBe(false);
    for (const heard of ["Huh.", "Bear.", "Hair.", "Pare.", "Per.", "Peer.", "Prayer.", "Pears.", "Pairs.", "Paired.", "Pay.", "Air.", "Fair.", "Care.", "Spare.", ""]) expect(hear("Pair.", heard).pass).toBe(false);
    // The word twice is still the word twice, in either spelling: the pair makes no second word pass.
    expect(hear("Pair.", "Pear. Pear.").pass).toBe(false);
    expect(hear("Pair.", "Pair. Pear.").pass).toBe(false);
    // No other row's word turns into this one: the pair is read one way, the row's "pair" heard as "pear".
    expect(same.filter((s: { said: string; heard: string }) => s.said === "pair" || s.heard === "pear").length).toBe(1);
  });

  it("a second take cut at its silence in a shipped first take's place is named so, and no longer as a first take that ships (B827 (9), B927 (1))", () => {
    const cut = JSON.parse(readFileSync("audio/voice/cuts/A9.07.json", "utf8"));
    expect(cut.take).toBe("A9.07.take1.remake");
    expect(cut.firstTakeShips).toBeUndefined();
    expect(cut.halves).toMatchObject({ kept: "second", lettersLieIn: "second", takeBefore: "A9.07.take1" });
    expect(cut.secondTakeCut.rule).toContain("B927 (1)");
    expect(cut.secondTakeCut.firstTake).toContain('heard "Huh."');
    for (const h of Object.values(cut.halves.heard.second as Record<string, string>)) expect(hear("Pair.", h).pass).toBe(true);
    const reasons = measuredReasons(cut, "Pair.", null) as string[];
    expect(reasons.filter((r) => r.startsWith("its one second take, cut at its measured silence at no call")).length).toBe(1);
    expect(reasons.some((r) => r.startsWith("its first take, shipped"))).toBe(false);
    expect(reasons.join(" ")).toContain("UNKNOWN to the build which word is said");
    // A first take that still ships keeps its own reason.
    expect((measuredReasons({ id: "A8.03", of: REST9.of, made: "one line alone", firstTakeShips: { rule: FIRST_SHIPS9.rule, heard: "x" } }, "Three.", null) as string[]).some((r) => r.startsWith("its first take, shipped"))).toBe(true);
  });

  it("'in to fold' heard as 'into fold' is the row's words on the lead's word (B801 (1)); 'in the fold' is not", () => {
    expect(same.some((s: { said: string; heard: string; added: string }) => s.said === "in to" && s.heard === "into" && s.added.includes("B801 (1)") && s.added.includes("E2.03"))).toBe(true);
    const row = "There's a bet. One stack to call, two to raise. Or toss your cards in to fold.";
    expect(hear(row, "There's a bet. One stack to call, two to raise, or toss your cards into fold.").pass).toBe(true);
    expect(hear(row, "There's a bet. One stack to call, two to raise, or toss your cards in the fold.").pass).toBe(false);
  });
});

describe("the kit's remake right after a miss (the lead's mail B827 (2)), and a tag's word heard (B869 (2))", () => {
  const note = (says: string, more = "") => `${more}${REST9.reason}: take 1 of 1; kept X.take1.wav; ${says}`;
  const row = (id: string, n: string, charged = 10) => ({ row_id: id, kind: "voice", planned_credits: String(charged), credits_charged: String(charged), note: n });
  const old = Array.from({ length: REST9.kitRemake.afterRows }, (_, i) => row(`old.${i}`, note("checks passed")));

  it("a unit bought after B827 that missed has its one remake at once; one bought before it has not, but the owed one has; the three cues alone have none", () => {
    const missed = note("check not passed: a line voiced alone is not heard with the same other word by both hearings");
    expect(kitRemakeOf([...old, row("B8.10", missed)], unit("B8.10")).ok).toBe(true);
    expect(kitRemakeOf([row("B8.10", missed), ...old], unit("B8.10")).ok).toBe(false);
    expect(kitRemakeOf([row("B7.17", missed), ...old], unit("B7.17")).ok).toBe(true);
    expect(kitRemakeOf([...old, row("B8.10", note("checks passed"))], unit("B8.10")).ok).toBe(false);
    expect(kitRemakeOf([...old, row("B8.10", missed), row("B8.10", `remake of take 1 of 1: x; ${missed}`)], unit("B8.10")).ok).toBe(false);
    for (const cue of REST9.kitRemake.none) expect(kitRemakeOf([...old, row(cue, missed)], unit(cue)).why).toContain("no remake");
    expect(REST9.kitRemake.none).toEqual(["C10.r01"]);
    // The lead's mail B937 (3): the two cues bought alone that missed have one second take each, and no third.
    expect(REST9.kitRemake.cuesOnWord.ids).toEqual(["B2.r01", "D2.r02"]);
    for (const cue of REST9.kitRemake.cuesOnWord.ids) {
      expect(kitRemakeOf([...old, row(cue, missed)], unit(cue)).ok).toBe(true);
      expect(kitRemakeOf([...old, row(cue, note("checks passed"))], unit(cue)).ok).toBe(false);
      expect(kitRemakeOf([...old, row(cue, missed), row(cue, `remake of take 1 of 1: x; ${missed}`)], unit(cue)).ok).toBe(false);
      const why = secondWhyKitNow({ unit: { ...unit(cue), first: 0 }, missed: "check not passed: stop-start" }) as string;
      expect(why).toContain("B937 (3)");
      expect(why).toContain("nothing is changed in what is sent");
      expect(why).not.toMatch(/;|checks? (not )?passed/);
    }
    expect(secondWhyKitNow({ unit: { ...unit("F1.18"), first: 0 }, missed: "x" })).not.toContain("B937 (3)");
    // The guard takes it as a second take while first takes are still to come.
    const u = unit("B8.10");
    const g = rest9Guard([...old, row("B8.10", missed)], u, [u, unit("B9.01")], 10, { second: "failed check" });
    expect(g.ok).toBe(true);
    expect(g.note).toContain("the kit's remake at once after the miss");
    expect(rest9Guard([row("B8.10", missed), ...old], u, [u, unit("B9.01")], 10, { second: "failed check" }).ok).toBe(false);
  });

  it("F1.26 alone has one third take, with other words, after its take and its remake; no fourth; no other row has one (B953 (2), B979 (3))", () => {
    const missed = note("check not passed: a row with no word is not stop-start");
    const u = { ...unit("F1.26"), first: 0 };
    const two = [...old, row("F1.26", missed), row("F1.26", `remake of take 1 of 1: x; ${missed}`)];
    expect(REST9.thirdOnTheLeadsWord.keys).toEqual(["F1.26"]);
    expect(REST9.thirdOnTheLeadsWord.sentAs).toEqual({ "F1.26": "[dry] Hah!" });
    const g = rest9Guard(two, u, [u], 5, { third: "the bracket worded so that one sound is asked" });
    expect(g.ok).toBe(true);
    expect(g.note).toMatch(/^third take of the row: the bracket worded so that one sound is asked; /);
    expect(g.note).toContain("B953 (2)");
    expect(g.note).toContain(REST9.reason);
    expect(isRest9Row({ note: g.note })).toBe(true);
    // Not before its remake; not a second time; not for another row; not together with a second take or a retry.
    expect(rest9Guard([...old, row("F1.26", missed)], u, [u], 5, { third: "x" }).why).toContain("has not had its second take");
    expect(rest9Guard([...two, row("F1.26", `third take of the row: x; ${missed}`)], u, [u], 5, { third: "x" }).why).toContain("has had its one third take: no fourth is bought");
    const other = { ...unit("F1.25"), first: 0 };
    const otherTwo = [...old, row("F1.25", missed), row("F1.25", `remake of take 1 of 1: x; ${missed}`)];
    expect(rest9Guard(otherTwo, other, [other], 5, { third: "x" }).why).toContain("is not a row the lead gave a third take");
    expect(rest9Guard(two, u, [u], 5, { third: "x", second: "y" }).ok).toBe(false);
    // The ceiling holds for it as for every call.
    expect(rest9Guard(two, u, [u], 5, { third: "x", ceiling: 3 }).ok).toBe(false);
    // The take's file has its own name, and the ledger's row of a kept file is still found by that name.
    expect(keptFileId("F1.26.take1.third.wav")).toBe("F1.26");
    expect(keptFileId("F1.26.take1.third.json")).toBe("F1.26");
    expect(keptFileId("F1.26.take1.remake.wav")).toBe("F1.26");
  });

  it("the ship reads a row whose take and remake missed and whose one third take passed as bought; a third that missed as failed (B979 (3))", () => {
    const missed = "check not passed: a row with no word is not stop-start";
    const led = (n: string) => ({ row_id: "F1.26", kind: "voice", planned_credits: "5", credits_charged: "5", note: n });
    const take = led(`${REST9.reason}: take 1 of 1; kept F1.26.take1.wav; ${missed}`);
    const remake = led(`remake of take 1 of 1: x; ${REST9.reason}; kept F1.26.take1.remake.wav; ${missed}`);
    const third = (says: string) => led(`third take of the row: other words; ${REST9.reason}: one third take with other words, on the lead's word; kept F1.26.take1.third.wav; ${says}`);
    expect(unitState([take, remake], "F1.26", "voice", 1).state).toBe("failed");
    expect(unitState([take, remake, third("checks passed")], "F1.26", "voice", 1).state).toBe("bought");
    const bad = unitState([take, remake, third(missed)], "F1.26", "voice", 1);
    expect(bad.state).toBe("failed");
    expect(bad.why).toContain("third take");
    expect(unitState([take, remake, third("checks passed")], "F1.26", "voice", 1).calls).toBe(3);
    // Which take's file is cut and shipped: the one the ledger says passed.
    expect(keptTake(["F1.26.take1", "F1.26.take1.remake", "F1.26.take1.third"], [take, remake, third("checks passed")])).toBe("F1.26.take1.third");
  });

  it("the why-line holds no verdict phrase and no semicolon, and says what the remake is", () => {
    for (const u of [unit("B8.10"), { ...unit("rest.D1.m14"), how: "scene" }, { ...unit("F1.18"), first: 8 }]) {
      const why = secondWhyKitNow({ unit: u, missed: "the words heard; check not passed" });
      expect(why).not.toMatch(/checks passed|check not passed|;/);
      expect(why).toContain("no third take");
    }
    expect(secondWhyKitNow({ unit: { ...unit("rest.D1.m14"), how: "scene" }, missed: "x" })).toContain("the whole scene");
    expect(secondWhyKitNow({ unit: unit("B8.10"), missed: "x" })).toContain("a line voiced alone");
  });

  it("a tag's word heard in a take is named; a word the row itself says, or a short joining word, is not", () => {
    expect(tagWordsHeard({ tags: ["[flat, deadpan]", "[flat, feeding him the line]"], spoken: ["Big."], heard: ["Flat. Big."] })).toEqual(["flat"]);
    expect(tagWordsHeard({ tags: ["[stern, then soft]"], spoken: ["Those are for paying customers. Go ahead."], heard: ["Those are for paying customers. Then go ahead."] })).toEqual([]);
    expect(tagWordsHeard({ tags: ["[gentle, final, kind]"], spoken: ["What kind?"], heard: ["What kind?"] })).toEqual([]);
    expect(tagWordsHeard({ tags: ["[hopeful, resigned]", "[hopeful, knows the answer]"], spoken: ["Any chance?"], heard: ["Any chance? Knows the answer."] })).toEqual(["knows", "answer"]);
  });
});

describe("the rows whose tag holds a clause wait for the lead's shorter tag (B801 (3))", () => {
  it("33 rows are named, and a unit that keeps one is held: the guard refuses it and the walk passes it by", () => {
    expect(REST9.tagHeld.ids).toHaveLength(33);
    expect(new Set(REST9.tagHeld.ids).size).toBe(33);
    const lines = (JSON.parse(readFileSync("script/lines.json", "utf8")) as { lines?: { id: string; tag?: string }[] });
    const all = (Array.isArray(lines) ? lines : lines.lines) as { id: string; tag?: string }[];
    for (const id of REST9.tagHeld.ids) expect(all.some((l) => l.id === id && typeof l.tag === "string" && l.tag.length > 0)).toBe(true);
    const held = { ...unit("C15.04"), held: [`C15.04: the tag holds a clause (${REST9.tagHeld.rule})`] };
    const free = unit("B7.17", 0.5);
    expect(restWalk([held, free], REST9.ceiling, 0).buy.map((u: { key: string }) => u.key)).toEqual(["B7.17"]);
    expect(rest9Guard([], held, [held, free], 20).ok).toBe(false);
  });

  it("each of the 33 has its shorter tag in the script: four words or fewer, no verb of the word list, `tag` and `v4` only (B827 (3), B846 (3))", () => {
    const shorter = JSON.parse(readFileSync("pipeline/sound/rest/shorter-tags.json", "utf8")) as { rule: string; rows: { id: string; before: string; after: string; v4Before: string; v4After: string }[] };
    expect(shorter.rule).toContain("B827 (3)");
    expect(shorter.rows.map((r) => r.id).sort()).toEqual([...REST9.tagHeld.ids].sort());
    const all = JSON.parse(readFileSync("script/lines.json", "utf8")) as { id: string; tag: string; v4: string; spoken: string; how: string }[];
    const VERB = /\b(is|was|are|were|be|been|has|have|had|do|does|did|will|would|can|could|should|won't|can't|don't|doesn't|didn't|isn't|wasn't|knows|means|wants|thinks|says|holds|gets|got|goes|went|makes|made|takes|took|gives|gave|sees|saw|loves|hates|needs|feels|likes|cares|wins|won|lost|loses)\b|\b\w+'(s|re|m|ll|d|ve)\b|n't\b/i;
    const words = (t: string) => t.replace(/[\[\]]/g, "").split(/[^A-Za-z'-]+/).filter(Boolean);
    for (const r of shorter.rows) {
      const row = all.find((l) => l.id === r.id)!;
      expect(row.tag, r.id).toBe(r.after);
      expect(row.v4, r.id).toBe(r.v4After);
      expect(/^\[[^\]]+\]$/.test(r.after), r.id).toBe(true);
      expect(words(r.after).length, r.id).toBeLessThanOrEqual(4);
      expect(VERB.test(r.after), r.id).toBe(false);
      expect(words(r.before).length > 4 || VERB.test(r.before), r.id).toBe(true);
      // Only the tag moved inside `v4`: what follows it is what followed the old one, and outside its brackets it is the row's spoken words.
      expect(r.v4After.slice(r.after.length), r.id).toBe(r.v4Before.slice(r.before.length));
      expect(r.v4After.replace(/\[[^\]]*\]\s*/g, "").trim(), r.id).toBe(row.spoken);
      // `how` is the script's direction and stands as it was: the old tag was that direction in brackets.
      expect(`[${row.how}]`, r.id).toBe(r.before);
    }
  });
});
