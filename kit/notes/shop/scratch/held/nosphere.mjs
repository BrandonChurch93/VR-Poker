// SCRATCH READ, NO BAR, NO ROW, NO BUILD. On the snap's frame (tick 602 of night.later), when the eye's draw has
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
      const path = (o) => { const p = []; for (let x = o; x && p.length < 4; x = x.parent) p.push(x.name || x.type); return p.join(" < "); };
      const seen = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
      sc.traverse((o) => {
        if (!o.isMesh || !seen(o) || !o.layers.test(eye.layers)) return;
        out.shown++;
        const g = o.geometry;
        if (o.isSkinnedMesh) return;
        if (g.boundingSphere !== null && o.name !== "head") return;
        const mp = g.morphAttributes.position;
        out.rows.push({ path: path(o), type: o.type, instanced: !!o.isInstancedMesh, culled: o.frustumCulled, sphere: g.boundingSphere ? g.boundingSphere.radius : null, box: !!g.boundingBox, morphs: mp ? mp.length : 0, relative: g.morphTargetsRelative, kids: o.children.map((k) => k.type + (k.isMesh ? "(mesh)" : "")).join(","), tris: (g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3 });
      });
      out.tick = world.tick;
      return ret;
    };
    await v.still("eyes", frame);
    scene.onAfterRender = wasAfter;
    return out;
  }, { script, ticks: T + 200, frame: (T + 2) / PER, seed: cfg.seed });
  console.log(`MEASURED [${tier}, ${((Date.now() - t0) / 1000).toFixed(1)} s] the still of tick ${r.tick}: ${r.shown} shapes shown on the eye's layers; plain or instanced with no sphere held, or named head: ${r.rows.length}`);
  for (const p of r.rows) console.log(`SHAPE ${p.path} | ${p.type}${p.instanced ? " instanced" : ""} | three's own leaving out ${p.culled ? "on" : "OFF"} | sphere ${p.sphere === null ? "none" : `${(p.sphere * 1000).toFixed(1)} mm`} | box ${p.box ? "held" : "none"} | morphs on its places ${p.morphs}${p.morphs ? (p.relative ? " (relative)" : " (whole)") : ""} | under it: ${p.kids || "nothing"} | ${p.tris} triangles by its index`);
} finally { await close(); }
console.log("DONE");
