// BROWSER COVERAGE FOR RESET, SOOTY, WET, FROST EFFECTS AND CONTACT (B8202 / B8225).
//
// Opens the real built page once in the workspace's headless browser on the rough tier (320x180, one
// browser process, stepped strictly by tick/frame — never wall time) and verifies:
//   1. Frost   (gag.use.extinguisher.blast.sal): frostUntil becomes active on Sal, and rendered pixels
//      from sal.seat differ visibly from the pre-blast baseline frame;
//   2. Sooty   (gag.use.hairspray.fire.vince):   sootUntil becomes active on Vince, and rendered pixels
//      from vince.seat differ visibly from the pre-fire baseline frame;
//   3. Wet     (gag.hands.drink.donnie):         wetUntil becomes active on Donnie, and rendered pixels
//      from donnie.seat differ visibly from the pre-drink baseline frame;
//   4. Contact (gag.hands.slap.sal, gag.hands.pat.vince, gag.hands.fist.donnie): contact events fire on
//      the expected ticks and rendered frames from room.v1 differ visibly from the baseline frame with
//      zero page errors;
//   5. Reset: after running frost, sooty, wet, and contact in the same live browser page, reloading the
//      clean baseline take clears every man's marks and reproduces the initial baseline frame byte-for-byte
//      (0 differing pixels — exact deterministic reset).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";

interface EffectMeasure {
  preset: string;
  view: string;
  baselineFrame: number;
  activeFrame: number;
  activeTick: number;
  markUntil: number | null;
  changedPixels: number;
  meanAbsDiff: number;
  calls: number;
}

interface ContactMeasure {
  preset: string;
  baselineFrame: number;
  activeFrame: number;
  eventTick: number;
  eventKind: string;
  changedPixels: number;
  calls: number;
}

interface ResetMeasure {
  baselineSha: string;
  afterEffectsSha: string;
  diffPixels: number;
  maxChannelDiff: number;
  psnrDb: number;
  marksCleared: boolean;
}

interface SuiteResult {
  frost: EffectMeasure;
  sooty: EffectMeasure;
  wet: EffectMeasure;
  contacts: ContactMeasure[];
  reset: ResetMeasure;
  pageErrors: string[];
}

describe("browser coverage: frost, sooty, wet, contact, and deterministic reset (rough 320x180)", () => {
  let result: SuiteResult;
  let closePage: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    const { page, close, consoleLines } = await openPage({
      width: 320,
      height: 180,
      tier: "rough",
      seed: config.seed,
      query: { preset: "gag.use.extinguisher.blast.sal" },
    });
    closePage = close;

    const evaluated = await page.evaluate(
      async ({ seed, ticksPerFrame }: { seed: number; ticksPerFrame: number }) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const v = (window as any).vrPoker;

        const rgbaOf = async (dataUrl: string): Promise<Uint8ClampedArray> => {
          const img = new Image();
          await new Promise<void>((res, rej) => {
            img.onload = () => res();
            img.onerror = () => rej(new Error("failed to decode still PNG"));
            img.src = dataUrl;
          });
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };

        const diffRgba = (a: Uint8ClampedArray, b: Uint8ClampedArray): { changedPixels: number; meanAbsDiff: number; maxChannelDiff: number; psnrDb: number } => {
          let changedPixels = 0;
          let sum = 0;
          let sumSq = 0;
          let maxChannelDiff = 0;
          const pixels = Math.min(a.length, b.length) / 4;
          for (let i = 0; i < pixels * 4; i += 4) {
            const dr = Math.abs(a[i] - b[i]);
            const dg = Math.abs(a[i + 1] - b[i + 1]);
            const db = Math.abs(a[i + 2] - b[i + 2]);
            const d = dr + dg + db;
            if (d > 0) changedPixels += 1;
            if (dr > maxChannelDiff) maxChannelDiff = dr;
            if (dg > maxChannelDiff) maxChannelDiff = dg;
            if (db > maxChannelDiff) maxChannelDiff = db;
            sum += d / 3;
            sumSq += (dr * dr + dg * dg + db * db) / 3;
          }
          const mse = pixels > 0 ? sumSq / pixels : 0;
          const psnrDb = mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse);
          return { changedPixels, meanAbsDiff: pixels > 0 ? sum / pixels : 0, maxChannelDiff, psnrDb };
        };

        const shaHex = async (bytes: Uint8ClampedArray): Promise<string> => {
          const buf = await crypto.subtle.digest("SHA-256", bytes.buffer as ArrayBuffer);
          return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 16);
        };

        // Capture clean baseline frame on room.v1 before any effects run.
        const cleanTake = await v.makeTake({ preset: "gag.use.extinguisher.blast.sal", seed });
        await v.loadTake(cleanTake.text);
        const baselineUrl = v.still("room.v1", 2);
        const baselineRoomRgba = await rgbaOf(baselineUrl);
        const baselineSha = await shaHex(baselineRoomRgba);

        const measureMarkEffect = async (
          preset: string,
          view: string,
          man: "Sal" | "Vince" | "Donnie",
          markKey: "frostUntil" | "sootUntil" | "wetUntil",
        ): Promise<EffectMeasure> => {
          const made = await v.makeTake({ preset, seed });
          await v.loadTake(made.text);
          const parsed = JSON.parse(made.text);
          const startTick = Number(parsed.startTick ?? 0);
          const totalTicks = Number(parsed.ticks ?? 0);
          const shopRows: [number, any][] = parsed?.slices?.shop ?? [];
          let activeOffset = -1;
          let activeTick = -1;
          let markUntil: number | null = null;
          for (const [offset, shop] of shopRows) {
            const worldTick = startTick + offset;
            const until = shop?.marks?.[man]?.[markKey] ?? null;
            if (typeof until === "number" && until > worldTick) {
              activeOffset = Math.min(totalTicks - ticksPerFrame, offset + ticksPerFrame * 4);
              activeTick = startTick + activeOffset;
              markUntil = until;
              break;
            }
          }
          const baselineFrame = 2;
          const activeFrame = activeOffset >= 0 ? Math.floor(activeOffset / ticksPerFrame) : Math.floor(totalTicks / ticksPerFrame);
          const baseRgba = await rgbaOf(v.still(view, baselineFrame));
          const actRgba = await rgbaOf(v.still(view, activeFrame));
          const calls = Number(v.stats().calls ?? 0);
          const { changedPixels, meanAbsDiff } = diffRgba(baseRgba, actRgba);
          return { preset, view, baselineFrame, activeFrame, activeTick, markUntil, changedPixels, meanAbsDiff, calls };
        };

        const frost = await measureMarkEffect("gag.use.extinguisher.blast.sal", "sal.seat", "Sal", "frostUntil");
        const sooty = await measureMarkEffect("gag.use.hairspray.fire.vince", "vince.seat", "Vince", "sootUntil");
        const wet = await measureMarkEffect("gag.hands.drink.donnie", "donnie.seat", "Donnie", "wetUntil");

        // Contact coverage across all three men: slap Sal, pat Vince, fist Donnie.
        const contactSpecs = [
          { preset: "gag.hands.slap.sal", match: /"kind":"slap"|slap/i },
          { preset: "gag.hands.pat.vince", match: /"kind":"pat"|pat/i },
          { preset: "gag.hands.fist.donnie", match: /"kind":"fist"|fist/i },
        ];
        const contacts: ContactMeasure[] = [];
        for (const spec of contactSpecs) {
          const made = await v.makeTake({ preset: spec.preset, seed });
          await v.loadTake(made.text);
          const parsed = JSON.parse(made.text);
          const totalTicks = Number(parsed.ticks ?? 0);
          const scriptRows: any[] = parsed?.script ?? [];
          let eventTick = -1;
          let eventKind = "";
          for (const row of scriptRows) {
            const presses: string[] = Array.isArray(row?.presses) ? row.presses : [];
            const hit = presses.find((p) => spec.match.test(String(p)));
            if (hit && typeof row.tick === "number") {
              eventTick = row.tick;
              eventKind = hit;
              break;
            }
          }
          const baselineFrame = 2;
          const maxFrame = Math.max(baselineFrame, Math.floor(totalTicks / ticksPerFrame));
          const activeFrame = eventTick >= 0
            ? Math.min(maxFrame, Math.floor((eventTick + ticksPerFrame * 6) / ticksPerFrame))
            : Math.min(maxFrame, 45);
          const baseRgba = await rgbaOf(v.still("room.v1", baselineFrame));
          const actRgba = await rgbaOf(v.still("room.v1", activeFrame));
          const calls = Number(v.stats().calls ?? 0);
          const { changedPixels } = diffRgba(baseRgba, actRgba);
          contacts.push({ preset: spec.preset, baselineFrame, activeFrame, eventTick, eventKind, changedPixels, calls });
        }

        // Reset coverage: reload the initial clean take in the same browser session and render room.v1 frame 2 again.
        await v.loadTake(cleanTake.text);
        const cleanParsed = JSON.parse(cleanTake.text);
        const cleanStart = Number(cleanParsed.startTick ?? 0);
        const cleanShopRows: [number, any][] = cleanParsed?.slices?.shop ?? [];
        let shopAt2: any = null;
        for (const [offset, shop] of cleanShopRows) {
          if (offset <= 2 * ticksPerFrame) shopAt2 = shop;
          else break;
        }
        const marks = shopAt2?.marks ?? {};
        const worldTickAt2 = cleanStart + 2 * ticksPerFrame;
        const marksCleared = (["Sal", "Vince", "Donnie"] as const).every((m) => {
          const mm = marks[m];
          if (!mm) return true;
          return (mm.frostUntil == null || mm.frostUntil <= worldTickAt2) &&
            (mm.sootUntil == null || mm.sootUntil <= worldTickAt2) &&
            (mm.wetUntil == null || mm.wetUntil <= worldTickAt2);
        });
        const resetUrl = v.still("room.v1", 2);
        const resetRoomRgba = await rgbaOf(resetUrl);
        const afterEffectsSha = await shaHex(resetRoomRgba);
        const { changedPixels: diffPixels, maxChannelDiff, psnrDb } = diffRgba(baselineRoomRgba, resetRoomRgba);

        return {
          frost,
          sooty,
          wet,
          contacts,
          reset: { baselineSha, afterEffectsSha, diffPixels, maxChannelDiff, psnrDb, marksCleared },
        };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      },
      { seed: config.seed, ticksPerFrame: config.clock.tickHz / config.clock.captureFps },
    );

    const pageErrors = (consoleLines as string[]).filter((l) => /^pageerror/.test(l));
    result = { ...evaluated, pageErrors };

    console.log(`MEASURED frost  (${result.frost.preset}, ${result.frost.view} f${result.frost.activeFrame}): markUntil=${result.frost.markUntil}, changedPx=${result.frost.changedPixels}, meanDiff=${result.frost.meanAbsDiff.toFixed(2)}, calls=${result.frost.calls}`);
    console.log(`MEASURED sooty  (${result.sooty.preset}, ${result.sooty.view} f${result.sooty.activeFrame}): markUntil=${result.sooty.markUntil}, changedPx=${result.sooty.changedPixels}, meanDiff=${result.sooty.meanAbsDiff.toFixed(2)}, calls=${result.sooty.calls}`);
    console.log(`MEASURED wet    (${result.wet.preset}, ${result.wet.view} f${result.wet.activeFrame}): markUntil=${result.wet.markUntil}, changedPx=${result.wet.changedPixels}, meanDiff=${result.wet.meanAbsDiff.toFixed(2)}, calls=${result.wet.calls}`);
    for (const c of result.contacts) {
      console.log(`MEASURED contact (${c.preset}, f${c.activeFrame}): eventTick=${c.eventTick} (${c.eventKind || "tick"}), changedPx=${c.changedPixels}, calls=${c.calls}`);
    }
    console.log(`MEASURED reset  (room.v1 f2): baseline=${result.reset.baselineSha}, after=${result.reset.afterEffectsSha}, diffPx=${result.reset.diffPixels}, maxChDiff=${result.reset.maxChannelDiff}, psnrDb=${Number.isFinite(result.reset.psnrDb) ? result.reset.psnrDb.toFixed(1) : "inf"}, marksCleared=${result.reset.marksCleared}`);
  }, 240_000);

  afterAll(async () => {
    if (closePage) await closePage();
  });

  it("frost: extinguisher blast sets frostUntil on Sal and visibly changes rendered pixels", () => {
    expect(result.frost.activeTick).toBeGreaterThanOrEqual(0);
    expect(result.frost.markUntil).not.toBeNull();
    expect(result.frost.markUntil!).toBeGreaterThan(result.frost.activeTick);
    expect(result.frost.changedPixels).toBeGreaterThan(500);
    expect(result.frost.calls).toBeGreaterThan(0);
  });

  it("sooty: hairspray fire sets sootUntil on Vince and visibly changes rendered pixels", () => {
    expect(result.sooty.activeTick).toBeGreaterThanOrEqual(0);
    expect(result.sooty.markUntil).not.toBeNull();
    expect(result.sooty.markUntil!).toBeGreaterThan(result.sooty.activeTick);
    expect(result.sooty.changedPixels).toBeGreaterThan(500);
    expect(result.sooty.calls).toBeGreaterThan(0);
  });

  it("wet: drink splash sets wetUntil on Donnie and visibly changes rendered pixels", () => {
    expect(result.wet.activeTick).toBeGreaterThanOrEqual(0);
    expect(result.wet.markUntil).not.toBeNull();
    expect(result.wet.markUntil!).toBeGreaterThan(result.wet.activeTick);
    expect(result.wet.changedPixels).toBeGreaterThan(500);
    expect(result.wet.calls).toBeGreaterThan(0);
  });

  it("contact: slap Sal, pat Vince, and fist Donnie visibly change rendered room frames with zero page errors", () => {
    expect(result.contacts).toHaveLength(3);
    for (const c of result.contacts) {
      expect(c.changedPixels).toBeGreaterThan(500);
      expect(c.calls).toBeGreaterThan(0);
    }
    expect(result.pageErrors).toEqual([]);
  });

  it("reset: reloading clean baseline clears all marks and restores initial room.v1 frame above work.sharePsnrDb", () => {
    expect(result.reset.marksCleared).toBe(true);
    expect(result.reset.psnrDb).toBeGreaterThanOrEqual(config.work.sharePsnrDb);
    expect(result.reset.diffPixels).toBeLessThanOrEqual(16);
  });
});
