// kit/11-TALK.md, section 9: the rules over 240 simulated hands, and the same seed giving the same talk.
// The nights are played on paper (src/talk/paper-night.ts): no picture, no sound, no wall time.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import { config, type ShowcaseConfig } from "../src/core/config";
import { createBench, type Bench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { LINE, MOMENT } from "../src/talk/data";
import { firstNightMemory, type Said, type TalkMemory } from "../src/talk/facts";
import { playPaperNight, type PaperNight } from "../src/talk/paper-night";
import { nudgeRepeats, playRulesNights, repeatsInsideLockout, repeatsMarkdown, RULES_HANDS, RULES_SEEDS } from "../src/talk/repeats";
import beforeM8 from "../src/talk/repeats-before-m8.json";
import { NUDGES_BETWEEN_MEN } from "../src/talk/triggers";

// Twelve nights of twenty hands, one after another on one device: the first is a first night, and
// each later night starts with what the one before left in memory. They are made by
// src/talk/repeats.ts, so the file of repeats for the manager is counted over these same nights.
const SEEDS = RULES_SEEDS;
const HANDS = RULES_HANDS;
const playAll = (): PaperNight[] => playRulesNights();
const nights = playAll();
const voicesOf = (n: PaperNight) => n.said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const all = nights.flatMap(voicesOf);
const hz = config.clock.tickHz;

describe("the rules over 240 simulated hands (kit/11-TALK.md, section 9)", () => {
  test("240 hands are played and the night never has to give up waiting for the talk", () => {
    expect(SEEDS.length * HANDS).toBeGreaterThanOrEqual(200);
    for (const n of nights) {
      expect(n.happenings.filter((h) => h.kind === "hand.start").length).toBeGreaterThanOrEqual(HANDS);
      expect(n.gaveUp).toBe(0);
    }
    expect(all.length).toBeGreaterThan(3000);
  });

  test("no rule is broken: nothing back to back, no once line twice, no level 1 or 2 line cut, no overlap but cuts in and under the line, no story broken mid-line, causes apart, one exchange or story a hand, a cut exchange never again, calm table for a level 3 or 4 start, no filler twice from one man, Sal's A7 and A10 never for one win, the lockout", () => {
    for (const [i, n] of nights.entries()) expect(brokenRules(n.said, n.happenings), `seed ${SEEDS[i]}`).toEqual([]);
  });

  test("the nights hold the things the rules are about, so the check above is not empty", () => {
    const stops = nights.flatMap((n) => n.said.filter((s) => s.what === "stop"));
    const blocks = (b: string) => all.filter((s) => MOMENT.get(s.moment)?.block === b).length;
    expect(stops.length).toBeGreaterThan(0);
    expect(all.filter((s) => s.lands === "cuts in").length).toBeGreaterThan(0);
    expect(all.filter((s) => s.lands === "under the line").length).toBeGreaterThan(0);
    expect(blocks("D1")).toBeGreaterThan(0);
    expect(blocks("D2")).toBeGreaterThan(0);
    expect(blocks("D3")).toBeGreaterThan(0);
    expect(blocks("D5")).toBeGreaterThan(0);
    expect(all.filter((s) => s.moment === "A7.m05").length).toBeGreaterThan(0);
    expect(all.filter((s) => s.level === 1).length).toBeGreaterThan(0);
    expect(all.filter((s) => s.level >= 3 && s.lands === "starts it").length).toBeGreaterThan(0);
  });

  test("a line of a sequence waits its written gap after the line before it (talk.gapSeconds)", () => {
    let exact = 0;
    for (const n of nights) {
      const v = voicesOf(n).filter((s) => s.lands !== "under the line");
      for (let i = 1; i < v.length; i++) {
        const gap = config.talk.gapSeconds[v[i].lands as keyof typeof config.talk.gapSeconds];
        if (typeof gap !== "number" || gap <= 0) continue;
        const before = v[i - 1];
        if (before.cause !== v[i].cause || before.moment !== v[i].moment) continue;
        const stop = n.said.find((s) => s.what === "stop" && s.lineId === before.lineId && s.tick >= before.tick && s.tick <= before.endTick);
        const wait = v[i].tick - (stop ? stop.tick : before.endTick);
        expect(wait, `${v[i].lineId} after ${before.lineId}`).toBeGreaterThanOrEqual(Math.round(gap * hz));
        if (wait === Math.round(gap * hz)) exact++;
      }
    }
    expect(exact).toBeGreaterThan(100);
  });
});

describe("the checker itself catches a broken rule when one is planted", () => {
  const n = nights[0];
  const lines = n.said.filter((s) => s.what === "line");
  const plant = (change: (said: Said[]) => void): string[] => {
    const copy = n.said.map((s) => ({ ...s }));
    change(copy);
    return brokenRules(copy, n.happenings);
  };
  test("the same line twice back to back", () => {
    const at = n.said.indexOf(lines[10]);
    const broken = plant((said) => said.splice(at + 1, 0, { ...said[at], tick: said[at].endTick + 200, endTick: said[at].endTick + 300 }));
    expect(broken.some((b) => b.includes("twice back to back"))).toBe(true);
  });
  test("a once line twice in a night", () => {
    const once = lines.find((s) => MOMENT.get(s.moment)?.entries.some((e) => e.id === s.lineId && e.repeat === "once")) as Said;
    const broken = plant((said) => said.push({ ...once, tick: once.tick + 100000, endTick: once.endTick + 100000 }));
    expect(broken.some((b) => b.includes("twice in a night"))).toBe(true);
  });
  test("a level 1 line cut off", () => {
    const one = lines.find((s) => s.level === 1) as Said;
    const broken = plant((said) => said.push({ ...one, what: "stop", tick: one.tick + 5, endTick: one.tick + 5 }));
    expect(broken.some((b) => b.includes("was cut off"))).toBe(true);
  });
  test("two lines overlapping, and two causes too close", () => {
    const at = n.said.indexOf(lines[20]);
    const broken = plant((said) => {
      said[at].tick = lines[19].tick + 1;
    });
    expect(broken.some((b) => b.includes("starts over"))).toBe(true);
    expect(broken.some((b) => b.includes("a different cause"))).toBe(true);
  });
  test("a line said by a man who is not its speaker", () => {
    const at = n.said.indexOf(lines[5]);
    const broken = plant((said) => {
      said[at].speaker = said[at].speaker === "Sal" ? "Vince" : "Sal";
    });
    expect(broken.some((b) => b.includes("was said by"))).toBe(true);
  });
  test("a second exchange in a hand that has had one", () => {
    const isExchange = (m: string) => /^(D1|E4|E8)\./.test(m) || m === "E5.m03";
    const one = lines.find((s) => isExchange(s.moment)) as Said;
    expect(one, "the night holds an exchange").toBeTruthy();
    const otherMoment = one.moment === "E8.m04" ? "E4.m01" : "E8.m04";
    const broken = plant((said) => said.push({ ...one, moment: otherMoment, tick: one.tick + 1, endTick: one.endTick + 1 }));
    expect(broken.some((b) => b.includes("is heard in a hand in which"))).toBe(true);
  });
  test("a level 3 line that starts during the showdown", () => {
    const show = n.happenings.find((h) => h.kind === "showdown.start");
    const three = lines.find((s) => s.level >= 3 && s.lands === "starts it") as Said;
    const broken = plant((said) => said.push({ ...three, tick: (show?.tick ?? 0) + 2, endTick: (show?.tick ?? 0) + 60 }));
    expect(broken.some((b) => b.includes("during the showdown"))).toBe(true);
  });
});

describe("the manager's call M8: the lockout and the calls of level 1", () => {
  const lockoutTicks = Math.round(config.talk.lockoutSeconds * hz);
  const repeats = repeatsInsideLockout(nights);
  const NUDGE_LINES = ["A4.03", "A4.07"];

  test("over the 240 hands neither nudge between the men, A4.03 or A4.07, is said twice inside talk.lockoutSeconds", () => {
    expect([...NUDGES_BETWEEN_MEN].sort()).toEqual(["A4.m01", "A4.m02"]);
    for (const id of NUDGE_LINES) {
      let times = 0;
      for (const n of nights) {
        const starts = n.said.filter((s) => s.what === "line" && s.lineId === id).map((s) => s.tick);
        for (let i = 1; i < starts.length; i++) {
          expect(starts[i] - starts[i - 1], `${id} at ${starts[i]}`).toBeGreaterThanOrEqual(lockoutTicks);
          times++;
        }
      }
      // Not empty: the nudge is heard, and heard again in the same night once the lockout is over.
      expect(times, `${id} came again in a night`).toBeGreaterThan(0);
      expect(repeats.find((r) => r.lineId === id)?.times).toBe(0);
    }
    expect(nudgeRepeats(repeats).map((r) => r.lineId).sort()).toEqual(NUDGE_LINES);
  });

  test("over the 240 hands a nudge that comes due inside the lockout is left out: a note says so, and no line, sound, cue or act of block A4 is given out for it", () => {
    const leftOut = nights.flatMap((n) => n.notes.filter((x) => NUDGES_BETWEEN_MEN.has(x.moment) && x.note.startsWith("left out")));
    expect(leftOut.length).toBeGreaterThan(20);
    for (const n of nights) {
      const a4 = n.said.filter((s) => MOMENT.get(s.moment)?.block === "A4" && s.what !== "stop");
      expect(a4.every((s) => s.what === "line")).toBe(true);
      // Sal's answer A4.09 only ever follows a nudge that was said.
      for (const answer of a4.filter((s) => s.lineId === "A4.09")) expect(a4.some((s) => s.lineId === "A4.07" && s.tick < answer.tick && answer.tick - s.endTick < hz)).toBe(true);
    }
  });

  // A scripted table: each hand the player is asked to move, and once the man is a second or more
  // from the end of a line of level 3 or 4 the player checks and the game asks the man to move.
  // The first two times this happens are kept: when the game asked, and when it was let through.
  const scripted = (seed: number, man: "Donnie" | "Sal", cfg: ShowcaseConfig = config): { b: Bench; asks: { asked: number; moved: number }[] } => {
    const b = createBench({ seed, config: cfg });
    const midLine = (): boolean => {
      for (let i = 0; i < 600; i++) {
        b.run(0.05);
        const v = b.talk.saying().find((x) => x.level >= 3 && x.speaker === man);
        if (v && v.endTick - b.tick() >= hz) return true;
      }
      return false;
    };
    const untilHeMayMove = (): number => {
      for (let i = 0; i < 60 * hz; i++) {
        if (b.talk.mayMove(man, true)) return b.tick();
        b.run(1 / hz);
      }
      return -1;
    };
    const asks: { asked: number; moved: number }[] = [];
    for (let hand = 1; hand <= 8 && asks.length < 2; hand++) {
      b.dealHand(hand);
      b.tell("turn.start", { who: "You", toCall: 0 });
      const talking = midLine();
      b.tell("move", { who: "You", move: "check" });
      if (talking) {
        b.tell("turn.start", { who: man, toCall: 0 });
        asks.push({ asked: b.tick(), moved: untilHeMayMove() });
        b.tell("move", { who: man, move: "check" });
      }
      b.run(2);
      b.endHand({ winners: ["Vince"], by: "fold" });
    }
    return { b, asks };
  };
  const rowKey = (s: Said) => `${s.what}|${s.lineId}|${s.speaker}|${s.tick}|${s.endTick}|${s.moment}`;

  for (const [man, lineId] of [
    ["Donnie", "A4.03"],
    ["Sal", "A4.07"],
  ] as const)
    test(`a scripted case, ${man}: the nudge ${lineId} comes due inside the lockout, nothing is said, and he moves at the same tick as in the same case with the line said`, () => {
      let compared = 0;
      for (let seed = 1; seed <= 40 && compared < 3; seed++) {
        const quiet = scripted(seed, man);
        if (quiet.asks.length < 2) continue;
        const first = quiet.b.said.find((s) => s.what === "line" && s.lineId === lineId);
        const second = quiet.asks[1];
        if (!first || first.tick < quiet.asks[0].asked || first.tick > quiet.asks[0].moved || second.asked - first.tick >= lockoutTicks) continue;
        // The same case with the line said: the same table and seed, with the lockout set to end at
        // the very tick of the second nudge. It is the same case only if everything up to that tick
        // was said the same; a seed where the shorter lockout changed an earlier choice is passed over.
        const loud = JSON.parse(JSON.stringify(config)) as ShowcaseConfig;
        loud.talk.lockoutSeconds = (second.asked - first.tick) / hz;
        const said = scripted(seed, man, loud);
        const upTo = (b: Bench, tick: number) => b.said.filter((s) => s.tick < tick).map(rowKey);
        if (said.asks.length < 2 || said.asks[1].asked !== second.asked || JSON.stringify(upTo(said.b, second.asked)) !== JSON.stringify(upTo(quiet.b, second.asked))) continue;
        compared++;
        // With the line said: the nudge is heard, and the man is let through when it ends.
        const nudge = said.b.said.filter((s) => s.what === "line" && s.lineId === lineId && s.tick >= second.asked);
        expect(nudge.length, `seed ${seed}`).toBe(1);
        expect(said.asks[1].moved, `seed ${seed}`).toBe(nudge[0].endTick);
        // Inside the lockout: nothing of block A4 is given out, in any form, and nothing else in its place.
        const within = (b: Bench) => b.said.filter((s) => s.tick >= second.asked && s.tick <= second.moved);
        expect(within(quiet.b).filter((s) => MOMENT.get(s.moment)?.block === "A4"), `seed ${seed}`).toEqual([]);
        expect(within(quiet.b).map(rowKey), `seed ${seed}`).toEqual(within(said.b).filter((s) => MOMENT.get(s.moment)?.block !== "A4").map(rowKey));
        expect(quiet.b.talk.takeNotes().some((x) => x.moment === MOMENT.get(first.moment)?.id && x.note.startsWith("left out")), `seed ${seed}`).toBe(true);
        // The timing is kept: he is let through at the same tick, and his own line stops at the same tick.
        expect(second.moved, `seed ${seed}`).toBe(said.asks[1].moved);
        expect(second.moved).toBeGreaterThan(second.asked);
        const stops = (b: Bench) => b.said.filter((s) => s.what === "stop" && s.tick >= second.asked && s.tick <= second.moved).map((s) => `${s.lineId}|${s.tick}`);
        expect(stops(quiet.b), `seed ${seed}`).toEqual(stops(said.b));
        expect(brokenRules(quiet.b.said, quiet.b.happenings), `seed ${seed}`).toEqual([]);
      }
      expect(compared, "seeds of forty where the two cases are the same up to the second nudge").toBeGreaterThanOrEqual(1);
    });

  test("the calls of level 1 about the game are still said every time, inside the lockout too, and never back to back", () => {
    // Over the 240 hands: many lines of level 1 came again inside the lockout, none of them a nudge, and none of a higher level did.
    const inside = repeats.filter((r) => r.times > 0);
    expect(inside.length).toBeGreaterThan(20);
    expect(inside.every((r) => r.levels.every((l) => l === 1))).toBe(true);
    expect(inside.some((r) => r.moments.some((m) => NUDGES_BETWEEN_MEN.has(m)))).toBe(false);
    for (const n of nights) {
      const lines = n.said.filter((s) => s.what === "line");
      for (let i = 1; i < lines.length; i++) expect(lines[i].lineId === lines[i - 1].lineId, `${lines[i].lineId} at ${lines[i].tick}`).toBe(false);
    }
    // A scripted case: the betting round after the draw has one line, A5.33. It is said in every one
    // of five hands in a row, each time well inside the lockout, with other lines between.
    const only = (MOMENT.get("A5.m07")?.entries ?? []).map((e) => e.id);
    expect(only).toEqual(["A5.33"]);
    const b = createBench();
    for (let hand = 1; hand <= 5; hand++) {
      b.dealHand(hand);
      b.tell("round.start", { round: "after_draw", playerIn: true });
      b.run(3);
      b.endHand({ winners: ["Vince"], by: "fold" });
    }
    const calls = b.said.filter((s) => s.what === "line" && s.lineId === "A5.33");
    expect(calls.length).toBe(5);
    expect(calls.every((s) => s.level === 1)).toBe(true);
    for (let i = 1; i < calls.length; i++) expect(calls[i].tick - calls[i - 1].tick).toBeLessThan(lockoutTicks);
    expect(brokenRules(b.said, b.happenings)).toEqual([]);
  });

  test("the checker reports a nudge planted inside the lockout, and lets a game call planted the same way through", () => {
    const n = nights[0];
    const plantAgain = (lineId: string, after: number): string[] => {
      const one = n.said.find((s) => s.what === "line" && s.lineId === lineId) as Said;
      expect(one, lineId).toBeTruthy();
      const length = one.endTick - one.tick;
      // Planted at the end of the night, after everything else, so that it overlaps nothing.
      const end = Math.max(...n.said.map((s) => s.endTick)) + 10 * hz;
      const copy = n.said.map((s) => ({ ...s }));
      copy.push({ ...one, tick: end, endTick: end + length, cause: 900001, setOffTick: end }, { ...one, tick: end + after, endTick: end + after + length, cause: 900002, setOffTick: end + after });
      copy.splice(copy.length - 1, 0, { ...(n.said.find((s) => s.what === "line" && s.level === 1 && s.lineId !== lineId && !NUDGE_LINES.includes(s.lineId as string)) as Said), tick: end + Math.round(after / 2), endTick: end + Math.round(after / 2) + 30, cause: 900003, setOffTick: end });
      return brokenRules(copy, n.happenings).filter((x) => x.includes(lineId));
    };
    const gap = 20 * hz;
    for (const id of NUDGE_LINES) expect(plantAgain(id, gap).some((x) => x.includes("inside the lockout")), id).toBe(true);
    const call = n.said.find((s) => s.what === "line" && s.level === 1 && !NUDGE_LINES.includes(s.lineId as string)) as Said;
    expect(plantAgain(call.lineId as string, gap).some((x) => x.includes("inside the lockout"))).toBe(false);
  });

  test("the file of repeats for the manager is made from these same nights, and names its commit, its time, the seeds and the hands", () => {
    const text = repeatsMarkdown({ commit: "abc1234", when: "Dec 1, 2026, 11:59 PM MT", before: beforeM8 });
    expect(text).toContain("- Commit: abc1234");
    expect(text).toContain("- Made: Dec 1, 2026, 11:59 PM MT");
    expect(text).toContain(`seeds ${RULES_SEEDS.join(", ")}, ${RULES_HANDS} hands each, ${RULES_SEEDS.length * RULES_HANDS} hands in all`);
    for (const r of repeats.filter((x) => x.times > 0)) expect(text).toContain(`| ${r.lineId} | ${r.speaker} | ${(LINE.get(r.lineId)?.text ?? "").replace(/\|/g, "\\|")} |`);
    for (const b of beforeM8.nudges) expect(text).toContain(`| ${b.lineId} | ${LINE.get(b.lineId)?.speaker} |`);
    expect(beforeM8.commit).toBe("5139c1b");
  });
});

describe("the same seed and the same happenings give the same talk, byte for byte", () => {
  test("the twelve nights played a second time are the same, word for word", () => {
    const again = playAll();
    for (const [i, n] of nights.entries()) {
      expect(JSON.stringify(again[i].said)).toBe(JSON.stringify(n.said));
      expect(JSON.stringify(again[i].notes)).toBe(JSON.stringify(n.notes));
      expect(JSON.stringify(again[i].memory)).toBe(JSON.stringify(n.memory));
    }
  });
  test("another seed gives another night", () => {
    const a = playPaperNight({ seed: 21, hands: 6, playerThinks: 2 });
    const b = playPaperNight({ seed: 22, hands: 6, playerThinks: 2 });
    expect(JSON.stringify(a.said)).not.toBe(JSON.stringify(b.said));
  });
  test("a night never asks the wall clock or Math.random", () => {
    const random = vi.spyOn(Math, "random");
    const clock = vi.spyOn(Date, "now");
    playPaperNight({ seed: 5, hands: 4 });
    expect(random).not.toHaveBeenCalled();
    expect(clock).not.toHaveBeenCalled();
    random.mockRestore();
    clock.mockRestore();
  });
  test("no file of src/talk/ names a clock, a timer, an unseeded random or the network", () => {
    for (const file of readdirSync("src/talk").filter((f) => f.endsWith(".ts"))) {
      const text = readFileSync(`src/talk/${file}`, "utf8");
      for (const word of ["Math.random", "Date.now", "new Date", "performance.now", "setTimeout", "setInterval", "fetch(", "XMLHttpRequest"]) expect(text.includes(word), `${file} has ${word}`).toBe(false);
    }
  });
});
