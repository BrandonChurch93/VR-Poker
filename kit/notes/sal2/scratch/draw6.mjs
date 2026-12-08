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
save(`${tier}.before.png`, first.png);
let was = first.p;
console.log(`${tier} tick ${first.tick} (before the naming): hand ${first.p.map((n) => (n * 1000).toFixed(1)).join(" ")} mm`);
for (let age = 0; age < AGES; age++) {
  const got = await page.evaluate((keep) => {
    const v = window.vrPoker, T = window.__THREE;
    v.step(1);
    const w = v.state();
    w.shop.takeOff = { ...window.__named };
    const age = w.tick - window.__named.since;
    const png = keep.includes(age) ? v.still("eyes") : null;
    const p = window.__hand.getWorldPosition(new T.Vector3());
    return { png, p: [p.x, p.y, p.z], tick: w.tick, age };
  }, [...KEEP]);
  if (KEEP.has(got.age)) save(`${tier}.age${got.age}.png`, got.png);
  const step = Math.hypot(got.p[0] - was[0], got.p[1] - was[1], got.p[2] - was[2]);
  console.log(`${tier} tick ${got.tick} age ${got.age}: hand ${got.p.map((n) => (n * 1000).toFixed(1)).join(" ")} mm; step ${(step * 1000).toFixed(1)} mm`);
  was = got.p;
}
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
