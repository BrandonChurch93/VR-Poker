import type { Page as BrowserPage } from "playwright-core";

export const EMULATOR_START_PUMP_CAP = 400;
export const EMULATOR_START_READY_TIMEOUT_MS = 180_000;

interface EmulatedStartWindow {
  vrPoker: { ready: Promise<unknown> };
  vrPokerEmulator: { pump(frames?: number): number };
}

/**
 * B2627 (3): Waits for `vrPoker.ready` to resolve, then pumps the WebXR emulator until the first
 * frame is drawn (`document.body.dataset.picture === "game"`), which starts deferred sound and face
 * loading (`src/main.ts` `onDrawn`). Never ends silently: throws with the pump count and what is
 * still missing if readiness times out or the pump cap is exhausted.
 */
export const waitForEmulatedFirstFrame = async (
  page: BrowserPage,
  label: string,
  options: { pumpCap?: number; readyTimeoutMs?: number } = {},
): Promise<{ pumps: number; picture: string; readyMs: number }> => {
  const pumpCap = options.pumpCap ?? EMULATOR_START_PUMP_CAP;
  const readyTimeoutMs = options.readyTimeoutMs ?? EMULATOR_START_READY_TIMEOUT_MS;
  const t0 = performance.now();

  const readyOk = await Promise.race([
    page.evaluate(async () => {
      await (window as unknown as EmulatedStartWindow).vrPoker.ready;
      return true;
    }),
    new Promise<false>((resolve) => setTimeout(() => resolve(false), readyTimeoutMs)),
  ]);
  const readyMs = Math.round((performance.now() - t0) * 10) / 10;
  if (!readyOk) {
    const picture = await page.evaluate(() => document.body.dataset.picture ?? "").catch(() => "unknown");
    throw new Error(`${label}: setup timed out after ${readyTimeoutMs} ms (pumps=0 of ${pumpCap}, missing=vrPoker.ready, picture=${picture})`);
  }

  let pumps = 0;
  let picture = await page.evaluate(() => document.body.dataset.picture ?? "");
  while (picture !== "game" && pumps < pumpCap) {
    pumps++;
    picture = await page.evaluate(async () => {
      (window as unknown as EmulatedStartWindow).vrPokerEmulator.pump(1);
      await new Promise<void>((r) => queueMicrotask(r));
      return document.body.dataset.picture ?? "";
    });
    if (picture !== "game") await new Promise<void>((r) => setTimeout(r, 10));
  }

  if (picture !== "game") {
    throw new Error(`${label}: setup exhausted pump cap (pumps=${pumps} of ${pumpCap}, readyMs=${readyMs} ms, missing=first drawn frame, picture=${picture})`);
  }

  console.log(`MEASURED ${label}: readyMs=${readyMs} ms, pumps=${pumps} of ${pumpCap}, picture=${picture}`);
  return { pumps, picture, readyMs };
};
