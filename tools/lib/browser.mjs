// Launches the workspace's pinned browser with WebGL2 drawn in software, the one render path of the cloud
// (kit/05-ARCHITECTURE.md, Stack). Nothing here downloads a browser.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { findBrowser } from "./paths.mjs";

export const browserArgs = [
  "--use-gl=angle",
  "--use-angle=swiftshader",
  "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist",
  "--enable-webgl",
  "--disable-gpu-vsync",
  "--disable-frame-rate-limit",
  "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding",
  "--disable-backgrounding-occluded-windows",
  "--force-color-profile=srgb",
  "--force-device-scale-factor=1",
  "--hide-scrollbars",
  "--mute-audio",
  "--autoplay-policy=no-user-gesture-required",
];

export const browserVersion = () => {
  const exe = findBrowser();
  try {
    return { path: exe, version: execFileSync(exe, ["--version"], { encoding: "utf8" }).trim() };
  } catch (e) {
    return { path: exe, version: `unknown (${e.message.split("\n")[0]})` };
  }
};

/**
 * The two flags that take the browser's frame limit away. Capture wants them: it draws each frame when it is
 * asked, and nothing should wait for a screen's beat. A page that draws in its own requestAnimationFrame loop
 * does not: MEASURED (Dec 2, 2026, this browser, the software GPU) such a loop then runs some thousands of
 * frames a second, faster than the software GPU draws them, and `page.screenshot` does not come back (timed
 * out at 15 s on a page drawing two small quads a frame; 2,176 frames in 0.5 s). Without
 * --disable-frame-rate-limit the same page ran 32 frames in 0.5 s and the screenshot came back in 77 ms.
 */
export const FRAME_LIMIT_OFF = ["--disable-gpu-vsync", "--disable-frame-rate-limit"];

/** The browser's arguments. `frameLimit: true` leaves the frame limit on (see FRAME_LIMIT_OFF). */
export const argsFor = ({ frameLimit = false, extraArgs = [] } = {}) => [...browserArgs.filter((a) => !frameLimit || !FRAME_LIMIT_OFF.includes(a)), ...extraArgs];

const browserPids = new WeakMap();

/**
 * Closes a launched browser cleanly within a bounded grace window.
 * Headless Chromium with SwiftShader WebGL2 + WebXR can stall past 10 s in Playwright's
 * `<gracefully close start>` even after its page has already closed; if the browser process
 * has not exited within `graceMs`, terminate it cleanly so `browser.close()` resolves and
 * leaves no orphan Chromium process.
 */
export const closeBrowser = async (browser, { graceMs = 2500 } = {}) => {
  if (!browser) return;
  const pid = browserPids.get(browser) ?? null;
  let settled = false;
  const closing = browser
    .close()
    .catch(() => {})
    .finally(() => {
      settled = true;
    });
  if (!pid) {
    await closing;
    return;
  }
  await new Promise((resolve) => {
    const t = setTimeout(resolve, graceMs);
    t.unref?.();
    closing.then(() => {
      clearTimeout(t);
      resolve();
    });
  });
  if (!settled) {
    try {
      process.kill(pid, "SIGTERM");
    } catch {
      // already gone
    }
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 500);
      t.unref?.();
      closing.then(() => {
        clearTimeout(t);
        resolve();
      });
    });
    if (!settled) {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
        // already gone
      }
      await closing;
    }
  }
};

/**
 * `frameLimit: true` is for a page that runs its own requestAnimationFrame loop and is to be photographed
 * with `page.screenshot` (a bench page, a signed-out page). Capture and every measure leave it false.
 */
export const launch = async ({ width = 1280, height = 720, extraArgs = [], frameLimit = false } = {}) => {
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true, args: argsFor({ frameLimit, extraArgs }) });
  try {
    const cdp = await browser.newBrowserCDPSession();
    const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
    const main = processInfo?.find((p) => p.type === "browser");
    if (main?.id) browserPids.set(browser, main.id);
    await cdp.detach().catch(() => {});
  } catch {
    // non-fatal; closeBrowser falls back to plain browser.close()
  }
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleLines = [];
  page.on("console", (m) => consoleLines.push(`${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => consoleLines.push(`pageerror: ${e.message}`));
  return { browser, context, page, consoleLines, executablePath, close: () => closeBrowser(browser) };
};
