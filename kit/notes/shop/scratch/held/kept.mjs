// SCRATCH READ, NO BAR, NO ROW, NO BUILD (the lead's B5643 (3) (a)): what would have to be kept. On the snap's frame (tick 602 of night.later), when the eye's draw has
// ended and the drawer's lens's draw is made: every shown plain or instanced shape on the eye's layers whose
// geometry holds no sphere, and every shape named "head": does it hold a sphere, a box, morphs; is it read by
// three's own leaving out (frustumCulled); what stands under it. Nothing is made on any geometry here.
// Usage: node /tmp/fg/lv/nosphere.mjs [rough|film]
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const tier = process.argv[2] ?? "rough";
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const T = 600;
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }];
const t0 = Date.now();
const { page, close } = await openPage({ width: 320, height: 180, tier, seed: cfg.seed, query: { preset: "night.later" } });
try {
  const r = await page.evaluate(async ({ script, ticks, frame, seed }) => {
    const w = window, v = w.vrPoker, out = { rows: [], shown: 0 };
    const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
    await v.loadTake(made.text);
    let scene = w.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const wasAfter = scene.onAfterRender;
    let done = false;
    scene.onAfterRender = function (...a) {
      const ret = wasAfter.apply(this, a);
      const r = a[0], sc = a[1], eye = a[2];
      const bound = r.getRenderTarget();
      if (done || String(bound?.texture?.name ?? "").startsWith("shop.print.picture.") || sc.overrideMaterial || !bound) return ret;
      const world = v.state();
      if (!(world?.shop?.prints ?? []).length) return ret;
      done = true;
      const path = (o) => { const p = []; for (let x = o; x && p.length < 3; x = x.parent) p.push(x.name || x.type); return p.join(" < "); };
      const seen = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
      const skels = new Map();
      out.lights = []; out.scene = { background: sc.background ? (sc.background.isColor ? "a colour" : sc.background.isTexture ? "a texture" : "other") : "none", environment: !!sc.environment, fog: !!sc.fog, shadowAuto: r.shadowMap.autoUpdate, shadowOn: r.shadowMap.enabled };
      sc.traverse((o) => {
        if (o.isLight && seen(o)) out.lights.push({ name: path(o), type: o.type, level: o.intensity, casts: !!o.castShadow, map: o.castShadow && o.shadow ? [o.shadow.mapSize.x, o.shadow.mapSize.y] : null, mapAuto: o.castShadow && o.shadow ? o.shadow.autoUpdate : null, layers: o.layers.test(eye.layers) });
        if (!o.isMesh || !seen(o) || !o.layers.test(eye.layers)) return;
        out.shown++;
        const g = o.geometry, mats = Array.isArray(o.material) ? o.material : [o.material];
        let bones = 0, skel = null;
        if (o.isSkinnedMesh && o.skeleton) { bones = o.skeleton.bones.length; skel = o.skeleton.uuid; skels.set(skel, bones); }
        out.rows.push({ path: path(o), kind: o.isSkinnedMesh ? "skinned" : o.isInstancedMesh ? "instanced" : "plain", count: o.isInstancedMesh ? o.count : 1, colours: !!(o.isInstancedMesh && o.instanceColor), bones, skel, morphs: o.morphTargetInfluences ? o.morphTargetInfluences.length : 0, clear: mats.some((m) => m && m.transparent), mat: mats.map((m) => (m ? m.type : "none")).join("+"), uni: mats.some((m) => m && (m.isShaderMaterial || typeof m.onBeforeCompile === "function" && m.onBeforeCompile !== Object.getPrototypeOf(m).onBeforeCompile)), casts: o.castShadow });
      });
      out.skels = [...skels.entries()];
      out.tick = world.tick;
      return ret;
    };
    await v.still("eyes", frame);
    scene.onAfterRender = wasAfter;
    return out;
  }, { script, ticks: T + 200, frame: (T + 2) / PER, seed: cfg.seed });
  console.log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] the still of tick ${r.tick}: ${r.shown} shapes shown on the eye's layers; the scene: background ${r.scene.background}, environment ${r.scene.environment}, fog ${r.scene.fog}, shadows ${r.scene.shadowOn ? "on" : "off"}, their maps made anew each draw ${r.scene.shadowAuto}`);
  const K = { plain: 0, skinned: 0, instanced: 0 }; let inst = 0, morphs = 0, clear = 0, own = 0;
  for (const p of r.rows) { K[p.kind]++; if (p.kind === "instanced") inst += p.count; morphs += p.morphs; if (p.clear) clear++; if (p.uni) own++; }
  const bones = r.skels.reduce((a, x) => a + x[1], 0);
  console.log(`MEASURED [${tier}] by kind: plain ${K.plain}, skinned ${K.skinned} on ${r.skels.length} skeletons of ${r.skels.map((x) => x[1]).join(", ")} bones (${bones} in all), instanced ${K.instanced} with ${inst} drawn instances in all; shape weights in all ${morphs}; shapes with a see-through material ${clear}; with a shader of their own or one changed at compile ${own}`);
  console.log(`STATED [${tier}] the bytes, as sums: a place is 16 numbers of 4 bytes, 64 B. Plain ${K.plain} x 64 = ${K.plain * 64} B; skinned ${K.skinned} x 64 = ${K.skinned * 64} B and ${bones} bones x 64 = ${bones * 64} B; instances ${inst} x 64 = ${inst * 64} B; shape weights ${morphs} x 4 = ${morphs * 4} B; in all ${(K.plain + K.skinned + bones + inst) * 64 + morphs * 4} B`);
  for (const p of r.rows) console.log(`SHAPE ${p.path} | ${p.kind}${p.kind === "instanced" ? ` ${p.count} drawn${p.colours ? ", colours of its own" : ""}` : ""}${p.bones ? ` | ${p.bones} bones` : ""}${p.morphs ? ` | ${p.morphs} shape weights` : ""} | ${p.mat}${p.clear ? " see-through" : ""}${p.uni ? " own shader" : ""}${p.casts ? " | casts" : ""}`);
  for (const l of r.lights) console.log(`LIGHT ${l.name} | ${l.type} | level ${Number(l.level).toFixed(3)} | ${l.casts ? `casts, map ${l.map[0]} x ${l.map[1]}, made anew each draw ${l.mapAuto}` : "no shadow"}`);
} finally { await close(); }
console.log("DONE");
