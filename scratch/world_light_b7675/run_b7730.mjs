import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { OLD_GRADE, OLD_BLOCK, NEW_BLOCK } from "./dry_check_b7713.mjs";

const NEW_GRADE_B7730 = OLD_GRADE.replace(
  "vec3(1.16, 1.02, 1.02)",
  "vec3(1.16, 1.02, 1.30)",
);
const OLD_MASK =
  'mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",';
const NEW_MASK =
  'mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.24, 0.30, diffuseColor.b)",';
const OLD_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.4;";
const NEW_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.16;";

const WORK = "/dev/shm/work_bfa3d3fa";
const LIGHTS = path.join(WORK, "src/world/lights.ts");
const SRC_GLB = path.join(WORK, "public/assets/men/donnie-body.rough.glb");
const MOD_GLB = "/tmp/donnie-body.rough.w028.glb";
const OUT_DIR = "/dev/shm/b7730_out";
fs.mkdirSync(OUT_DIR, { recursive: true });

function memAvailMB() {
  const m = fs.readFileSync("/proc/meminfo", "utf8").match(/^MemAvailable:\s+(\d+)\s+kB/m);
  return m ? Math.round(Number(m[1]) / 1024) : -1;
}

function makeWeightMeantRoughGlb(srcPath, dstPath) {
  const buf = fs.readFileSync(srcPath);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const mat = json.materials.find((m) => m.name === "donnie_painted");
  if (!mat) throw new Error("donnie_painted material not found");
  mat.extensions = mat.extensions || {};
  mat.extensions.KHR_materials_sheen = {
    sheenColorFactor: [0.28, 0.28, 0.28],
    sheenRoughnessFactor: 0.28,
  };
  let jsonBuf = Buffer.from(JSON.stringify(json), "utf8");
  const pad = (4 - (jsonBuf.length % 4)) % 4;
  if (pad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(pad, 0x20)]);
  const rest = buf.subarray(20 + jsonLen);
  const totalLen = 20 + jsonBuf.length + rest.length;
  const out = Buffer.alloc(totalLen);
  buf.copy(out, 0, 0, 12);
  out.writeUInt32LE(totalLen, 8);
  out.writeUInt32LE(jsonBuf.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  jsonBuf.copy(out, 20);
  rest.copy(out, 20 + jsonBuf.length);
  fs.writeFileSync(dstPath, out);
  console.log("WROTE_MOD_GLB", dstPath, "bytes=" + out.length, "sheen=", JSON.stringify(mat.extensions.KHR_materials_sheen));
}

function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) reject(new Error("vite timeout"));
        else setTimeout(tick, 300);
      });
    };
    tick();
  });
}

async function capturePair(browser, port, tag, modGlbBytes) {
  const baseUrl = `http://127.0.0.1:${port}/?mode=capture&tier=rough&w=1280&h=720&preset=hand.before-draw&seed=1987`;
  const overUrl = `http://127.0.0.1:${port}/?mode=capture&tier=rough&w=2720&h=1530&preset=hand.before-draw&seed=1987`;
  const results = [];
  for (const [label, url, view, ticks] of [
    [`v1_rough_${tag}`, baseUrl, { width: 1280, height: 720 }, 33],
    [`over_rough_${tag}`, overUrl, { width: 2720, height: 1530 }, 38936],
  ]) {
    const t0 = Date.now();
    const ctx = await browser.newContext({ viewport: view, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    let intercepted = 0;
    await page.route("**/assets/men/donnie-body.rough.glb*", async (route) => {
      intercepted++;
      await route.fulfill({
        status: 200,
        contentType: "model/gltf-binary",
        body: modGlbBytes,
      });
    });
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForFunction(() => Boolean(window.__VR_POKER_CAPTURE__), { timeout: 45000 });
    await page.evaluate(async ({ isOver, ticks }) => {
      const cap = window.__VR_POKER_CAPTURE__;
      await cap.waitReady();
      if (isOver) {
        cap.setCamera("room.over");
        cap.stepTo(ticks);
      } else {
        cap.setCamera("room.v1");
        cap.stepTo(ticks);
      }
      cap.render();
    }, { isOver: label.startsWith("over"), ticks });
    const outPath = path.join(OUT_DIR, `${label}.png`);
    await page.screenshot({ path: outPath });
    const mem = memAvailMB();
    const dt = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`CAPTURED ${label} dt=${dt}s mem=${mem}MB intercepted=${intercepted} errs=${errs.length}`);
    if (mem < 3000) throw new Error(`FLOOR_BREACH mem=${mem}MB`);
    await ctx.close();
    results.push({ label, outPath, mem, dt, intercepted });
  }
  return results;
}

const origLights = fs.readFileSync(LIGHTS, "utf8");
for (const [name, needle] of [
  ["OLD_GRADE", OLD_GRADE],
  ["OLD_BLOCK", OLD_BLOCK],
  ["OLD_MASK", OLD_MASK],
  ["OLD_NECK", OLD_NECK],
]) {
  const count = origLights.split(needle).length - 1;
  if (count !== 1) throw new Error(`DRY_MATCH_FAIL ${name} count=${count}`);
}
console.log("DRY_MATCH_B7730 oldGrade=1 oldBlock=1 oldMask=1 oldNeck=1");

const startMem = memAvailMB();
console.log("GATE_I_MEM_MB=" + startMem);
if (startMem < 5600) throw new Error(`GATE_I_FAIL mem=${startMem}MB < 5600MB`);

makeWeightMeantRoughGlb(SRC_GLB, MOD_GLB);
const modGlbBytes = fs.readFileSync(MOD_GLB);

const port = 4187;
const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--host", "127.0.0.1"], {
  cwd: WORK,
  stdio: "ignore",
  detached: false,
});

let browser = null;
try {
  await waitForServer(`http://127.0.0.1:${port}/`);
  browser = await chromium.launch({
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--disable-dev-shm-usage",
    ],
  });

  // Pair 1: as-is lights.ts (07307998) + w028 GLB
  await capturePair(browser, port, "base_w028", modGlbBytes);

  // Pair 2: w028 GLB + 6(i) [rough blue 1.30 + mask 0.24,0.30 + way Part 2] + 6(ii) [DONNIE_NECK_FILL_STRENGTH 0.16]
  let patched = origLights
    .replace(OLD_GRADE, NEW_GRADE_B7730)
    .replace(OLD_BLOCK, NEW_BLOCK)
    .replace(OLD_MASK, NEW_MASK)
    .replace(OLD_NECK, NEW_NECK);
  fs.writeFileSync(LIGHTS, patched, "utf8");
  console.log("PATCHED lights.ts for B7730 (blue=1.30, mask=0.24..0.30, way Part 2, neckFill=0.16)");

  await capturePair(browser, port, "chg_b7730", modGlbBytes);
} finally {
  fs.writeFileSync(LIGHTS, origLights, "utf8");
  console.log("RESTORED lights.ts to 07307998");
  if (fs.existsSync(MOD_GLB)) {
    fs.unlinkSync(MOD_GLB);
    console.log("REMOVED", MOD_GLB);
  }
  if (browser) await browser.close();
  vite.kill("SIGTERM");
}
