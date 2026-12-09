// SCRATCH after B3618 (2) (draw5.mjs with a list of ages to keep, env KEEP): ticks of a take-off on one tier from the seat (the page's own still "eyes").
// night.later seed 1987, the clippers bought on tick 30, named for the take-off after 600 ticks (as
// tests/scene.sal.head-takeoff-calledoff.test.ts stages it); one still per age 0..AGES.
//   node draw5.mjs <out dir> [tier]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const port = 4197;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const KEEP = new Set((process.env.KEEP ?? '16,17,36,40,48,59,60,61,64').split(',').map(Number));
const W = +(process.env.W ?? 1280), H = +(process.env.H ?? 960), AGES = +(process.env.AGES ?? 7);
fs.mkdirSync(out, { recursive: true });
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch();
  let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
const t0 = Date.now();
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
const staged = await page.evaluate(() => {
  const v = window.vrPoker;
  v.hands([{ tick: 30, presses: ["shop.buy:clippers"] }]);
  v.step(600);
  const w = v.state();
  const thing = w.things.list.find((t) => typeof t.data?.bought === "string" && t.where === "table");
  if (!thing) return { error: `no bought thing on the table at tick ${w.tick}` };
  window.__named = { thing: thing.id, since: w.tick + 1 };
  let root = null; window.__gs.scene.traverse((o) => { if (!root && (o.name === "sal.built" || o.name === "sal_skeleton")) root = o; });
  const side = thing.p[0] < 0 ? "R" : "L";
  let hand = null; root.traverse((o) => { if (!hand && o.name === `hand_${side}`) hand = o; });
  window.__hand = hand;
  return { tick: w.tick, thing: thing.id, p: thing.p, side, hand: !!hand };
});
console.log(`${tier}: staged ${JSON.stringify(staged)}`);
if (staged.error) { await browser.close(); stop(); process.exit(1); }
const first = await page.evaluate(() => {
  const v = window.vrPoker, T = window.__THREE;
  const png = v.still("eyes");
  const p = window.__hand.getWorldPosition(new T.Vector3());
  return { png, p: [p.x, p.y, p.z], tick: v.state().tick };
});
save(`${tier}.lit.png`, first.png);
const flat = await page.evaluate(() => {
  const v = window.vrPoker, T = window.__THREE;
  let root = null; window.__gs.scene.traverse((o) => { if (!root && (o.name === "sal.built" || o.name === "sal_skeleton")) root = o; });
  // the man's whole group: up to the child of the scene that holds his skeleton
  let top = root; while (top.parent && top.parent !== window.__gs.scene && top.parent.parent) top = top.parent;
  const made = new Map(); const said = [];
  const hex = (c) => c ? "#" + c.getHexString() : "none";
  top.traverse((o) => {
    if (!o.isMesh || !/^sal[_.]/.test(o.name)) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    const outM = ms.map((m) => {
      if (!m) return m;
      let bm = made.get(m);
      if (!bm) {
        said.push(`${o.name || "(no name)"} | ${m.name || "(no name)"} | ${m.type} | color ${hex(m.color)} | map ${m.map ? (m.map.image ? m.map.image.width + "x" + m.map.image.height : "yes") : "no"} | own shader ${m.onBeforeCompile && String(m.onBeforeCompile).length > 30 ? "yes" : "no"} | vertexColors ${!!m.vertexColors}`);
        bm = new T.MeshBasicMaterial({ map: m.map ?? null, color: m.color ? m.color.clone() : new T.Color(1, 1, 1), transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: !!m.vertexColors, depthWrite: m.depthWrite });
        if (m.alphaMap) bm.alphaMap = m.alphaMap;
        made.set(m, bm);
      }
      return bm;
    });
    o.material = Array.isArray(o.material) ? outM : outM[0];
  });
  return { png: v.still("eyes"), said, top: top.name };
});
save(`${tier}.flat.png`, flat.png);
console.log(`flat: group "${flat.top}", ${flat.said.length} materials`);
for (const l of flat.said) console.log("  " + l);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
