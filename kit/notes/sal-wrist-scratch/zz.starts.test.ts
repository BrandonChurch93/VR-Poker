import { beforeAll, describe, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
describe("starts", () => {
  beforeAll(async () => { if (process.env.LIST_READ) await readTheList(); });
  for (const seed of [2, 1987, 3]) {
    it(`seed ${seed}`, () => {
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const world = night.engine.world;
      const starts: { tick: number; action: string; variant: number; cut: boolean; cutOf: string | null; look: string }[] = [];
      let la = "", ls = -1;
      while (!world.game.over) {
        night.engine.step(1);
        const s = world.men.Sal as unknown as { action: string; variant: number; actionSince: number; cut: boolean; cutOf?: { action: string; variant: number; since: number } | null; lookAt?: string };
        if (s.action !== la || s.actionSince !== ls) {
          starts.push({ tick: s.actionSince, action: s.action, variant: s.variant, cut: !!s.cut, cutOf: s.cutOf ? `${s.cutOf.action}#${s.cutOf.variant}@${(s.actionSince - s.cutOf.since) / k}` : null, look: String(s.lookAt) });
          la = s.action; ls = s.actionSince;
        }
      }
      for (let i = 0; i < starts.length; i++) {
        const st = starts[i]!;
        if (!st.cut || !st.cutOf?.startsWith("sip")) continue;
        const prev = starts[i - 2], sip = starts[i - 1]!;
        const chain: string[] = [];
        for (let j = i; j < Math.min(starts.length, i + 4); j++) {
          const len = starts[j + 1] ? (starts[j + 1]!.tick - starts[j]!.tick) / k : -1;
          chain.push(`${starts[j]!.action}#${starts[j]!.variant}${starts[j]!.cut ? "(cuts)" : ""} ${len} steps`);
        }
        console.log(`CUTSIP seed ${seed} tick ${st.tick}: before the sip ${prev ? `${prev.action}#${prev.variant} ${(sip.tick - prev.tick) / k} steps` : "-"}; ${st.cutOf}; then ${chain.join(" -> ")}`);
      }
    }, 600000);
  }
});
