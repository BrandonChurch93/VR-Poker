// B7648: ONE rough-tier start, 1 Vite + 1 Chromium, 2 fresh-load Donnie over stills:
//   1. over_nocap          (2720x1530, night.first, seed 1987, tick 38936, l.1641-1653 + capStart/capKnee=0)
//   2. over_nocap_noshadow (same + lamp.castShadow = false)
// Nothing edited under src, config, or tests. Stills stay on /dev/shm/b7648_out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { launch } from "/dev/shm/b7623_tree/tools/lib/browser.mjs";

const TREE = "/dev/shm/b7623_tree";
const OUT = "/dev/shm/b7648_out";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);

const readMemAvailMB = () => {
  const txt = readFileSync("/proc/meminfo", "utf8");
  const m = txt.match(/^MemAvailable:\s+(\d+)\s+kB$/m);
  return m ? Math.floor(Number(m[1]) / 1024) : -1;
};
const readRootFreeMB = () => {
  const out = execFileSync("df", ["-m", "/"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};
const readShmFreeMB = () => {
  const out = execFileSync("df", ["-m", "/dev/shm"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};

const memBefore = readMemAvailMB();
const rootBefore = readRootFreeMB();
const shmBefore = readShmFreeMB();
let memLeast = memBefore;
let rootLeast = rootBefore;
let shmLeast = shmBefore;
let abortedReason = null;

const sampleResources = () => {
  const m = readMemAvailMB();
  const r = readRootFreeMB();
  const s = readShmFreeMB();
  if (m >= 0 && m < memLeast) memLeast = m;
  if (r >= 0 && r < rootLeast) rootLeast = r;
  if (s >= 0 && s < shmLeast) shmLeast = s;
  if (m >= 0 && m < 1600) abortedReason = `MEM_LOW_${m}MB`;
  if (r >= 0 && r < 1000) abortedReason = `ROOT_LOW_${r}MB`;
  return { m, r, s };
};

const OLD_UP = '"float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"';
const NEW_UP = '"float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;"';
const OLD_BOUNCE = 'const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";';
const NEW_BOUNCE = 'const bounceSide = "";';
const OLD_DONNIE_L =
  "    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\\n" +
  "    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\\n" +
  "    reflectedLight.directDiffuse *= bsDonnieLScale;\\n" +
  "    reflectedLight.indirectDiffuse *= bsDonnieLScale;\\n";
const OLD_CAP_START = "capStart: 0.04,";
const NEW_CAP_START = "capStart: 0,";
const OLD_CAP_KNEE = "capKnee: 0.068,";
const NEW_CAP_KNEE = "capKnee: 0,";
const OLD_LAMP_SHADOW = "lamp.castShadow = true;";
const NEW_LAMP_SHADOW = "lamp.castShadow = false;";

function patchLightsJs(src, noShadow) {
  const c1 = src.split(OLD_UP).length - 1;
  const c2 = src.split(OLD_BOUNCE).length - 1;
  const c3 = src.split(OLD_DONNIE_L).length - 1;
  const c4 = src.split(OLD_CAP_START).length - 1;
  const c5 = src.split(OLD_CAP_KNEE).length - 1;
  const c6 = src.split(OLD_LAMP_SHADOW).length - 1;
  if (c1 !== 1 || c2 !== 1 || c3 !== 1 || c4 !== 1 || c5 !== 1 || (noShadow && c6 !== 1)) {
    throw new Error(`ROUTE_PATCH_MISS c1=${c1} c2=${c2} c3=${c3} c4=${c4} c5=${c5} c6=${c6} noShadow=${noShadow}`);
  }
  let out = src
    .replace(OLD_UP, NEW_UP)
    .replace(OLD_BOUNCE, NEW_BOUNCE)
    .replace(OLD_DONNIE_L, "")
    .replace(OLD_CAP_START, NEW_CAP_START)
    .replace(OLD_CAP_KNEE, NEW_CAP_KNEE);
  if (noShadow) out = out.replace(OLD_LAMP_SHADOW, NEW_LAMP_SHADOW);
  return out;
}

const server = await createServer({
  root: TREE,
  cacheDir: `${OUT}/vite`,
  logLevel: "warn",
  server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [TREE, "/home/user/workspace/VR-Poker"] } },
});
await server.listen();
console.log(`B7648 server up ${sec()}s | memBefore=${memBefore}MB rootBefore=${rootBefore}MB shmBefore=${shmBefore}MB`);

// B7636 (4)(b)-(c): test every pattern against Vite-served /src/world/lights.ts BEFORE any still.
{
  const preResp = await fetch("http://127.0.0.1:5199/src/world/lights.ts", { cache: "no-store" });
  const preText = await preResp.text();
  const n1 = preText.split(OLD_UP).length - 1;
  const n2 = preText.split(OLD_BOUNCE).length - 1;
  const n3 = preText.split(OLD_DONNIE_L).length - 1;
  const n4 = preText.split(OLD_CAP_START).length - 1;
  const n5 = preText.split(OLD_CAP_KNEE).length - 1;
  const n6 = preText.split(OLD_LAMP_SHADOW).length - 1;
  console.log(`PRECHECK served /src/world/lights.ts len=${preText.length} n1=${n1} n2=${n2} n3=${n3} n4=${n4} n5=${n5} n6=${n6}`);
  if (n1 !== 1 || n2 !== 1 || n3 !== 1 || n4 !== 1 || n5 !== 1 || n6 !== 1) {
    const missPath = `${OUT}/served_lights_miss.js`;
    writeFileSync(missPath, preText);
    console.log(`PRECHECK_MISS dumped served text to ${missPath}`);
    await server.close().catch(() => {});
    process.exit(3);
  }
}

const { browser, context: initContext, close } = await launch({ width: 1920, height: 1080 });
await initContext.close();

const timer = setInterval(() => {
  sampleResources();
}, 1500);
timer.unref?.();

const SHOTS = [
  {
    name: "over_nocap",
    noShadow: false,
    w: 2720,
    h: 1530,
    preset: "night.first",
    seed: 1987,
    tick: 38936,
    cam: { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 },
    view: "eyes",
  },
  {
    name: "over_nocap_noshadow",
    noShadow: true,
    w: 2720,
    h: 1530,
    preset: "night.first",
    seed: 1987,
    tick: 38936,
    cam: { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 },
    view: "eyes",
  },
];

let code = 0;
try {
  for (const shot of SHOTS) {
    sampleResources();
    if (abortedReason) throw new Error(`ABORTED_${abortedReason}`);

    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    let routeHits = 0;

    await page.route("**/src/world/lights.ts*", async (route) => {
      const headers = { ...route.request().headers() };
      delete headers["if-none-match"];
      delete headers["if-modified-since"];
      const resp = await route.fetch({ headers });
      const body = await resp.text();
      const patched = patchLightsJs(body, shot.noShadow);
      routeHits += 1;
      await route.fulfill({ response: resp, body: patched });
    });

    const q = new URLSearchParams({
      mode: "capture",
      tier: "rough",
      w: String(shot.w),
      h: String(shot.h),
      preset: shot.preset,
      seed: String(shot.seed),
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 90000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
    await page.evaluate(() => window.vrPoker.ready);

    const readback = await page.evaluate(async () => {
      const txt = await (await fetch("/src/world/lights.ts", { cache: "no-store" })).text();
      return {
        hasBsDonnieL: txt.includes("bsDonnieL"),
        hasWorldPosZ: txt.includes("vBodySkinWorldPos.z"),
        hasCap04: txt.includes("capStart: 0.04,"),
        hasKnee068: txt.includes("capKnee: 0.068,"),
        hasLampCastTrue: txt.includes("lamp.castShadow = true;"),
        hasLampCastFalse: txt.includes("lamp.castShadow = false;"),
      };
    });
    console.log(`READBACK[${shot.name}] routeHits=${routeHits} ${JSON.stringify(readback)}`);

    await page.evaluate(() => window.vrPoker.setAutoplay(true));
    let at = await page.evaluate(() => window.vrPoker.state().tick);
    while (at < shot.tick) {
      const n = Math.min(2000, shot.tick - at);
      at = await page.evaluate((stepN) => {
        window.vrPoker.step(stepN);
        return window.vrPoker.state().tick;
      }, n);
    }

    await page.evaluate(() => window.vrPoker.setCaptions(false));
    await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), shot.cam);

    const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), shot.view);
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    const outPath = `${OUT}/${shot.name}.png`;
    writeFileSync(outPath, png);

    await page.evaluate(() => window.vrPoker.setCaptions(true));
    const afterTick = await page.evaluate(() => window.vrPoker.state().tick);
    const { m, r, s } = sampleResources();
    console.log(
      `SHOT[${shot.name}] tick=${at}/${afterTick} bytes=${png.length} shotSec=${((Date.now() - tShot) / 1000).toFixed(2)}s totalSec=${sec()}s mem=${m}MB root=${r}MB shm=${s}MB`
    );

    await ctx.close();
    if (abortedReason) throw new Error(`ABORTED_${abortedReason}`);
  }
} catch (err) {
  code = 1;
  console.error("B7648 ERROR:", err && err.stack ? err.stack : err);
} finally {
  clearInterval(timer);
  await close().catch(() => {});
  await server.close().catch(() => {});
  const end = sampleResources();
  console.log(
    `B7648 SUMMARY exit=${code} sec=${sec()}s memBefore=${memBefore}MB memLeast=${memLeast}MB memAfter=${end.m}MB rootBefore=${rootBefore}MB rootLeast=${rootLeast}MB rootAfter=${end.r}MB shmBefore=${shmBefore}MB shmLeast=${shmLeast}MB aborted=${abortedReason}`
  );
  process.exit(code);
}
