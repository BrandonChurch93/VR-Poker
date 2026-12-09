// B4112 (Dec 8, 2026):
// At F1.03 frame 124 on both tiers (film, rough), Sal's drawn head mesh MUST carry
// `sal_laughUpperLip` morph target weight > 0 (not silently dropped by config/showcase.json).
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

type TierRead = {
  tier: "film" | "rough";
  hasTarget: boolean;
  weight: number;
  jawOpen: number;
};

const measureTier = async (tier: "film" | "rough"): Promise<TierRead> => {
  const { page, close } = await openPage({
    width: 64,
    height: 48,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "F1.03" },
  });
  try {
    return await page.evaluate(async (t: "film" | "rough") => {
      const api = (window as unknown as { vrPoker: Record<string, (...a: unknown[]) => unknown> }).vrPoker;
      await api.ready;
      api.setCaptions(false);
      const tk = (await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" })) as {
        text: string;
      };
      await api.loadTake(tk.text);
      api.setFormat(64, 48);
      await api.frame(124);

      let root = (window as unknown as { vrPokerWorld: { lights: { group: Record<string, unknown> } } }).vrPokerWorld
        .lights.group as { parent?: unknown; getObjectByName: (n: string) => unknown };
      while (root && root.parent) root = root.parent as typeof root;

      const mount = root.getObjectByName("sal_head_mount") as {
        traverse: (fn: (o: unknown) => void) => void;
      };
      let hasTarget = false;
      let weight = 0;
      let jawOpen = 0;
      mount.traverse((o: unknown) => {
        const m = o as {
          isMesh?: boolean;
          morphTargetDictionary?: Record<string, number>;
          morphTargetInfluences?: number[];
        };
        if (!m.isMesh || !m.morphTargetDictionary || !m.morphTargetInfluences) return;
        const idx = m.morphTargetDictionary["sal_laughUpperLip"];
        if (idx !== undefined) {
          hasTarget = true;
          weight = Math.max(weight, m.morphTargetInfluences[idx] ?? 0);
        }
        const jIdx = m.morphTargetDictionary["jawOpen"];
        if (jIdx !== undefined) {
          jawOpen = Math.max(jawOpen, m.morphTargetInfluences[jIdx] ?? 0);
        }
      });
      return { tier: t, hasTarget, weight, jawOpen };
    }, tier);
  } finally {
    await close();
  }
};

describe("B4112: Sal drawn head carries sal_laughUpperLip > 0 at F1.03 f124 on both tiers", () => {
  const reads: Partial<Record<"film" | "rough", TierRead>> = {};

  beforeAll(async () => {
    reads.film = await measureTier("film");
    reads.rough = await measureTier("rough");
  }, 180_000);

  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: sal_laughUpperLip weight on drawn Sal head at F1.03 f124 is > 0`, () => {
      const r = reads[tier]!;
      console.log(
        `MEASURED B4112 Sal ${tier} F1.03 f124: hasTarget=${r.hasTarget} sal_laughUpperLip=${r.weight.toFixed(4)} jawOpen=${r.jawOpen.toFixed(4)}`
      );
      expect(r.hasTarget, `${tier} Sal head must carry sal_laughUpperLip target`).toBe(true);
      expect(r.weight, `${tier} sal_laughUpperLip weight at F1.03 f124`).toBeGreaterThan(0);
    });
  }
});
