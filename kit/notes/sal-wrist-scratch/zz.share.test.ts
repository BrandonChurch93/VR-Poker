import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
describe("share", () => {
  for (const seed of [2, 1987, 3]) {
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      let steps = 0, above = 0, stretches = 0, was = false, most = 0;
      const where: string[] = [];
      while (!world.game.over) {
        night.engine.step(k);
        (globalThis as any).__salShare = 0;
        man.drawAt(world, world.tick);
        steps++;
        const sh = (globalThis as any).__salShare as number;
        const on = sh > 0;
        if (on) { above++; if (sh > most) most = sh; }
        if (on && !was) { stretches++; const s = world.men.Sal; where.push(`${world.tick} "${s.action}" after ${s.cutOf?.action ?? s.before?.action ?? "-"}`); }
        was = on;
      }
      console.log(`SHARE seed ${seed}: ${steps} drawn puppet steps (${steps * k} ticks, to tick ${world.tick}); share above 0 on ${above} steps (${above * k} ticks) in ${stretches} stretches; largest ${most.toFixed(3)}; starts: ${where.join("; ")}`);
    }, 600000);
  }
});
