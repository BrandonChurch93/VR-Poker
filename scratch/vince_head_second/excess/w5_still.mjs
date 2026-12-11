// w5_still.mjs <tier> <head file> <out folder> -- b4816_still.mjs of the trial W2 for the trial W5 (w5_words.txt, pushed before this tool existed), with two changes alone: the mark counted in the served lights.ts is the trial W5's "vec3(0.0, -0.1028, 0.0580)", and every shader text the page hands to WebGL is listed by sha256 into shaders_<tier>.json (bar K2). The rest is the W2 tool's:
// It opens the page as the light's row B4816 does (tests/world.vince.crease-seam.browser.test.ts of the export: vite's dev server with the same
// arguments, chromium with the same arguments, 960 x 540, the same address, the same patch of src/world/lights.ts that hands the page's root
// and THREE to the window, the same two waits with the same limits of 120000 ms) and runs the row's OWN measuring code, cut from that file at
// run time between two marks and changed in two ways alone: its TypeScript type marks are stripped by esbuild, and each still it reads is
// also pushed to a list so that it can be written to <out folder>. One thing more than the row does: the page is given <head file> in place
// of Vince's head of the tier (the placed pair's; the export's own film head is another file). It prints the row's numbers at rest and at
// D2.r04 f11 with the row's own limits. It writes nothing but its two stills and one json; it changes no file of the export.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
const ROOT = "/tmp/vh/tip"; const [tier, headFile, outDir] = process.argv.slice(2);
if (!["rough", "film"].includes(tier) || !headFile || !outDir) { console.log("usage: b4816_still.mjs <rough|film> <head file> <out folder>"); process.exit(2); }
const require = createRequire(path.join(ROOT, "package.json")); const { chromium } = require("playwright"); const esbuild = require("esbuild");
const W = 960, H = 540, SEAT_EYE = [0, 1.25, 0.898];
const src = readFileSync(path.join(ROOT, "tests/world.vince.crease-seam.browser.test.ts"), "utf8");
const m0 = "async ({ eye, W, H }: { eye: readonly [number, number, number]; W: number; H: number }) => {"; const m1 = "\n      },\n      { eye: SEAT_EYE, W, H },";
const count = (s, t) => s.split(t).length - 1;
if (count(src, m0) !== 1 || count(src, m1) !== 1) { console.log("STOP: the row's file does not hold the two marks once each"); process.exit(3); }
let fn = src.slice(src.indexOf(m0), src.indexOf(m1)) + "\n      }";
const hook = 'const url = api.still("eyes");';
if (count(fn, hook) !== 1) { console.log("STOP: the row's code does not hold its one still line once"); process.exit(3); }
fn = fn.replace(hook, hook + " (window as any).__b4816Stills.push(url);");
const js = esbuild.transformSync("const __b4816 = " + fn + ";", { loader: "ts", target: "es2022" }).code;
console.log(`b4816_still.mjs ${tier} | head given ${headFile} (${readFileSync(headFile).length} B) | the row's code: ${fn.split("\n").length} lines cut from the row's file (${src.length} chars), ${js.length} chars after esbuild`);
mkdirSync(outDir, { recursive: true });
const port = 5300 + Math.floor(Math.random() * 200);
const srv = spawn(path.join(ROOT, "node_modules/.bin/vite"), ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
let browser = null, code = 1;
try {
  let ready = false;
  for (let i = 0; i < 200; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) { ready = true; break; } } catch {} await new Promise((r) => setTimeout(r, 150)); }
  if (!ready) throw new Error("vite dev server failed to start");
  browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H } }); const page = await ctx.newPage();
  await page.addInitScript(() => { window.__w5Sh = []; for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const o = C.prototype.shaderSource; C.prototype.shaderSource = function (s, t) { try { window.__w5Sh.push(String(t)); } catch {} return o.call(this, s, t); }; } });
  let lightsHits = 0, lightsPlaces = 0, headHits = 0, w2Marks = 0;
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch(); let body = await resp.text(); const mark = "while (rootObj.parent) rootObj = rootObj.parent;";
    lightsHits++; lightsPlaces += count(body, mark); w2Marks += count(body, "vec3(0.0, -0.1028, 0.0580)");
    body = body.replaceAll(mark, "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    await route.fulfill({ response: resp, body });
  });
  const headBody = readFileSync(headFile);
  await page.route(`**/vince-head.${tier}.glb*`, (route) => { headHits++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: headBody }); });
  await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 120000 });
  await page.evaluate(() => { window.__b4816Stills = []; });
  const res = await page.evaluate(`(() => { ${js}\n return __b4816(${JSON.stringify({ eye: SEAT_EYE, W, H })}); })()`);
  const stills = await page.evaluate(() => window.__b4816Stills);
  const shTexts = await page.evaluate(() => window.__w5Sh || []); const shMap = new Map();
  for (const t of shTexts) { const h = createHash("sha256").update(t).digest("hex"); const e = shMap.get(h) || { sha256: h, chars: t.length, times: 0, trialMark: count(t, "vec3(0.0, -0.1028, 0.0580)"), mouthBoxMark: count(t, "vec3(0.0000, -0.1020, 0.0100)"), headRest: count(t, "vHeadRestPos") }; e.times++; shMap.set(h, e); }
  const shList = [...shMap.values()].sort((a, b) => (a.sha256 < b.sha256 ? -1 : 1)); writeFileSync(path.join(outDir, `shaders_${tier}.json`), JSON.stringify(shList, null, 1) + "\n");
  console.log(`shader texts handed to WebGL: ${shTexts.length}; different by sha256: ${shList.length}; holding the trial's mark: ${shList.filter((e) => e.trialMark > 0).length}; holding the mouth box's mark: ${shList.filter((e) => e.mouthBoxMark > 0).length}; holding vHeadRestPos: ${shList.filter((e) => e.headRest > 0).length}`);
  console.log(`the page: lights.ts served ${lightsHits} time(s), the root mark found ${lightsPlaces} time(s), the trial's box found in it ${w2Marks} time(s); the head given ${headHits} time(s); stills the row's code read: ${stills.length}`);
  if (stills.length !== 2 || headHits < 1 || lightsPlaces < 1) throw new Error("the run is not as the row's: stills, head or root mark missing");
  for (const [i, name] of [[0, "rest"], [1, "f11"]]) writeFileSync(path.join(outDir, `b4816_${tier}_${name}.png`), Buffer.from(stills[i].split(",")[1], "base64"));
  writeFileSync(path.join(outDir, `b4816_${tier}.json`), JSON.stringify({ tier, headFile, lightsHits, lightsPlaces, w2Marks, headHits, res }, null, 1) + "\n");
  let all = true;
  for (const name of ["rest", "f11"]) {
    const m = res[name]; const lim = m.cheekRG + 0.15;
    const rows = [["mouthRedPx", m.mouthRedPx, m.mouthRedPx <= 20, "no more than 20"], ["faceRedPx", m.faceRedPx, m.faceRedPx <= 500, "no more than 500"], ["lipsRG", m.lipsRG, m.lipsRG <= lim, `no more than cheekRG + 0.15 = ${lim.toFixed(4)} (cheekRG ${m.cheekRG.toFixed(4)})`], ["lidMaxRG", m.lidMaxRG, m.lidMaxRG <= 2.7, "no more than 2.7"]];
    for (const [k, v, ok, t] of rows) { all = all && ok; console.log(`   B4816 ${tier} ${name}: ${k} ${Number.isInteger(v) ? v : v.toFixed(4)} | ${t} | ${ok ? "MET" : "NOT MET"}`); }
  }
  console.log(`   B4816 ${tier}: ${all ? "all eight MET" : "NOT all MET"}`);
  await ctx.close(); code = 0;
} catch (e) { console.log("RUN FAILED: " + (e && e.message ? e.message : e)); code = 1; }
finally { if (browser) await browser.close().catch(() => {}); if (srv.pid) { try { process.kill(-srv.pid, "SIGTERM"); } catch {} } }
process.exit(code);
