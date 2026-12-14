// B7805 Item 3: ONE rough start of 2 stills at Donnie's bet touch with reach on the pile.
// Uses preset=hand.whole&seed=1987 (autoplay=true, no repo file edited).
// Still 1: v1_rough_bet_tree (main tree 07307998:src/world/lights.ts via Vite load hook).
// Still 2: v1_rough_bet_scratch (HEAD scratch branch with vec3(1.46)).
// Bound: 420 s (external timeout 420s, internal BOUND_MS 410000). Floor: 3000 MB mem, 1000 MB root.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7805_out";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 410000;
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);

let memLeast = Infinity;
let rootLeast = Infinity;
let shmLeast = Infinity;

function memAvailMB() {
  const m = readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/);
  return m ? Math.round(Number(m[1]) / 1024) : 0;
}
function dfAvailMB(path) {
  const out = execFileSync("df", ["-BM", "--output=avail", path], { encoding: "utf8" });
  return Number(out.trim().split("\n").pop().replace("M", "").trim());
}
function checkFloors() {
  const m = memAvailMB();
  const r = dfAvailMB("/");
  const s = dfAvailMB("/dev/shm");
  if (m < memLeast) memLeast = m;
  if (r < rootLeast) rootLeast = r;
  if (s < shmLeast) shmLeast = s;
  if (m < 3000) throw new Error(`FLOOR_MEM ${m}MB < 3000MB`);
  if (r < 1000) throw new Error(`FLOOR_ROOT ${r}MB < 1000MB`);
  if (Date.now() - t0 >= BOUND_MS) throw new Error(`TIME_BOUND ${sec()}s`);
  return { m, r, s };
}

const treeLightsSrc = execFileSync("git", ["show", "07307998:src/world/lights.ts"], {
  cwd: REPO,
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024,
});
if (!treeLightsSrc.includes("vec3(2.08, 1.26, 1.58)")) throw new Error("TREE_LIGHTS_MISSING_OLD_LIFT");

const treeLightsPlugin = {
  name: "b7805-tree-lights",
  enforce: "pre",
  load(id) {
    const clean = id.split("?")[0];
    if (clean.endsWith("/src/world/lights.ts")) return treeLightsSrc;
    return null;
  },
};

// Touch step table from src/scenes/men/pushsteps.ts for Donnie's push-a-bet variants (0-based variant)
const TOUCH_STEP = { 0: 5, 1: 4, 2: 6 };

async function stepToBetTouch(page) {
  // Step in chunks of 100 ticks until Donnie enters "push a bet", or max 8000 ticks
  const result = await page.evaluate(() => {
    const touchByVar = { 0: 5, 1: 4, 2: 6 };
    let stepsDone = 0;
    const maxTicks = 8000;
    let entered = null;
    while (stepsDone < maxTicks) {
      const s = window.vrPoker.state();
      const d = s.men?.Donnie;
      if (d && d.action === "push a bet") {
        entered = { tick: s.tick, action: d.action, variant: d.variant, actionSince: d.actionSince, actionUntil: d.actionUntil };
        break;
      }
      // Step 20 ticks at a time so we don't overshoot a ~96-tick push-a-bet action
      window.vrPoker.step(20);
      stepsDone += 20;
    }
    if (!entered) {
      const s = window.vrPoker.state();
      return { ok: false, tick: s.tick, lastAction: s.men?.Donnie?.action ?? null };
    }
    // Now step 1 tick at a time through the bet action to find the exact touch step where Donnie's stack is on the pile
    const trace = [];
    let chosen = null;
    const baseTouch = touchByVar[entered.variant] ?? 6;
    for (let k = 0; k < 80; k++) {
      const s = window.vrPoker.state();
      const d = s.men.Donnie;
      const dt = s.tick - d.actionSince;
      const pstep = Math.floor(dt / 4);
      const mv = (s.things?.list || []).filter((t) => t.data?.mvSeat === "Donnie" && t.data?.mvSince === d.actionSince);
      const mvSummary = mv.map((t) => ({
        id: t.id,
        p: t.p.map((v) => Number(v.toFixed(4))),
        where: t.where,
        heldBy: t.heldBy,
        path: t.data?.path,
        pathT0: t.data?.pathT0,
        mvTx: t.data?.mvTx !== undefined ? Number(t.data.mvTx.toFixed(4)) : null,
        mvTy: t.data?.mvTy !== undefined ? Number(t.data.mvTy.toFixed(4)) : null,
        mvTz: t.data?.mvTz !== undefined ? Number(t.data.mvTz.toFixed(4)) : null,
      }));
      if (dt % 4 === 0) {
        trace.push({ tick: s.tick, step: pstep, action: d.action, variant: d.variant, actionSince: d.actionSince, mv: mvSummary });
        // Pick the exact baseTouch step (or first step >= baseTouch where stack is at pile / just lifted)
        if (!chosen && pstep >= baseTouch) {
          chosen = { tick: s.tick, step: pstep, action: d.action, variant: d.variant, actionSince: d.actionSince, actionUntil: d.actionUntil, mv: mvSummary };
          break;
        }
      }
      if (d.action !== "push a bet") break;
      window.vrPoker.step(1);
    }
    return { ok: !!chosen, entered, chosen, trace };
  });
  return result;
}

async function drawOne(browser, name, label, port, plugins, targetTick) {
  checkFloors();
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_${label}`,
    logLevel: "warn",
    plugins,
    server: { port, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const q = new URLSearchParams({
      mode: "capture",
      tier: "rough",
      w: "1280",
      h: "720",
      preset: "hand.whole",
      seed: "1987",
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
    await page.evaluate(() => window.vrPoker.ready);

    let info;
    if (targetTick === null) {
      info = await stepToBetTouch(page);
      if (!info.ok) {
        console.log("BET_TOUCH_NOT_REACHED", JSON.stringify(info));
        await ctx.close();
        return { ok: false, info };
      }
    } else {
      info = await page.evaluate((wantTick) => {
        let cur = window.vrPoker.state().tick;
        while (cur < wantTick) {
          const n = Math.min(200, wantTick - cur);
          window.vrPoker.step(n);
          cur = window.vrPoker.state().tick;
        }
        const s = window.vrPoker.state();
        const d = s.men.Donnie;
        const mv = (s.things?.list || []).filter((t) => t.data?.mvSeat === "Donnie" && t.data?.mvSince === d.actionSince);
        return {
          ok: true,
          chosen: {
            tick: s.tick,
            step: Math.floor((s.tick - d.actionSince) / 4),
            action: d.action,
            variant: d.variant,
            actionSince: d.actionSince,
            actionUntil: d.actionUntil,
            mv: mv.map((t) => ({ id: t.id, p: t.p.map((v) => Number(v.toFixed(4))), mvTx: t.data?.mvTx, mvTy: t.data?.mvTy, mvTz: t.data?.mvTz })),
          },
        };
      }, targetTick);
    }

    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    writeFileSync(`${OUT}/${name}.png`, png);
    const { m, r, s } = checkFloors();
    console.log(
      `SHOT[${name}] tick=${info.chosen.tick} step=${info.chosen.step} act=${info.chosen.action} var=${info.chosen.variant} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
    );
    await ctx.close();
    return { ok: true, info };
  } finally {
    await server.close().catch(() => {});
  }
}

const { browser, context: initContext, close } = await launch({ width: 1280, height: 720 });
await initContext.close();
let res1, res2;
try {
  res1 = await drawOne(browser, "v1_rough_bet_tree", "tree", 5226, [treeLightsPlugin], null);
  if (res1.ok) {
    res2 = await drawOne(browser, "v1_rough_bet_scratch", "scratch", 5227, [], res1.info.chosen.tick);
  }
} finally {
  await close().catch(() => {});
}

writeFileSync(
  `${OUT}/b7805_state.json`,
  JSON.stringify({ memLeast, rootLeast, shmLeast, elapsedSec: Number(sec()), res1: res1?.info, res2: res2?.info }, null, 2),
);
console.log(`DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
