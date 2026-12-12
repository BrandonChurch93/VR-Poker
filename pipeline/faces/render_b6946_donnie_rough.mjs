import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [BASE_DIR, TRIAL_DIR, OUT_DIR] = process.argv.slice(2);
if (!BASE_DIR || !TRIAL_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6946_donnie_rough.mjs <baseDistDir> <trialDistDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html", ".js": "application/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png",
  ".ttf": "font/ttf", ".woff2": "font/woff2", ".wasm": "application/wasm",
  ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp3": "audio/mpeg",
};

const startServer = async (distDir) => {
  const roots = [resolve(distDir), resolve("public")];
  const srv = createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    for (const r of roots) {
      const p = join(r, rel);
      if (existsSync(p) && statSync(p).isFile()) {
        res.writeHead(200, { "Content-Type": MIME[extname(p)] || "application/octet-stream" });
        res.end(readFileSync(p));
        return;
      }
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
};

const baseSrv = await startServer(BASE_DIR);
const trialSrv = await startServer(TRIAL_DIR);

const FOV = 13.3, DIST = 0.918;
const seatEye = [0, 1.15, 0.95];
const CELLS = [
  { name: "f1216_t2432", frame30: 1216, ticksNeeded: 2500 },
  { name: "t46284_f23142", frame30: 23142, ticksNeeded: 46290 },
];

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const captureBuild = async (baseUrl, tag) => {
  const page = await browser.newPage({ viewport: { width: 476, height: 357 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/?tier=rough&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

  const shots = await page.evaluate(async ({ seatEye, FOV, DIST, CELLS }) => {
    const v = window.vrPoker;
    await v.ready;
    v.setCaptions(false);
    v.setFormat(476, 357);
    const maxTicks = Math.max(...CELLS.map((c) => c.ticksNeeded));
    const tkC = await v.makeTake({ preset: "night.first", seed: 2, ticks: maxTicks, captions: false });
    await v.loadTake(tkC.text);

    const out = [];
    for (const cell of CELLS) {
      const fRes = await v.frame(cell.frame30);
      let root = window.vrPokerWorld?.lights?.group;
      while (root && root.parent) root = root.parent;
      const mount = root.getObjectByName("donnie_head_mount");
      if (!mount) throw new Error("mount not found: donnie_head_mount");
      root.updateMatrixWorld(true);
      const ballL = mount.getObjectByName("eyeball_L");
      const ballR = mount.getObjectByName("eyeball_R");
      const eL = ballL.matrixWorld.elements;
      const eR = ballR.matrixWorld.elements;
      const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
      const m = mount.matrixWorld.elements;
      let fx = m[8], fy = m[9], fz = m[10];
      const fl = Math.hypot(fx, fy, fz) || 1;
      fx /= fl; fy /= fl; fz /= fl;
      const toSeat = [seatEye[0] - mid[0], seatEye[1] - mid[1], seatEye[2] - mid[2]];
      if (fx * toSeat[0] + fy * toSeat[1] + fz * toSeat[2] < 0) {
        fx = -fx; fy = -fy; fz = -fz;
      }
      const camPos = [mid[0] + fx * DIST, mid[1] + fy * DIST, mid[2] + fz * DIST];
      v.setCamera(camPos, mid, FOV);
      const fRes2 = await v.frame(cell.frame30);
      root.updateMatrixWorld(true);
      const png = v.png();

      let headMesh = null;
      mount.traverse((o) => {
        if (o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) headMesh = o;
      });
      const w = {};
      if (headMesh?.morphTargetDictionary && headMesh?.morphTargetInfluences) {
        for (const [k, idx] of Object.entries(headMesh.morphTargetDictionary)) {
          const val = headMesh.morphTargetInfluences[idx];
          if (val !== undefined) w[k] = Number(val.toFixed(6));
        }
      }
      out.push({
        cell: cell.name,
        frame30: fRes2.index,
        tick: fRes2.tick,
        W: 476,
        H: 357,
        fov: FOV,
        camPos,
        camTarget: mid,
        weights: w,
        png,
      });
    }
    return out;
  }, { seatEye, FOV, DIST, CELLS });

  await page.close();
  const res = {};
  for (const s of shots) {
    const fname = `donnie_rough_${s.cell}_${tag}.png`;
    const b64 = s.png.replace(/^data:image\/png;base64,/, "");
    writeFileSync(join(OUT_DIR, fname), Buffer.from(b64, "base64"));
    const { png: _p, ...meta } = s;
    res[fname] = meta;
  }
  return { res, errors };
};

const t0 = Date.now();
const rBase = await captureBuild(baseSrv.url, "base");
const rTrial = await captureBuild(trialSrv.url, "trial");
const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

const allMeta = { ...rBase.res, ...rTrial.res };
writeFileSync(join(OUT_DIR, "meta_rough.json"), JSON.stringify(allMeta, null, 2));

await browser.close();
baseSrv.srv.close();
trialSrv.srv.close();

const summary = {};
for (const [k, v] of Object.entries(allMeta)) {
  summary[k] = {
    frame30: v.frame30,
    tick: v.tick,
    eyeBlink: [v.weights.eyeBlinkLeft, v.weights.eyeBlinkRight],
    eyeWide: [v.weights.eyeWideLeft, v.weights.eyeWideRight],
    eyeLookUp: [v.weights.eyeLookUpLeft, v.weights.eyeLookUpRight],
    eyeLookDown: [v.weights.eyeLookDownLeft, v.weights.eyeLookDownRight],
  };
}
console.log(JSON.stringify({ elapsed_s: Number(elapsed), errors: [...rBase.errors, ...rTrial.errors], summary }, null, 2));
