import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
describe("nshare", () => {
  for (const seed of [2, 1987, 3]) {
    it(`seed ${seed}`, async () => {
      const man = await joinFromDisk("rough");
      seatSal(man, config);
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      let steps = 0;
      const hist = new Map<string, number>();
      const between: string[] = [];
      let betweenN = 0;
      let mixedN = 0;
      while (!world.game.over) {
        night.engine.step(k);
        const zzN: [string, number][] = [];
        (globalThis as any).__zzN = zzN;
        man.drawAt(world, world.tick);
        steps++;
        if (zzN.length) {
          mixedN++;
          const [kind, sh] = zzN[zzN.length - 1]!;
          const key = `${kind} ${sh.toFixed(3)}`;
          hist.set(key, (hist.get(key) ?? 0) + 1);
          if (sh > 0.6585 && sh < 0.7995) {
            betweenN++;
            const s = world.men.Sal;
            if (between.length < 12) between.push(`${world.tick} ${kind} ${sh.toFixed(3)} "${s.action}" after ${s.cutOf?.action ?? s.before?.action ?? "-"}`);
          }
        }
      }
      const rows = [...hist.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([key, n]) => `${key} x${n}`);
      console.log(`NSHARE seed ${seed}: ${steps} drawn puppet steps (to tick ${world.tick}); the last guard took a share between 0 and 1 on ${mixedN} steps; strictly between 0.658 and 0.800 on ${betweenN}${between.length ? ": " + between.join(" || ") : ""}`);
      console.log(`NSHARE seed ${seed} values (${rows.length} distinct): ${rows.slice(0, 60).join("; ")}`);
    }, 900000);
  }
});
