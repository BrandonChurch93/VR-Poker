// SCRATCH, never committed: can the talk's `speaking` as it stood on his body's last step be told from this tick's world alone?
// On each off-step tick T (g ticks after his step): what faceAt's finds would give at tick T - g
//   TRUE: on `speaking` as it stood at T - g (kept here by the scratch alone);
//   NOW:  on `speaking` of tick T (what stepFaceAt hands faceAt today);
//   BACK: on rows told again from tick T's world: its rows with a cut after T - g taken off, and for a man with
//         no row found, his body's row (lineId ?? lastLineId, lineSince, lineUntil) where lineSince <= T - g < lineUntil.
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { readTheList } from "../src/sound/testing/listread";
const K = config.clock.tickHz / config.clock.puppetStepHz;
type Row = { lineId: string; speaker: string; startTick: number; endTick: number; cutTick: number | null };
const MEN = ["Sal", "Vince", "Donnie"] as const;
describe("talkback", () => {
  for (const seed of (process.env.SEEDS ?? "2,1987,3").split(",").map(Number)) {
    it(`seed ${seed}`, async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      const hist: Row[][] = [];
      const find = (rows: Row[], man: string, tick: number): string => {
        const l = rows.find((r) => r.speaker === man && r.cutTick === null && r.startTick <= tick && r.endTick > tick);
        return l ? `${l.lineId}:${l.startTick}-${l.endTick}` : "-";
      };
      const back = (tick: number): Row[] => {
        // v2: a row begun on the step's tick or after it was not in the list on the step (the talk writes a row with startTick = the tick before the one it is first drawn on)
        const rows: Row[] = (world.talk.speaking as Row[]).filter((r) => process.env.V1 === "1" || r.startTick < tick).map((r) => ({ ...r, cutTick: process.env.UNCUT === "1" && r.cutTick !== null && r.cutTick >= tick ? null : r.cutTick })); // v4: a cut is written ahead of its tick; when it was written is not in the row, so a cut row is left as it is
        for (const m of MEN) {
          if (rows.some((r) => r.speaker === m && r.cutTick === null && r.startTick <= tick && r.endTick > tick)) continue;
          const s = world.men[m];
          const id = s.lineId ?? s.lastLineId ?? null;
          // v3: only a row that ran out since the step (the talk drops a row on the tick after its endTick): tick < lineUntil <= T - 1
          if (id && s.lineSince < tick && tick < s.lineUntil && (process.env.V2 === "1" || s.lineUntil <= world.tick - 1)) rows.push({ lineId: id, speaker: m, startTick: s.lineSince, endTick: s.lineUntil, cutTick: null });
        }
        return rows;
      };
      let off = 0;
      const n = { nowOther: 0, nowSal: 0, backOther: 0, backSal: 0 };
      const first: Record<keyof typeof n, string[]> = { nowOther: [], nowSal: [], backOther: [], backSal: [] };
      const note = (k: keyof typeof n, text: string) => { n[k]++; if (first[k].length < 10) first[k].push(text); };
      while (!world.game.over) {
        night.engine.step(1);
        const T = world.tick;
        const s = world.men.Sal;
        const g = sinceBodyStep(T, s.actionSince, K);
        if (g > 0 && hist.length >= g) {
          off++;
          const then = hist[hist.length - g]!;
          const rebuilt = back(T - g);
          for (const m of MEN) {
            const t = find(then, m, T - g), a = find(world.talk.speaking as Row[], m, T - g), b = find(rebuilt, m, T - g);
            const ms = world.men[m];
            const tell = `tick ${T} (${g} after his step) ${m}: on the step ${t}, from this tick ${a}, told again ${b}; his body's row ${String(ms.lineId)}/${String(ms.lastLineId)} ${ms.lineSince}-${ms.lineUntil}; Sal ${s.action}; ROWS on the step ${JSON.stringify(then.filter((r) => r.speaker === m))} this tick ${JSON.stringify((world.talk.speaking as Row[]).filter((r) => r.speaker === m))} started ${JSON.stringify((world.talk.started as Row[]).filter((r) => r.speaker === m))}`;
            if (a !== t) note(m === "Sal" ? "nowSal" : "nowOther", tell);
            if (b !== t) note(m === "Sal" ? "backSal" : "backOther", tell);
          }
        }
        hist.push(structuredClone(world.talk.speaking) as Row[]);
        if (hist.length > 8) hist.shift();
      }
      console.log(`TALKBACK seed ${seed}: ${world.tick} ticks, ${off} off-step ticks of Sal's.`);
      for (const k of Object.keys(n) as (keyof typeof n)[]) console.log(`TALKBACK seed ${seed} ${k}: ${n[k]}${first[k].length ? `\n  ${first[k].join("\n  ")}` : ""}`);
    }, 900_000);
  }
});
