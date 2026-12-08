import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { mouseHands, tablePort } from "../src/hands";
import { readTheList } from "../src/sound/testing/listread";

type St = { action: string; since: number; cut: boolean; cutOf: string | null };
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const COUNTS: Record<string, number> = { Sal: 9, Vince: 57, Donnie: 46 };
const MOST = 16;
const reader = () => {
  const starts: Record<string, St[]> = { Sal: [], Vince: [], Donnie: [] };
  const last: Record<string, number> = { Sal: -1, Vince: -1, Donnie: -1 };
  return {
    read(world: { men: Record<string, { action: string; actionSince: number; cut: boolean; cutOf: { action: string } | null }> }) {
      for (const m of Object.keys(starts)) {
        const s = world.men[m]!;
        if (s.actionSince !== last[m]) {
          last[m] = s.actionSince;
          starts[m]!.push({ action: s.action, since: s.actionSince, cut: s.cut, cutOf: s.cutOf?.action ?? null });
        }
      }
    },
    say(label: string) {
      for (const m of Object.keys(starts)) {
        const list = starts[m]!;
        for (const K of m === "Sal" ? [9] : [9, COUNTS[m]!]) {
          let longest = 0, longestAt = -1, over = 0, cutSips = 0, sipDropped = 0, sipDroppedEarliest = Infinity, smallestGap = Infinity;
          let run3 = 0, run3Most = 0;
          for (let i = 1; i < list.length; i++) {
            const T = list[i]!.since;
            const gap = (T - list[i - 1]!.since) / k;
            smallestGap = Math.min(smallestGap, gap);
            run3 = gap <= 3 ? run3 + 1 : 0;
            run3Most = Math.max(run3Most, run3);
            if (list[i]!.cut && list[i]!.cutOf === "sip") cutSips++;
            const chain: St[] = [];
            let above = T;
            for (let j = i - 1; j >= 0; j--) {
              chain.push(list[j]!);
              if (above - list[j]!.since >= K * k) break;
              above = list[j]!.since;
            }
            if (chain.length > longest) { longest = chain.length; longestAt = T; }
            if (chain.length > MOST) {
              over++;
              if (K !== 9) console.log(`OVERMOST ${label} ${m} count ${K}: start "${list[i]!.action}" at tick ${T} (cut=${list[i]!.cut}), list with no most ${chain.length}; the most would drop: ${chain.slice(MOST).map((b) => { const nx = list[list.indexOf(b) + 1]!; return `"${b.action}" since ${b.since} (ran ${(nx.since - b.since) / k} steps, ended ${(T - nx.since) / k} steps before)`; }).join(", ")}; the gaps of the list in steps, newest first: ${chain.map((b, c) => ((c === 0 ? T : chain[c - 1]!.since) - b.since) / k).join(",")}`);
              // a start the most drops: was it a sip that was cut less than K steps before T?
              for (let c = MOST; c < chain.length; c++) {
                const b = chain[c]!;
                const idx = list.indexOf(b);
                const cutter = list[idx + 1];
                if (b.action === "sip" && cutter && cutter.cut && cutter.cutOf === "sip" && (T - cutter.since) / k < K) {
                  sipDropped++;
                  sipDroppedEarliest = Math.min(sipDroppedEarliest, (T - cutter.since) / k);
                }
              }
            }
          }
          console.log(`MENSTARTS ${label} ${m} count ${K}: ${list.length} starts, smallest gap ${smallestGap} steps, most starts in a row each 3 steps or less after the last ${run3Most}, cut sips ${cutSips}; longest list with no most ${longest} (start at tick ${longestAt}); starts where it is over ${MOST}: ${over}; a cut sip under ${K} steps old among those the most would drop: ${sipDropped}${sipDropped ? ` (the earliest ${sipDroppedEarliest} steps after its cut)` : ""}`);
        }
      }
    },
  };
};

describe("menstarts", () => {
  it("knocks", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 1902, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    engine.step(5);
    const baseTick = engine.world.tick;
    for (let i = 0; i < 1000; i += 2) {
      const code = i % 4 === 0 ? "Space" : "KeyK";
      mouse.push(baseTick + i, { type: "key", code, down: true });
      mouse.push(baseTick + i + 1, { type: "key", code, down: false });
    }
    const r = reader();
    for (let i = 0; i < 1000; i++) { engine.step(1); r.read(engine.world as never); }
    r.say("knocks seed 1902, 1,000 ticks");
  }, 120_000);
  for (const seed of [2, 1987, 3]) {
    it(`night ${seed}`, async () => {
      if (process.env.LIST_READ) await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      const r = reader();
      while (!world.game.over) { night.engine.step(1); r.read(world as never); }
      r.say(`night seed ${seed}${process.env.LIST_READ ? " (the list read)" : ""}, ${world.tick} ticks`);
    }, 600_000);
  }
});
