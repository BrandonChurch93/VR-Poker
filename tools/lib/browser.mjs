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

export const launch = async ({ width = 1280, height = 720, extraArgs = [] } = {}) => {
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true, args: [...browserArgs, ...extraArgs] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleLines = [];
  page.on("console", (m) => consoleLines.push(`${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => consoleLines.push(`pageerror: ${e.message}`));
  return { browser, context, page, consoleLines, executablePath };
};
