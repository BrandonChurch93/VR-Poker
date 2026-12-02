// kit/11-TALK.md, section 9: the rules over 240 simulated hands, and the same seed giving the same talk.
// The nights are played on paper (src/talk/paper-night.ts): no picture, no sound, no wall time.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import { config } from "../src/core/config";
import { brokenRules } from "../src/talk/check";
import { MOMENT } from "../src/talk/data";
import { firstNightMemory, type Said, type TalkMemory } from "../src/talk/facts";
import { playPaperNight, type PaperNight } from "../src/talk/paper-night";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const HANDS = 20;
// Twelve nights of twenty hands, one after another on one device: the first is a first night, and
// each later night starts with what the one before left in memory.
const playAll = (): PaperNight[] => {
  let memory: TalkMemory = firstNightMemory();
  return SEEDS.map((seed) => {
    const night = playPaperNight({ seed, hands: HANDS, memory, foolingPerMinute: seed % 3 === 0 ? 0.5 : 4, ending: (["bust", "leaves", "keeps_keys"] as const)[seed % 3] });
    memory = night.memory;
    return night;
  });
};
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
