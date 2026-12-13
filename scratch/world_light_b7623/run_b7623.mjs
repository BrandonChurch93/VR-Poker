// B7621 / B7623: ONE rough-tier start, 1 Vite + 1 Chromium, 4 fresh-load stills:
//   1. over_base    (2720x1530, night.first, seed 1987, tick 38936, Donnie over eye, lights.ts as-is)
//   2. over_changed (same, with l.1641-1653 served by page.route)
//   3. v1_base      (1280x720, hand.before-draw, seed 1987, tick 33, room.v1, lights.ts as-is)
//   4. v1_changed   (same, with l.1641-1653 served by page.route)
// Nothing edited under src, config, or tests. Stills stay on /dev/shm/b7623_out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { launch } from "/dev/shm/b7623_tree/tools/lib/browser.mjs";

const TREE = "/dev/shm/b7623_tree";
const OUT = "/dev/shm/b7623_out";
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

const memBefore = readMemAvailMB();
const rootBefore = readRootFreeMB();
let memLeast = memBefore;
let rootLeast = rootBefore;
let abortedReason = null;

const sampleResources = () => {
  const m = readMemAvailMB();
  const r = readRootFreeMB();
  if (m >= 0 && m < memLeast) memLeast = m;
  if (r >= 0 && r < rootLeast) rootLeast = r;
  if (m >= 0 && m < 1600) abortedReason = `MEM_LOW_${m}MB`;
  if (r >= 0 && r < 1000) abortedReason = `ROOT_LOW_${r}MB`;
  return { m, r };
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

function patchLightsJs(src) {
  const c1 = src.includes(OLD_UP);
  const c2 = src.includes(OLD_BOUNCE);
  const c3 = src.includes(OLD_DONNIE_L);
  if (!c1 || !c2 || !c3) {
    throw new Error(`ROUTE_PATCH_MISS c1=${c1} c2=${c2} c3=${c3}`);
  }
  return src.replace(OLD_UP, NEW_UP).replace(OLD_BOUNCE, NEW_BOUNCE).replace(OLD_DONNIE_L, "");
}

const server = await createServer({
  root: TREE,
  cacheDir: `${OUT}/vite`,
  logLevel: "warn",
  server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [TREE, "/home/user/workspace/VR-Poker"] } },
});
await server.listen();
console.log(`B7623 server up ${sec()}s | memBefore=${memBefore}MB rootBefore=${rootBefore}MB`);

// B7636 (4)(b)-(c): verify every route pattern against Vite-served /src/world/lights.ts BEFORE any still.
{
  const preResp = await fetch("http://127.0.0.1:5199/src/world/lights.ts", { cache: "no-store" });
  const preText = await preResp.text();
  const n1 = preText.split(OLD_UP).length - 1;
  const n2 = preText.split(OLD_BOUNCE).length - 1;
  const n3 = preText.split(OLD_DONNIE_L).length - 1;
  console.log(`PRECHECK served /src/world/lights.ts len=${preText.length} n1=${n1} n2=${n2} n3=${n3}`);
  if (n1 !== 1 || n2 !== 1 || n3 !== 1) {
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
    name: "over_base",
    changed: false,
    w: 2720,
    h: 1530,
    preset: "night.first",
    seed: 1987,
    tick: 38936,
    autoplay: true,
    cam: { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 },
    view: "eyes",
    captionsOff: true,
  },
  {
    name: "over_changed",
    changed: true,
    w: 2720,
    h: 1530,
    preset: "night.first",
    seed: 1987,
    tick: 38936,
    autoplay: true,
    cam: { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 },
    view: "eyes",
    captionsOff: true,
  },
  {
    name: "v1_base",
    changed: false,
    w: 1280,
    h: 720,
    preset: "hand.before-draw",
    seed: 1987,
    tick: 33,
    autoplay: false,
    cam: null,
    view: "room.v1",
    captionsOff: false,
  },
  {
    name: "v1_changed",
    changed: true,
    w: 1280,
    h: 720,
    preset: "hand.before-draw",
    seed: 1987,
    tick: 33,
    autoplay: false,
    cam: null,
    view: "room.v1",
    captionsOff: false,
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

    if (shot.changed) {
      await page.route("**/src/world/lights.ts*", async (route) => {
        const headers = { ...route.request().headers() };
        delete headers["if-none-match"];
        delete headers["if-modified-since"];
        const resp = await route.fetch({ headers });
        const body = await resp.text();
        const patched = patchLightsJs(body);
        routeHits += 1;
        await route.fulfill({ response: resp, body: patched });
      });
    }

    const q = new URLSearchParams({
      mode: "capture",
      tier: "rough",
      w: String(shot.w),
      h: String(shot.h),
      preset: shot.preset,
      seed: String(shot.seed),
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
    await page.evaluate(() => window.vrPoker.ready);

    // Read back served /src/world/lights.ts from inside the page to prove route text
    const readback = await page.evaluate(async () => {
      const txt = await (await fetch("/src/world/lights.ts", { cache: "no-store" })).text();
      const idx = txt.indexOf("const upExpr");
      if (idx < 0) return "NOT_FOUND_upExpr";
      return txt.slice(idx, idx + 1500);
    });
    console.log(`READBACK[${shot.name}] routeHits=${routeHits} hasBsDonnieL=${readback.includes("bsDonnieL")} hasWorldPosZ=${readback.includes("vBodySkinWorldPos.z")}`);
    if (shot.changed) {
      console.log(`--- READBACK_TEXT[${shot.name}] ---\n${readback}\n--- END_READBACK[${shot.name}] ---`);
    }

    if (shot.autoplay) {
      await page.evaluate(() => window.vrPoker.setAutoplay(true));
    }
    let at = await page.evaluate(() => window.vrPoker.state().tick);
    while (at < shot.tick) {
      const n = Math.min(2000, shot.tick - at);
      at = await page.evaluate((stepN) => {
        window.vrPoker.step(stepN);
        return window.vrPoker.state().tick;
      }, n);
    }

    if (shot.captionsOff) {
      await page.evaluate(() => window.vrPoker.setCaptions(false));
    }
    if (shot.cam) {
      await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), shot.cam);
    }

    const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), shot.view);
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    const outPath = `${OUT}/${shot.name}.png`;
    writeFileSync(outPath, png);

    if (shot.captionsOff) {
      await page.evaluate(() => window.vrPoker.setCaptions(true));
    }
    const afterTick = await page.evaluate(() => window.vrPoker.state().tick);
    const { m, r } = sampleResources();
    console.log(
      `SHOT[${shot.name}] tick=${at}/${afterTick} bytes=${png.length} shotSec=${((Date.now() - tShot) / 1000).toFixed(2)}s totalSec=${sec()}s mem=${m}MB root=${r}MB`
    );

    await ctx.close();
    if (abortedReason) throw new Error(`ABORTED_${abortedReason}`);
  }

  // Pixel measurements via Python PIL
  const pyCode = `
import json, math
from PIL import Image

def s2l(v):
    c = v / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def box_stats(im, box):
    x0, y0, x1, y1 = box
    crop = im.crop((x0, y0, x1, y1)).convert("RGB")
    px = list(crop.getdata())
    n = len(px)
    sr = sum(p[0] for p in px) / n
    sg = sum(p[1] for p in px) / n
    sb = sum(p[2] for p in px) / n
    lr = sum(s2l(p[0]) for p in px) / n
    lg = sum(s2l(p[1]) for p in px) / n
    lb = sum(s2l(p[2]) for p in px) / n
    return {
        "n": n,
        "srgb": [round(sr, 2), round(sg, 2), round(sb, 2)],
        "lin_px": [round(lr, 6), round(lg, 6), round(lb, 6)],
        "lin_mean": [round(s2l(sr), 6), round(s2l(sg), 6), round(s2l(sb), 6)],
    }

def ratio(a, b):
    return [round(a[i] / b[i], 3) if b[i] > 1e-9 else None for i in range(3)]

def diff_stats(im1, im2, hand_boxes):
    p1 = im1.convert("RGB").load()
    p2 = im2.convert("RGB").load()
    w, h = im1.size
    tot = 0
    out = 0
    max_d = 0
    minx, miny, maxx, maxy = w, h, -1, -1
    out_minx, out_miny, out_maxx, out_maxy = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            a = p1[x, y]
            b = p2[x, y]
            d = max(abs(a[0] - b[0]), abs(a[1] - b[1]), abs(a[2] - b[2]))
            if d > 0:
                tot += 1
                if d > max_d: max_d = d
                if x < minx: minx = x
                if y < miny: miny = y
                if x > maxx: maxx = x
                if y > maxy: maxy = y
                inside = False
                for (hx0, hy0, hx1, hy1) in hand_boxes:
                    if hx0 <= x < hx1 and hy0 <= y < hy1:
                        inside = True
                        break
                if not inside:
                    out += 1
                    if x < out_minx: out_minx = x
                    if y < out_miny: out_miny = y
                    if x > out_maxx: out_maxx = x
                    if y > out_maxy: out_maxy = y
    return {
        "totalDiffPx": tot,
        "maxAbsChannelDiff": max_d,
        "allDiffBbox": [minx, miny, maxx, maxy] if tot > 0 else None,
        "outsideHandBoxesPx": out,
        "outsideDiffBbox": [out_minx, out_miny, out_maxx, out_maxy] if out > 0 else None,
    }

def skin_mask_stats(im_base, im_chg, search_box):
    x0, y0, x1, y1 = search_box
    pb = im_base.convert("RGB").load()
    pc = im_chg.convert("RGB").load()
    pts = []
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b = pb[x, y]
            if r > 95 and (r - g) > 20 and (r - b) > 25:
                pts.append((x, y))
    if not pts:
        return {"n": 0}
    def agg(p):
        n = len(pts)
        sr = sum(p[x, y][0] for x, y in pts) / n
        sg = sum(p[x, y][1] for x, y in pts) / n
        sb = sum(p[x, y][2] for x, y in pts) / n
        lr = sum(s2l(p[x, y][0]) for x, y in pts) / n
        lg = sum(s2l(p[x, y][1]) for x, y in pts) / n
        lb = sum(s2l(p[x, y][2]) for x, y in pts) / n
        return {"srgb": [round(sr, 2), round(sg, 2), round(sb, 2)], "lin_px": [round(lr, 6), round(lg, 6), round(lb, 6)], "lin_mean": [round(s2l(sr), 6), round(s2l(sg), 6), round(s2l(sb), 6)]}
    xs = [x for x, _ in pts]; ys = [y for _, y in pts]
    return {"n": len(pts), "bbox": [min(xs), min(ys), max(xs), max(ys)], "base": agg(pb), "changed": agg(pc)}

ob = Image.open("/dev/shm/b7623_out/over_base.png")
oc = Image.open("/dev/shm/b7623_out/over_changed.png")
vb = Image.open("/dev/shm/b7623_out/v1_base.png")
vc = Image.open("/dev/shm/b7623_out/v1_changed.png")

over_R_box = [1080, 300, 1380, 560]
over_L_box = [2360, 330, 2600, 450]
v1_R_box = [852, 446, 878, 465]
v1_L_box = [912, 482, 954, 505]

oRb, oLb = box_stats(ob, over_R_box), box_stats(ob, over_L_box)
oRc, oLc = box_stats(oc, over_R_box), box_stats(oc, over_L_box)
vRb, vLb = box_stats(vb, v1_R_box), box_stats(vb, v1_L_box)
vRc, vLc = box_stats(vc, v1_R_box), box_stats(vc, v1_L_box)

v1_skin_R = skin_mask_stats(vb, vc, [820, 430, 895, 480])
v1_skin_L = skin_mask_stats(vb, vc, [895, 465, 970, 520])

res = {
    "over": {
        "base": {"R": oRb, "L": oLb, "L_over_R_lin_px": ratio(oLb["lin_px"], oRb["lin_px"]), "L_over_R_lin_mean": ratio(oLb["lin_mean"], oRb["lin_mean"])},
        "changed": {"R": oRc, "L": oLc, "L_over_R_lin_px": ratio(oLc["lin_px"], oRc["lin_px"]), "L_over_R_lin_mean": ratio(oLc["lin_mean"], oRc["lin_mean"])},
        "diff": diff_stats(ob, oc, [[600, 150, 1650, 950], [1850, 150, 2720, 950]]),
    },
    "v1": {
        "base": {"R": vRb, "L": vLb, "L_over_R_lin_px": ratio(vLb["lin_px"], vRb["lin_px"]), "L_over_R_lin_mean": ratio(vLb["lin_mean"], vRb["lin_mean"])},
        "changed": {"R": vRc, "L": vLc, "L_over_R_lin_px": ratio(vLc["lin_px"], vRc["lin_px"]), "L_over_R_lin_mean": ratio(vLc["lin_mean"], vRc["lin_mean"])},
        "skinCutFallback": {"R": v1_skin_R, "L": v1_skin_L},
        "diff": diff_stats(vb, vc, [[820, 430, 975, 525]]),
    },
}
print("MEASURE_JSON:" + json.dumps(res, indent=2))
`;
  const pyOut = execFileSync("python3", ["-c", pyCode], { encoding: "utf8" });
  console.log(pyOut);
} catch (e) {
  code = abortedReason ? 2 : 1;
  console.log(`B7623 ERROR code=${code} msg=${String(e?.message || e)}`);
}

clearInterval(timer);
const endRes = sampleResources();
await close().catch(() => {});
await server.close().catch(() => {});
console.log(
  `B7623 SUMMARY exit=${code} sec=${sec()}s memBefore=${memBefore}MB memLeast=${memLeast}MB rootBefore=${rootBefore}MB rootAfter=${endRes.r}MB aborted=${abortedReason}`
);
process.exit(code);
