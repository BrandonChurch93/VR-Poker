import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
it("pairs", () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const pairs = new Map<string, { n: number; ex: string; lens: Set<number> }>();
  for (const seed of [2, 1987, 3]) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    let la = "", lv = -1, ls = -1, lcut = false;
    while (!world.game.over) {
      night.engine.step(k);
      const s = world.men.Sal;
      if (s.action !== la || s.actionSince !== ls) {
        if (la) {
          const len = (s.actionSince - ls) / k;
          const key = `${la}#${lv} -> ${s.action}#${s.variant}${s.cut ? " CUT" : ""}`;
          const e = pairs.get(key) ?? { n: 0, ex: `seed ${seed} tick ${s.actionSince}`, lens: new Set<number>() };
          e.n++; e.lens.add(len); pairs.set(key, e);
        }
        la = s.action; lv = s.variant; ls = s.actionSince; lcut = s.cut;
      }
    }
  }
  const out = [...pairs.entries()].sort((a, b) => b[1].n - a[1].n).map(([key, e]) => `${e.n}\t${key}\tlens ${[...e.lens].sort((a, b) => a - b).join(",")}\t${e.ex}`);
  writeFileSync("/tmp/pairs.txt", out.join("\n") + "\n");
  console.log(`PAIRS ${pairs.size}`);
}, 600000);
