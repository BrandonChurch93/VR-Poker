import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const SEED = +(process.env.SEED ?? 14), FIRST = +(process.env.FIRST ?? 29472), BACK = +(process.env.BACK ?? 13);
const W = 1280, H = 960, port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch(); let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
const t0 = Date.now();
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=${SEED}&preset=night.first&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
// SCRATCH B6568 (3a), the film row, second way: ONE page; only the ten ticks the five whole steps need are drawn (FIRST-9, -8, -5, -4, -1, 0,
// +3, +4, +7, +8), each in its own call, its time printed as it ends and its still written at once, so a kill keeps what was drawn.
// The reckoning below is draw3.mjs lines 55 to 68, copied; the ticks between are not drawn here. No pose is changed, no file of the tree is written.
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const set = await page.evaluate(({ FIRST }) => {
  const v = window.vrPoker; const auto = v.setAutoplay(true);
  const start = FIRST - 9; v.step(start - v.state().tick);
  const hold = window.__gs.scene.getObjectByName("sal_hold_R");
  window.__D = { auto, rows: [], hold };
  return { auto, at: v.state().tick, hold: !!hold };
}, { FIRST });
console.log(`T stepped to ${set.at} at ${sec()} s; autoplay ${set.auto}; hold ${set.hold}`);
if (!set.hold) { console.log("STOPPED: sal_hold_R not found"); await browser.close(); stop(); process.exit(2); }
for (const d of [-9, -8, -5, -4, -1, 0, 3, 4, 7, 8]) {
  const tick = FIRST + d; const t1 = Date.now();
  const r = await page.evaluate(({ tick, keep }) => {
    const v = window.vrPoker, T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height, D = window.__D, hold = D.hold;
    if (v.state().tick < tick) v.step(tick - v.state().tick);
    const url = v.still("eyes");
    const chain = []; for (let o = hold; o; o = o.parent) chain.unshift({ n: o.name, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() });
    s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
    const wpos = hold.getWorldPosition(new T.Vector3()); const pr = wpos.clone().project(s.camera);
    const sal = v.state().men.Sal;
    D.rows.push({ tick, at: v.state().tick, act: sal.action, since: sal.actionSince, chain, w: wpos, px: [((pr.x + 1) / 2) * W, ((1 - pr.y) / 2) * H] });
    return { at: v.state().tick, url: keep ? url : null };
  }, { tick, keep: d % 4 === 0 });
  if (r.url) fs.writeFileSync(path.join(out, `S.${tier}.n${SEED}.age${d}.png`), Buffer.from(r.url.split(",")[1], "base64"));
  console.log(`T tick ${tick} (age ${d}, page at ${r.at}) drawn in ${((Date.now() - t1) / 1000).toFixed(1)} s, at ${sec()} s`);
}
const got = await page.evaluate(({ FIRST }) => {
  const T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height, D = window.__D, rows = D.rows;
  const _l = new T.Matrix4();
  const fk = (c) => { const m = new T.Matrix4(); for (const l of c) m.multiply(_l.compose(l.p, l.q, l.s)); return new T.Vector3().setFromMatrixPosition(m); };
  const mm = (n) => (n * 1000).toFixed(1), deg = (r) => ((r * 180) / Math.PI).toFixed(2);
  const lines = [], cells = [];
  const row = (tk) => rows.find((r) => r.tick === tk);
  for (let k = -3; k <= 2; k++) {
    const a = row(FIRST + 4 * k - 1), b = row(FIRST + 4 * k); if (!a || !b) { lines.push(`age ${4 * k}: not drawn`); continue; }
    const pa = fk(a.chain), pb = fk(b.chain); const j = a.chain.findIndex((l) => l.n === "chest");
    const alone = j < 0 ? null : fk(a.chain.map((l, q) => (q === j ? b.chain[q] : l))).sub(pa);
    const turn = j < 0 ? 0 : 2 * Math.acos(Math.min(1, Math.abs(a.chain[j].q.dot(b.chain[j].q))));
    const off = [1, 2, 3].map((d) => { const x = row(FIRST + 4 * k + d - 1), y = row(FIRST + 4 * k + d); return x && y ? mm(fk(y.chain).distanceTo(fk(x.chain))) : "-"; }).join(", ");
    const dpx = Math.hypot(b.px[0] - a.px[0], b.px[1] - a.px[1]);
    lines.push(`age ${4 * k} tick ${b.tick} (page at ${b.at}) action "${b.act}" since ${b.since}: the hold's step ${mm(pb.distanceTo(pa))} mm (world read ${mm(b.w.distanceTo(a.w))} mm), ${dpx.toFixed(1)} px on the seat's picture | the chest turns ${deg(turn)} deg and alone carries ${alone ? mm(alone.length()) : "-"} mm | the three ticks after it step ${off} mm | the hold's px ${b.px.map((x) => x.toFixed(0)).join(",")}`);
    cells.push({ age: 4 * k, px: b.px, step: +mm(pb.distanceTo(pa)), chest: alone ? +mm(alone.length()) : null });
  }
  return { auto: D.auto, lines, cells, W, H, chainNames: rows[0].chain.map((l) => l.n).join(">"), cam: { at: s.camera.getWorldPosition(new T.Vector3()).toArray(), fov: s.camera.fov } };
}, { FIRST });
fs.writeFileSync(path.join(out, `cells.${tier}.n${SEED}.json`), JSON.stringify({ tier, SEED, FIRST, cells: got.cells, W: got.W, H: got.H, cam: got.cam, way: "draw4, ten draws" }));
console.log(`DRAW4 ${tier} night ${SEED} first tick ${FIRST}: autoplay ${got.auto}; ended at ${sec()} s; eye ${got.cam.at.map((x) => (x * 1000).toFixed(0)).join(",")} fov ${got.cam.fov}; chain ${got.chainNames}`);
for (const l of got.lines) console.log(`P ${tier} night ${SEED}: ${l}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
