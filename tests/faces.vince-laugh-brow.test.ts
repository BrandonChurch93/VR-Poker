// B1771 (2) (Dec 6, 2026): Vince's laugh takes browInnerUp 0.90.
// In C6.21 at ticks 80 and 92, the browInnerUp weight read back from the page on Vince's head is 0.90.
// Opens the page (headless Chromium), so the file is in the `browser` list of vite.config.ts.
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";

const TICKS = [80, 92] as const;

describe("B1771 (2): Vince C6.21 laugh browInnerUp read back from the page", () => {
  it(
    "reads browInnerUp = 0.90 on Vince's head at C6.21 ticks 80 and 92",
    async () => {
      const { page, close } = await openPage({
        width: 320,
        height: 180,
        tier: "rough",
        seed: 1988,
        query: { preset: "night.first", line: "C6.21" },
      });
      try {
        const weights = await page.evaluate(async (ticks: readonly number[]) => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const api = (window as any).vrPoker;
          await api.ready;
          const tk = await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
          await api.loadTake(tk.text);
          api.setCaptions(false);
          let scene = (window as any).vrPokerWorld?.lights?.group;
          while (scene && scene.parent) scene = scene.parent;
          let vinceHead: any = null;
          scene.traverse((o: any) => {
            if (o.name === "vince_head_mount") vinceHead = o;
          });
          if (!vinceHead) throw new Error("vince_head_mount not found");
          const out: Record<number, { tickRead: number; browInnerUp: number }> = {};
          for (const tick of ticks) {
            const frame = Math.round(tick / 2);
            await api.frame(frame);
            const tickRead = api.state?.tick ?? api.lastTick ?? frame * 2;
            let val = Number.NaN;
            vinceHead.traverse((o: any) => {
              if (!Number.isNaN(val)) return;
              if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) {
                const idx = o.morphTargetDictionary.browInnerUp;
                if (typeof idx === "number") val = o.morphTargetInfluences[idx];
              }
            });
            out[tick] = { tickRead, browInnerUp: val };
          }
          return out;
        }, TICKS);

        for (const tick of TICKS) {
          expect(weights[tick].tickRead, `C6.21 tick ${tick} read-back`).toBe(tick);
          expect(weights[tick].browInnerUp, `Vince C6.21 tick ${tick} browInnerUp`).toBeCloseTo(0.90, 2);
        }
      } finally {
        await close();
      }
    },
    60_000,
  );
});
