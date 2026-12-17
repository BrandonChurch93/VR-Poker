// The answer to a press of Buy without the money (G1.m02, level 2) behind the game's own calls (level 1):
// a played night (the lead's B10787, B10803 and B10882, Dec 17, 2026).
//
// WHAT IS HELD. tests/talk.shortwait.test.ts holds the order on the bench, with no poker and no shop. This file
// holds it in a night that is played: night.later, the made-up player at the cards, and the menu's Buy pressed every
// 300 ticks through the game's own road for a press (`shop.buy:<thing>`, as tests/shop.nomoney-nights.ts presses
// it). MEASURED on ABC 85f9888b, seed 166: the press was answered 986 ticks after the talk was told of it, behind
// seven lines of level 1 (the men showing their hands, the call of the pot and the lines on winning and losing).
// The lead's ruling (B10803): the order of level 1 and level 2 stays exactly as it is, no longest wait is given,
// and nothing jumps ahead while a line of level 1 waits.
//
// WHAT THE KIT SAYS (kit/11-TALK.md, section 4): rule 1, "Level 1 always plays and is never cut off. A lower level
// waits and never talks over a higher one"; A calm table, a line of level 1 or 2 "waits only for lines of level 1
// or 2 that are being said or are ahead of it"; rule 7, "Lines from two different causes start at least
// talk.betweenCausesSeconds apart". WHERE IT IS SILENT: it gives a waiting moment of level 2 no longest wait.
//
// HOW IT IS READ. The talk is listened to (its hook and its step; nothing of it is replaced). Every tick asked for
// is read from the night itself and from config: none is written by hand, and nothing is pinned.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type World } from "../src/core/world";
import { SHOP_ITEMS } from "../src/shop/catalog";
import type { Happening, Said } from "../src/talk/facts";
import { BUY_SHORT } from "../src/talk/triggers";

const ears = vi.hoisted(() => ({ said: [] as unknown[], heard: [] as unknown[] }));
vi.mock("../src/talk/adapter", async (original) => {
  const real = await original<typeof import("../src/talk/adapter")>();
  return {
    ...real,
    talkForANight: (...args: Parameters<typeof real.talkForANight>) => {
      const night = real.talkForANight(...args);
      const t = night.talk;
      const hook = t.hook.bind(t), step = t.step.bind(t);
      t.hook = (tick, hs) => {
        for (const h of hs ?? []) ears.heard.push({ ...h, tick });
        const out = hook(tick, hs);
        ears.said.push(...out);
        return out;
      };
      t.step = (tick) => {
        const out = step(tick);
        ears.said.push(...out);
        return out;
      };
      return night;
    },
  };
});

const PRESET = "night.later";
const SEEDS = [166];
const ANSWER_MOMENT = "G1.m02";
/** Rule 7: lines of two causes start at least this far apart. */
const BETWEEN = Math.round(config.talk.betweenCausesSeconds * config.clock.tickHz);
/** The menu is pressed this often, from this tick of the night on: the pressing of tests/shop.nomoney-nights.ts. */
const PRESS_EVERY = 300;
const PRESS_FROM = 30;
const UP_TO = 60000;
const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
type Heard = Happening & { tick: number };

const play = (SEED: number) => {
  ears.said = [];
  ears.heard = [];
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: PRESET as never, seed: SEED, autoplay: true });
  const world = night.engine.world as World;
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const i = stillInputs(tick, config);
      const n = (tick - night.startTick - PRESS_FROM) / PRESS_EVERY;
      if (n >= 0 && Number.isInteger(n)) i.presses.push(`shop.buy:${items[(n + SEED) % items.length]}`);
      return i;
    },
  } as InputSource);
  // The night is read to the end of the first answer that waited while a line of level 1 began ahead of it: the
  // night's earlier answers, said with nothing begun ahead of them, are read too and held to the same order.
  const answers = () => voices(ears.said as Said[]).filter((s) => s.moment === ANSWER_MOMENT);
  const waited = () => answers().find((a) => voices(ears.said as Said[]).some((s) => s.level === 1 && s.tick > a.setOffTick + 1 && s.tick < a.tick));
  while (world.tick - night.startTick < UP_TO && !world.game.over) {
    const a = waited();
    if (a && world.tick > a.endTick) break;
    night.engine.step(1);
  }
  return { said: [...(ears.said as Said[])], heard: [...(ears.heard as Heard[])], answers: answers() };
};

for (const SEED of SEEDS) describe(`a press of Buy without the money behind the game's calls, ${PRESET} seed ${SEED}, played`, () => {
  it("the answer of level 2 is said, after every line of level 1 that was being said, was waiting or came due meanwhile; on every tick of its wait one of those, or rule 7, held it; nothing of level 2 or below began ahead of it and nothing of level 1 or 2 was stopped", { timeout: 900_000 }, async () => {
    const { readTheList } = await import("../src/sound/testing/listread");
    await readTheList();
    const { said, heard, answers } = play(SEED);
    expect(answers.length, "a press without the money was answered in this night").toBeGreaterThan(0);
    const all = voices(said);
    let longest = 0;
    let behindCalls = 0;
    const lines: string[] = [];
    // Every answer of the reading is held to the same order; one of them, at the least, had a real wait.
    for (const a of answers) {
      expect(a.level).toBe(2);
      // What set it off: a press without the money the talk was told of, on that tick or the one after.
      const press = heard.filter((h) => h.kind === BUY_SHORT && h.tick - a.setOffTick >= 0 && h.tick - a.setOffTick <= 1)[0];
      expect(press, "the talk was told of the press that set the answer off").toBeDefined();
      const P = press.tick;
      const wait = a.tick - P;
      longest = Math.max(longest, wait);
      // Every line that began while it waited is of level 1: nothing of its own level or below went ahead of it.
      const between = all.filter((s) => s.tick > P && s.tick < a.tick);
      expect(between.filter((s) => s.level !== 1).map((s) => `${s.lineId} level ${s.level}`)).toEqual([]);
      if (between.length > 0) behindCalls++;
      // Every tick of the wait has its reason: a line of level 1 or 2 is being said (rule 1), or a line of level 1
      // is set off and waits for its own start (it is ahead), or rule 7 keeps a line of another cause from beginning.
      const reasons = { said: 0, ahead: 0, rule7: 0 };
      const none: number[] = [];
      for (let t = P; t < a.tick; t++) {
        if (all.some((s) => s !== a && s.level <= 2 && s.tick <= t && t < s.endTick)) reasons.said++;
        else if (all.some((s) => s.level === 1 && s.setOffTick <= t && t < s.tick)) reasons.ahead++;
        else if (all.some((s) => s !== a && s.tick <= t && t < s.tick + BETWEEN)) reasons.rule7++;
        else none.push(t);
      }
      expect(none, "ticks of the wait with no reason").toEqual([]);
      // It begins when the last line ahead of it lets it: on the tick that line ends, or rule 7's distance after it began.
      const last = between.at(-1);
      if (last) expect(a.tick).toBe(Math.max(last.endTick, last.tick + BETWEEN));
      // Nothing of level 1 or 2 was stopped from the press to the answer's end, and the answer is said whole.
      expect(said.filter((s) => s.what === "stop" && s.level <= 2 && s.tick >= P && s.tick <= a.endTick)).toEqual([]);
      expect(a.endTick).toBeGreaterThan(a.tick);
      lines.push(
        `${PRESET} seed ${SEED}: the talk was told of the press without the money on ${P}; ${a.speaker} ${a.lineId} (${a.moment}, level ${a.level}) began ${a.tick} (+${wait}) and ended ${a.endTick}`,
        `  lines begun while it waited, all of level 1: ${between.map((s) => `${s.speaker} ${s.lineId} ${s.tick}-${s.endTick}`).join("; ") || "none"}`,
        `  the ${wait} ticks of the wait: a line of level 1 or 2 being said ${reasons.said}; a line of level 1 set off and waiting for its own start ${reasons.ahead}; rule 7 (${BETWEEN} ticks from the last line's start) ${reasons.rule7}; no reason ${none.length}`,
      );
    }
    // A real wait is in the reading: an answer that waited while lines of level 1 began ahead of it, longer than
    // rule 7's distance alone could make it.
    expect(behindCalls, "answers that waited behind a line of level 1 begun meanwhile").toBeGreaterThan(0);
    expect(longest).toBeGreaterThan(BETWEEN);
    console.log(lines.join("\n"));
  });
});
