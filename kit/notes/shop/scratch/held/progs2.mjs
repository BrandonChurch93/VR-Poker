// SCRATCH READ, NO BAR: which program is made between tick 604 and tick 720 of the print's picture's night on the
// rough tier (tests/shop.printpicture.rows.ts, P8, red on e9ea24a2). The same night as the row's first snap alone:
// night.later, the config's seed, the camera bought on tick 30, a snap on tick 600 (and the row's early snap on 690);
// the page's own "eyes" stills of ticks 602, 602, 604, 604, 720 in the row's order; after each the renderer's
// programs are listed, and the shapes whose material stands on a program that was not there one still before.
// Usage: node /tmp/fg/progs.mjs [rough|film] [early|noearly]. No src line is changed by this tool.
import { execSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const tier = process.argv[2] ?? "rough";
const early = (process.argv[3] ?? "early") === "early";
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 600, presses: [SNAP] }];
if (early) script.push({ tick: 690, presses: [SNAP] });
const TICKS = [400, 602, 640, 658, 660, 662];
const head = execSync("git -C /home/user/workspace/VR-Poker rev-parse HEAD").toString().trim();
const dirty = execSync("git -C /home/user/workspace/VR-Poker status --short").toString().trim().split("\n").filter(Boolean).length;
const log = (s) => { console.log(s); appendFileSync("/dev/shm/gp/progs.txt", s + "\n"); };
const t0 = Date.now();
const { page, close } = await openPage({ width: 1360, height: 765, tier, seed: cfg.seed, query: { preset: "night.later" } });
try {
  const r = await page.evaluate(async ({ script, frames, seed }) => {
    const w = window, v = w.vrPoker;
    const made = await v.makeTake({ preset: "night.later", seed, script, ticks: 900 });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const wasAfter = scene.onAfterRender;
    let renderer = null;
    scene.onAfterRender = function (...a) { renderer = a[0]; return wasAfter.apply(this, a); };
    const out = [];
    let known = new Set();
    for (const frame of frames) {
      await v.still("eyes", frame);
      const world = v.state();
      const progs = renderer.info.programs.map((p) => ({ id: p.id, name: p.name, used: p.usedTimes, key: String(p.cacheKey) }));
      const fresh = progs.filter((p) => !known.has(p.id));
      const users = [];
      if (known.size > 0 && fresh.length > 0) {
        const ids = new Set(fresh.map((p) => p.id));
        scene.traverse((o) => {
          if (!o.isMesh && !o.isPoints && !o.isLine && !o.isSprite) return;
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            if (!m) continue;
            const pr = renderer.properties.get(m);
            const all = pr && pr.programs ? Array.from(pr.programs.values()) : [];
            for (const p of all) if (ids.has(p.id)) {
              let path = o.name || o.type; let q = o.parent; let n = 0;
              while (q && n < 4) { path = `${q.name || q.userData?.kind || q.type}/${path}`; q = q.parent; n++; }
              users.push(`program ${p.id} (${p.name}): ${path}, visible ${o.visible}, material ${m.type} "${m.name}" #${m.color ? m.color.getHexString() : ""} transparent ${m.transparent} map ${Boolean(m.map)} corner colours ${m.vertexColors} cast ${o.castShadow} receive ${o.receiveShadow}; it is the material's current program: ${pr.currentProgram === p}; the material's programs: ${all.length}`);
            }
          }
        });
      }
      const paper = scene.getObjectByName("shop.slot.paper");
      const seen = [];
      scene.traverse((o) => {
        if (!o.isMesh) return;
        let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) { vis = false; break; }
        if (!vis) return;
        let path = o.name || o.type; let q = o.parent; let n = 0;
        while (q && n < 3) { path = `${q.name || q.userData?.kind || q.type}/${path}`; q = q.parent; n++; }
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        seen.push(`${path} | ${m ? m.type : "none"} | normals ${Boolean(o.geometry?.attributes?.normal)} | instanced ${Boolean(o.isInstancedMesh)}${o.isInstancedMesh ? " count " + o.count : ""} | cast ${o.castShadow} | colorWrite ${m ? m.colorWrite : ""} | drawn px ${o.geometry?.index ? o.geometry.index.count : o.geometry?.attributes?.position?.count}`);
      });
      out.push({ tick: world?.tick, programs: progs.length, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries, fresh: known.size > 0 ? fresh.map((p) => `${p.id} ${p.name} used ${p.used} key-length ${p.key.length}`) : [], freshKeys: known.size > 0 ? fresh.map((p) => p.key) : [], users, paper: paper ? paper.visible : null, seen, prints: (world?.things?.list ?? []).filter((x) => x && x.kind === "print" && x.where !== "away").map((x) => `${x.id} asleep ${x.asleep}`), keys: progs.map((p) => [p.id, p.name, p.key]) });
      known = new Set(progs.map((p) => p.id));
    }
    scene.onAfterRender = wasAfter;
    return out;
  }, { script, frames: TICKS.map((t) => t / PER), seed: cfg.seed });
  log(`MEASURED [${tier}, ${early ? "with" : "without"} the early snap of tick 690] HEAD ${head}, ${dirty} lines of git status; night.later seed ${cfg.seed}; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  let prev = null;
  for (const s of r) {
    log(`tick ${s.tick}: programs ${s.programs}, textures ${s.textures}, geometries ${s.geometries}; the paper shown: ${s.paper}; prints in the room: ${s.prints.join(", ") || "none"}; new programs: ${s.fresh.join(" | ") || "none"}`);
    for (const u of s.users) log(`    ${u}`);
    // A new program's key against the nearest key of the still before, by the first place they part.
    if (prev) for (const k of s.freshKeys) {
      let best = null;
      for (const [id, name, key] of prev.keys) { let i = 0; const a = k.split(","), b = key.split(","); let same = 0; for (; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) same++; if (!best || same > best.same) best = { id, name, same, a, b }; }
      if (best) { const parts = []; for (let i = 0; i < Math.max(best.a.length, best.b.length); i++) if (best.a[i] !== best.b[i]) parts.push(`[${i}] new "${String(best.a[i]).slice(0, 60)}" against "${String(best.b[i]).slice(0, 60)}"`); log(`    its key against program ${best.id} (${best.name}), the nearest of the still before: ${parts.length} parts differ of ${best.a.length}: ${parts.slice(0, 8).join("; ")}`); }
    }
    for (const k of s.freshKeys) log(`    KEY: ${k.split(",").map((p, i) => `[${i}]${p.slice(0, 24).replace(/\n/g, " ")}`).join(" ")}`);
    if (prev) { const a = new Set(prev.seen), b = new Set(s.seen); for (const x of s.seen) if (!a.has(x)) log(`    + ${x}`); for (const x of prev.seen) if (!b.has(x)) log(`    - ${x}`); }
    prev = s;
  }
} finally { await close(); }
log("DONE progs");
