// The line functions of the gates of Phases 3 to 8 (tools/lib/gate3.mjs): each must be able to fail, must never
// say PASS for a thing nobody measured, and must read the kit's own words.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain .mjs helper with no types
import * as g from "../tools/lib/gate3.mjs";

type Line = { status: "pass" | "fail" | "none"; detail: string };
const cfg = { export: { files: { unitStill: "VR Poker - <Unit> Beside Its Picture <NN> - <Resolution>", previewWholeHand: "VR Poker - Preview <NN> - One Whole Hand - <Resolution>" } } };

describe("gate3: authorization is independent of the historical planning ceiling", () => {
  const report = (credits: number, limit = 25000, exit = 0) => ({
    exit, out: `Ledger: 842 rows, ${credits} of ${limit} credits, 628 kept files.\nThe ledger adds up.\n`,
  });
  it("reports the excess even if the ledger adds up", () => {
    const line: Line = g.creditLimitLine(report(25407), 25000);
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("407 over.");
    expect(g.creditLimitLine(report(25000), 25000).status).toBe("pass");
  });
  it("rejects historical or missing authority, a failed check, and missing output", () => {
    expect(g.creditLimitLine(report(25407, 26400), 25000).status).toBe("fail");
    expect(g.creditLimitLine(report(24000), undefined).status).toBe("fail");
    expect(g.creditLimitLine(report(24000, 25000, 1), 25000).status).toBe("fail");
    expect(g.creditLimitLine({ exit: 0, out: "" }, 25000).status).toBe("fail");
  });
});

describe("gate3: asked-for files by their names in export.files", () => {
  it("a name pattern takes any number and any resolution, and only the unit asked for", () => {
    const re: RegExp = g.namePattern(cfg.export.files.unitStill, { Unit: "Sal" });
    expect(re.test("VR Poker - Sal Beside Its Picture 03 - 1920x1080")).toBe(true);
    expect(re.test("VR Poker - Vince Beside Its Picture 03 - 1920x1080")).toBe(false);
    expect(re.test("VR Poker - Sal Beside Its Picture - 1920x1080")).toBe(false);
  });
  it("a file that is not tracked under that name fails, and a record beside a file is not the file", () => {
    const none: Line = g.keptLine(["out/x/VR Poker - Preview 01 - One Whole Hand - 1280x720.mp4.record.json"], cfg, "previewWholeHand");
    expect(none.status).toBe("fail");
    expect(none.detail).toContain("One Whole Hand");
    const ok: Line = g.keptLine(["out/x/VR Poker - Preview 01 - One Whole Hand - 1280x720.mp4"], cfg, "previewWholeHand");
    expect(ok.status).toBe("pass");
    expect((g.keptLine([], cfg, "noSuchName") as Line).status).toBe("fail");
  });
  it("the last preview of a whole hand: seven lines by the kit's words; none tracked fails each, and a phone is never PASS", () => {
    type Row = [string, Line];
    const none: Row[] = g.previewCheckLines([], cfg, () => []);
    expect(none.length).toBe(7);
    expect(none.every(([, r]) => r.status === "fail")).toBe(true);
    expect(none.map(([n]) => n)).toContain("the last preview of a whole hand: frames equal length times rate");
    expect(none.map(([n]) => n)).toContain("the last preview of a whole hand: the mixed sound of its take");
    const names = none.map(([n]) => n.replace("the last preview of a whole hand: ", ""));
    const two = ["out/x/VR Poker - Preview 01 - One Whole Hand - 1280x720.mp4", "out/x/VR Poker - Preview 02 - One Whole Hand - 1280x720.mp4"];
    const seen: string[] = [];
    const read: Row[] = g.previewCheckLines(two, cfg, (f: string) => {
      seen.push(f);
      return names.map((name) => ({ name, state: name === "plays on a phone" ? "NOT MEASURED" : name === "captions on" ? "FAIL" : "PASS", words: "w" }));
    });
    expect(seen).toEqual([two[1]]);
    expect(read.map(([, r]) => r.status)).toEqual(["pass", "pass", "none", "fail", "pass", "pass", "pass"]);
    const lost: Row[] = g.previewCheckLines(two, cfg, () => names.slice(1).map((name) => ({ name, state: "PASS", words: "w" })));
    expect(lost[0][1].status).toBe("fail");
    const broke: Row[] = g.previewCheckLines(two, cfg, () => {
      throw new Error("no such file");
    });
    expect(broke.every(([, r]) => r.status === "fail" && /not read: no such file/.test(r.detail))).toBe(true);
  });
  it("a comparison image for every key: a key with no record, or a record whose picture is not tracked, fails", () => {
    const records = [
      { file: "out/a/v1.png.record.json", json: { tool: "compare", key: "V1" } },
      { file: "out/a/t.png.record.json", json: { from: { key: "T" } } },
    ];
    const tracked = ["out/a/v1.png", "out/a/v1.png.record.json", "out/a/t.png.record.json"];
    const line: Line = g.comparisonLine(["V1", "T", "H3"], records, tracked);
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("1 of 3");
    expect(line.detail).toContain("T, H3");
    expect((g.comparisonLine(["V1"], records, tracked) as Line).status).toBe("pass");
    expect((g.comparisonLine([], records, tracked) as Line).status).toBe("fail");
  });
});

describe("gate3: the records of the log", () => {
  it('"Look lock" fails while the section says it is not yet written, and while a recipe is missing', () => {
    const begun = "## Look lock\n\nBegun Dec 2. Not yet written: the settings, the recipes.\n\n## Next\n";
    expect((g.lookLockLine(begun) as Line).status).toBe("fail");
    expect((g.lookLockLine("## Status\n\nx\n") as Line).status).toBe("fail");
    const most = "## Look lock\n\nsettings; what worked and its cost; the starting head; the mouth route; the step rates; clay, cloth, hair, eyes, the lamp's light.\n";
    const line: Line = g.lookLockLine(most);
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("smoke");
    expect((g.lookLockLine(most.replace("light.", "light and the smoke.")) as Line).status).toBe("pass");
  });
  it("a score by eye is never PASS: missing it fails, written it is NOT MEASURED", () => {
    expect((g.scoreLine("## sal\n\nnone\n\n## room\n", "sal") as Line).status).toBe("fail");
    expect((g.scoreLine("## room\n\nnone\n", "sal") as Line).status).toBe("fail");
    const written: Line = g.scoreLine("## sal\n\n- Score: 6, clear (round 3)\n\n## room\n\nnone\n", "sal");
    expect(written.status).toBe("none");
    expect((g.scoreLine("## sal\n\n- Score: 6\n\n## room\n\nnone\n", "room") as Line).status).toBe("fail");
  });
  it("final scores: a unit with no number and state fails; all written is NOT MEASURED, never PASS", () => {
    const none = "## Final scores\n\nnone\n\n## QA results\n";
    expect((g.finalScoresLine(none, ["sal", "room"]) as Line).status).toBe("fail");
    const one = "## Final scores\n\n| `sal` | 6 | clear |\n\n## QA results\n";
    expect((g.finalScoresLine(one, ["sal", "room"]) as Line).detail).toContain("room");
    const both = "## Final scores\n\n| `sal` | 6 | clear |\n| `room` | 5 | parked |\n\n## QA results\n";
    expect((g.finalScoresLine(both, ["sal", "room"]) as Line).status).toBe("none");
  });
  it("gauntlet evidence: nothing written fails, and a row with no result fails", () => {
    expect((g.gauntletLine("## QA results\n\nnone\n\n## X\n", [1, 2]) as Line).status).toBe("fail");
    const part = "## QA results\n\n| 1 | the rules | PASS | report |\n\n## X\n";
    const line: Line = g.gauntletLine(part, [1, 2]);
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("2");
    expect((g.gauntletLine(part + "", [1]) as Line).status).toBe("pass");
    expect(g.gauntletRows("| 1 | a |\n| 2 | b |\n| x | c |\n| 2 | again |")).toEqual([1, 2]);
  });
  it("the register: a stand-in row fails", () => {
    expect((g.registerLine({ rows: [{ id: "a", state: "built" }, { id: "b", state: "stand-in" }] }) as Line).status).toBe("fail");
    expect((g.registerLine({ rows: [{ id: "a", state: "built" }, { id: "b", state: "fallback" }] }) as Line).status).toBe("pass");
    expect((g.registerLine({ rows: [] }) as Line).status).toBe("fail");
  });
});

describe("gate3: the measures", () => {
  it("a faces row that was NOT RUN is NOT MEASURED, a FAIL fails", () => {
    const rows = g.facesRows("PASS    every row has a file: 657 of 657 rows\nNOT RUN every shape of Sal's files exists on Sal's head: not built\nFAIL    closures reached: 0.9 (min 0.98)\nfaces check: FAIL\n");
    expect(rows.map((r: { state: string }) => r.state)).toEqual(["PASS", "NOT RUN", "FAIL"]);
    expect((g.facesRowLine(rows[0]) as Line).status).toBe("pass");
    expect((g.facesRowLine(rows[1]) as Line).status).toBe("none");
    expect((g.facesRowLine(rows[2]) as Line).status).toBe("fail");
    expect(g.facesRowName(rows[1])).toBe("every shape of Sal's files exists on Sal's head");
  });
  it("a check carried by named tests: no such test fails, a failed one fails, a skipped one is NOT MEASURED", () => {
    const tests = [
      { file: "a", name: "the lids close", status: "passed" },
      { file: "a", name: "the lids stay", status: "skipped" },
      { file: "a", name: "the jaw", status: "failed" },
    ];
    expect((g.namedLine(tests, /no such/) as Line).status).toBe("fail");
    expect((g.namedLine(tests, /jaw/) as Line).status).toBe("fail");
    expect((g.namedLine(tests, /lids/) as Line).status).toBe("none");
    expect((g.namedLine(tests, /lids close/) as Line).status).toBe("pass");
    expect(g.testsOf({ testResults: [{ name: "/r/tests/a.test.ts", assertionResults: [{ fullName: "x y", status: "passed" }] }] }, "/r")).toEqual([{ file: "tests/a.test.ts", name: "x y", status: "passed" }]);
  });
  it("a core grip: not measured is NOT MEASURED, a miss fails, and a grip with no row is not PASS", () => {
    const record = { grips: [
      { grip: "roll", measured: true, pass: true, why: [], numbers: { ticksHeld: 144, deepestMm: 0, thumbFromSeatMm: 4, blendTicks: 6, restFromAimMm: 0 } },
      { grip: "dice", measured: true, pass: false, why: ['held in the grip "pinch", not in its core grip "dice"'], numbers: {} },
      { grip: "lamp chain", measured: false, pass: false, why: ["no thing"], numbers: {} },
    ] };
    expect((g.gripLine(record, "roll") as Line).status).toBe("pass");
    expect((g.gripLine(record, "dice") as Line).status).toBe("fail");
    expect((g.gripLine(record, "lamp chain") as Line).status).toBe("none");
    expect((g.gripLine(record, "cigar") as Line).status).toBe("none");
    expect((g.gripLine(null, "roll") as Line).status).toBe("none");
  });
  it("a claimed pass cannot replace five real leaves, a released handle, or the checks along the reach", () => {
    const shared = { ticks: 350, ticksHeld: 100, deepestMm: 1.25, thumbFromSeatMm: 0.25, blendTicks: 6, restFromAimMm: 0, headClearMm: 100, handsClearMm: 12, underFeltMm: 0 };
    const fan = { ...shared, heldIn: "card fan", cardsMeasured: 500, ticksRaised: 60, cardsReturned: 5, padGapMm: 7.25, seatGapMm: 0, lagAfterMm: 0 };
    const lamp = { ...shared, heldIn: "lamp chain", pulls: 1, pullMm: 55, released: true, indexGapMm: 0, gripErrorMm: 0, pending: "unchanged" };
    for (const n of [fan, lamp]) {
      const read = (changed: object) => g.gripLine({ grips: [{ grip: n.heldIn, measured: true, pass: true, why: [], numbers: { ...n, ...changed } }] }, n.heldIn).status;
      expect(read({})).toBe("pass");
      expect(read({ deepestMm: -0.02, underFeltMm: -2 })).toBe("pass");
      const distances = n === fan ? ["lagAfterMm", "padGapMm", "seatGapMm"] : ["indexGapMm", "gripErrorMm", "pullMm"];
      for (const key of ["thumbFromSeatMm", "restFromAimMm", ...distances])
        expect(read({ [key]: -0.001 })).toBe("fail");
      for (const changed of [{ ticksHeld: 0 }, { ticksHeld: "100" }, { blendTicks: 8 }, { deepestMm: 4.001 }, { thumbFromSeatMm: 8.1 }, { restFromAimMm: null }, { handsClearMm: -0.002 }, { headClearMm: 0 }, { underFeltMm: 1 }])
        expect(read(changed)).toBe("fail");
      const bad = n === fan
        ? [{ cardsMeasured: 499 }, { cardsReturned: 4 }, { ticksRaised: 101 }, { ticksRaised: 59 }, { lagAfterMm: 3 }, { padGapMm: NaN }, { seatGapMm: 9 }]
        : [{ pulls: 2 }, { pullMm: 0 }, { released: false }, { pending: "changed" }, { indexGapMm: 2 }, { gripErrorMm: 1 }];
      for (const changed of bad) expect(read(changed)).toBe("fail");
    }
  });
  it("the whole night: not ended, stuck, a wrong card count, cards never counted, a line twice, lines never read or a missing seed is not PASS", () => {
    const night = { seed: 1, mode: "capture", ended: true, ticks: 90000, reason: "bust", handsPlayed: 17, stuck: false, longestQuietTicks: 700, cardsWrong: null, cardsWrongAtTick: null, cardTicks: 80000, linesSaid: 400, linesTwice: [], threw: null };
    expect((g.nightLine({ timed: "the list read", nights: [night] }, [1], "capture") as Line).status).toBe("pass");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, ended: false }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, stuck: true }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, cardsWrong: "51 cards", cardsWrongAtTick: 9 }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, cardTicks: 0 }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, linesTwice: ["the once line B1.04 twice in the night at tick 700"] }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, linesSaid: 0 }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [{ ...night, linesTwice: undefined }] }, [1], "capture") as Line).status).toBe("fail");
    expect((g.nightLine({ timed: "the list read", nights: [night] }, [1, 2], "capture") as Line).status).toBe("none");
    expect((g.nightLine({ timed: "the list read", nights: [night] }, [1], "autopilot") as Line).status).toBe("none");
    expect((g.nightLine(null, [1], "capture") as Line).status).toBe("none");
  });
  it("the whole night is the page's: a night of silent lengths, or one that does not say how its lines were timed, is NOT MEASURED", () => {
    const night = { seed: 1, mode: "capture", ended: true, ticks: 90000, reason: "bust", handsPlayed: 17, stuck: false, longestQuietTicks: 700, cardsWrong: null, cardsWrongAtTick: null, cardTicks: 80000, linesSaid: 400, linesTwice: [], threw: null };
    const page: Line = g.nightLine({ timed: "the list read", nights: [night] }, [1], "capture");
    expect(page.status).toBe("pass");
    expect(page.detail).toContain("the list read");
    const silent: Line = g.nightLine({ timed: "silent lengths", nights: [night] }, [1], "capture");
    expect(silent.status).toBe("none");
    expect(silent.detail).toContain("silent lengths");
    expect((g.nightLine({ nights: [night] }, [1], "capture") as Line).status).toBe("none");
  });
});

describe("gate3: the sound", () => {
  const plan = ['"beds"', "    5 sound rows", "    bought 5, failed 0, still to make 0; spent 1540 (remakes counted); left 0. bought", '"key events"', "    bought 114, failed 1, still to make 0; spent 2978; left 0. closed, with failed takes", "    failed: beer.cap take 2 (both failed a check)", '"review talking"', "    bought 20, failed 0, still to make 9; spent 2083; left 9.", "---- stop: Review stop 2 ----", '  (below) "extra takes"', "    bought 0, failed 0, still to make 4; spent 0; left 4."].join("\n");
  it("reads the rows above the stop alone, and a row with takes still to make fails", () => {
    const { rows, stopFound } = g.planRows(plan);
    expect(stopFound).toBe(true);
    expect(rows.map((r: { name: string }) => r.name)).toEqual(["beds", "key events", "review talking"]);
    expect((g.planRowLine(rows[0]) as Line).status).toBe("pass");
    expect((g.planRowLine(rows[1]) as Line).status).toBe("pass");
    expect((g.planRowLine(rows[1]) as Line).detail).toContain("beer.cap");
    expect((g.planRowLine(rows[2]) as Line).status).toBe("fail");
    expect((g.planRowLine({ ...rows[1], failedLine: "" }) as Line).status).toBe("fail");
    expect((g.planRowLine({ name: "x", stillToMake: null }) as Line).status).toBe("none");
    expect(g.planRows("no stop here").stopFound).toBe(false);
  });
  it("section 6: a check not recorded for every file fails", () => {
    const table = "## 3. The checks\n\n| Check | Recorded | Not recorded or not passed |\n| --- | --- | --- |\n| The take has its ledger row | 300 of 300 | none |\n| Blind description | 207 of 300 | a.wav, b.wav |\n| Timing | 635 of 635 recorded; 635 passed | not passed, shipped as they came: none |\n\n## 4. The ledger\n\n| x | 1 of 2 | y |\n";
    const rows = g.soundCheckRows(table);
    expect(rows.length).toBe(3);
    expect((g.soundCheckLine(rows[0]) as Line).status).toBe("pass");
    expect((g.soundCheckLine(rows[1]) as Line).status).toBe("fail");
    expect((g.soundCheckLine(rows[2]) as Line).status).toBe("pass");
    expect(g.soundCheckRows("nothing")).toEqual([]);
  });
  it("the music lines: a line that is not there whole fails", () => {
    const wanted = ['"A" Kevin MacLeod (incompetech.com).', '"B" Kevin MacLeod (incompetech.com).'];
    expect((g.musicLinesLine(`- ${wanted[0]}\n- ${wanted[1]}\n`, wanted, "CREDITS.md") as Line).status).toBe("pass");
    expect((g.musicLinesLine(`- ${wanted[0]}\n- "B" Kevin MacLeod.\n`, wanted, "CREDITS.md") as Line).status).toBe("fail");
    expect((g.musicLinesLine("x", [], "CREDITS.md") as Line).status).toBe("fail");
  });
});

describe("gate3: the two papers", () => {
  it("README.md: a review parameter with no example fails", () => {
    const all = g.REVIEW_PARAMETERS.map((p: string) => `\`?${p}=x1\``).join("\n");
    expect((g.readmeParametersLine(all) as Line).status).toBe("pass");
    const line: Line = g.readmeParametersLine(all.replace("`?stats=x1`", "stats"));
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("stats");
    expect((g.readmeParametersLine("") as Line).status).toBe("fail");
  });
  it("FILMING.md: a name the game does not have fails; all known is NOT MEASURED until each address is played", () => {
    const known = { presets: ["hand.whole"], gags: ["buy.card"], lines: ["A1.01"] };
    const text = "?preset=hand.whole&seed=3 and ?gag=buy.card and ?line=A1.01";
    expect((g.filmingLine(text, known) as Line).status).toBe("none");
    const bad: Line = g.filmingLine(text + " ?preset=no.such", known);
    expect(bad.status).toBe("fail");
    expect(bad.detail).toContain("preset=no.such");
    expect((g.filmingLine("words only", known) as Line).status).toBe("fail");
    expect((g.filmingLine("", known) as Line).status).toBe("fail");
    expect(g.filmingNames(text)).toEqual({ presets: ["hand.whole"], gags: ["buy.card"], lines: ["A1.01"] });
  });
  it("FILMING.md's addresses: PASS only when each was played and every kind of event the brief lists is among them", () => {
    const known = { presets: ["hand.whole"], gags: ["buy.card", "use.darts.bull"], lines: ["A1.01"] };
    const text = "?preset=hand.whole&line=A1.01 ?gag=buy.card ?gag=use.darts.bull ?cards=As,Kd,10h,9c,2s";
    const rows = [
      { address: "?preset=hand.whole&line=A1.01", ok: true, why: [], played: ["preset hand.whole, seed 1987", "line A1.01 said at tick 3"] },
      { address: "?gag=buy.card", ok: true, why: [], played: ["gag buy.card: 1 presses taken, its event raised"] },
      { address: "?gag=use.darts.bull", ok: true, why: [], played: ["gag use.darts.bull: 2 presses taken, its event raised"] },
      { address: "?cards=As,Kd,10h,9c,2s", ok: true, why: [], played: ["cards 10h 13d 14s 2s 9c dealt to the player by tick 3882"] },
    ];
    expect((g.filmingLine(text, known, { rows }) as Line).status).toBe("pass");
    expect((g.filmingLine(text, known, { rows: [] }) as Line).status).toBe("none");
    const noUse: Line = g.filmingLine(text, known, { rows: rows.filter((r) => r.address !== "?gag=use.darts.bull") });
    expect(noUse.status).toBe("fail");
    expect(noUse.detail).toContain("a thing used");
    const one: Line = g.filmingLine(text, known, { rows: [{ ...rows[0], ok: false, why: ["line=A1.01 has no sound event at the start tick"] }, ...rows.slice(1)] });
    expect(one.status).toBe("fail");
    expect(one.detail).toContain("no sound event");
  });
  it("FILMING.md holds what the brief asks, or says what it lacks", () => {
    const full = "?mode=capture&tier=film setCamera(place, aim, fieldOfView) ?line=A1.01 ?gag=buy.card ?gag=use.darts.bull ?cards=As,Kd,10h,9c,2s\n1920x1080: 70 s, MEASURED\n3840x2160: 234 s, MEASURED\nUNKNOWN: a headset";
    expect((g.filmingHoldsLine(full) as Line).status).toBe("pass");
    const line: Line = g.filmingHoldsLine(full.replace("3840x2160: 234 s, MEASURED", "3840x2160: not run"));
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("the measured cost of a frame at 3840x2160");
    expect((g.filmingHoldsLine(full.replace("?gag=use.darts.bull", "")) as Line).detail).toContain("a thing bought and used");
    // A size named beside the word MEASURED is not a cost; a place kept for a figure is not a finished paper.
    const named = full.replace("1920x1080: 70 s, MEASURED", "what a frame costs at 1920x1080, and what is MEASURED");
    expect((g.filmingHoldsLine(named) as Line).detail).toContain("the measured cost of a frame at 1920x1080");
    expect((g.filmingHoldsLine(full + " @@COST@@") as Line).status).toBe("fail");
  });
  it("a bot check that stopped the headless browser is not a measure of the signed-out opening", () => {
    const wall = { httpStatus: 403, frames: [{ top: true, game: false, title: "Just a moment...", text: "Performing security verification" }] };
    expect(g.botCheckOf(wall)).toContain("HTTP 403");
    expect(g.botCheckOf({ httpStatus: 200, frames: [{ top: true, game: false, title: "Sign in", text: "Sign in to continue" }] })).toBeNull();
    expect(g.botCheckOf({ httpStatus: 200, frames: [{ top: true, game: true, title: "VR Poker", text: "" }] })).toBeNull();
    expect(g.botCheckOf(null)).toBeNull();
  });
  it("the page's own list of stand-ins: a name fails, none passes, no record is not measured", () => {
    const of = { preset: "night.first", seed: 1987, frame: 0 };
    const named = g.pageStandInsLine({ ...of, standIns: ["code.made-up-player", "room.smoke-in-the-room"] }) as Line;
    expect(named.status).toBe("fail");
    expect(named.detail).toContain("2 stand-ins");
    expect(named.detail).toContain("code.made-up-player");
    expect((g.pageStandInsLine({ ...of, standIns: [] }) as Line).status).toBe("pass");
    expect((g.pageStandInsLine(null) as Line).status).toBe("none");
    expect((g.pageStandInsLine({ ...of }) as Line).status).toBe("none");
  });
  it("README.md finished: the live address must be the log's own", () => {
    const readme = "VR Poker https://x.example/a npm ci npm run dev npm run still npm run build CREDITS.md MEASURED and UNKNOWN on a real headset";
    expect((g.readmeFinishedLine(readme, "https://x.example/a") as Line).status).toBe("pass");
    expect((g.readmeFinishedLine(readme, "https://y.example/b") as Line).status).toBe("fail");
    expect((g.readmeFinishedLine(readme, "") as Line).status).toBe("fail");
  });
});

describe("gate3: the last line", () => {
  it("counts FAIL and NOT MEASURED apart, and says PASS only when every line passed", () => {
    expect(g.lastLine(7, [{ status: "pass" }, { status: "pass" }])).toBe("Phase 7 gate: PASS, 2 of 2 lines.");
    expect(g.lastLine(7, [{ status: "pass" }, { status: "none" }])).toBe("Phase 7 gate: FAIL, 1 of 2 lines not passed: 0 FAIL, 1 NOT MEASURED.");
    expect(g.lastLine(8, [{ status: "fail" }, { status: "none" }, { status: "pass" }])).toBe("Phase 8 gate: FAIL, 2 of 3 lines not passed: 1 FAIL, 1 NOT MEASURED.");
  });
});

describe("gate3: one visitor pass in a desktop browser with mouse hands (the record of tools/visitor.mjs)", () => {
  const head = "fcfa6da0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6";
  const good = (over: object = {}) => ({
    what: "visitor",
    commit: "fcfa6da0",
    asked: "http://127.0.0.1:45687/?seed=2",
    builtFrom: "this tree at fcfa6da0, built in 1.6 s and served from this machine",
    passed: true,
    whole: true,
    played: ["ante", "check", "keep all five", "check", "call", "show"],
    ticks: { from: 4, to: 11394 },
    money: { before: 800, after: 800, held: true },
    moveKeysPressed: [],
    pageErrors: [],
    help: { opened: true, tick: 11500 },
    left: { nightOver: true, reason: "left", tick: 11800 },
    ...over,
  });
  const ask = (r: unknown, o: object = {}): Line => g.visitorLine(r, { head, exit: 0, ...o }) as Line;
  it("passes on a whole hand by mouse hands, the help opened and the table left, of HEAD; it says where it ran", () => {
    const line = ask(good());
    expect(line.status).toBe("pass");
    expect(line.detail).toContain("ante, check, keep all five, check, call, show");
    expect(line.detail).toContain("served from this machine");
    expect(line.detail).toContain("not the live address");
  });
  it("fails with no record, a record of another commit, a pass the tool did not call a pass, or a tool that did not exit 0", () => {
    expect(ask(null).status).toBe("fail");
    expect(ask(good({ commit: "0123abcd" })).detail).toContain("not HEAD");
    expect(ask(good({ commit: "0123abcd" })).status).toBe("fail");
    expect(ask(good({ passed: false, failed: "a press on stack.You.14 did not take it" })).detail).toContain("did not take it");
    expect(ask(good(), { exit: 1 }).status).toBe("fail");
  });
  it("fails on each thing the pass must hold: the hand whole, the money, no move key, no page error, the help, the leaving", () => {
    expect(ask(good({ whole: false })).status).toBe("fail");
    expect(ask(good({ money: { before: 800, after: 790, held: false } })).detail).toContain("800");
    expect(ask(good({ moveKeysPressed: ["a"] })).detail).toContain("a key that names a move outright");
    expect(ask(good({ pageErrors: ["TypeError: x"] })).status).toBe("fail");
    expect(ask(good({ help: { opened: false } })).detail).toContain("the help on the watch did not open");
    expect(ask(good({ left: { nightOver: false } })).detail).toContain("the night did not end");
    expect(ask(good({ help: undefined, left: undefined })).status).toBe("fail");
  });
  it("a record made at another address is not this line's measure: it is of that address, not of this commit's build", () => {
    const line = ask(good({ builtFrom: null, asked: "https://example.com/game" }));
    expect(line.status).toBe("fail");
    expect(line.detail).toContain("not of a build of this tree");
  });
  it("a commit with changes not committed is read as its commit, as the other records are", () => {
    expect(ask(good({ commit: "fcfa6da0+changes" })).status).toBe("pass");
  });
});
