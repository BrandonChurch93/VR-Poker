#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/cuff_posed.mjs --out <file.json> [--tier rough] [--preset hand.before-draw]
// The page's own code: where the cuff's cloth and its button are DRAWN (each vertex after its skin and its place in
// the scene), for both hands, at rest in the seat and with the watch brought up, beside the same vertices as the page
// has SET them in the mesh before any bone moves them ("set": src/hands/clay-pose.ts draws the cloth's lip forward
// over the watch and seats the button on the cloth, so this is not the file's own pose). "ids" are the vertices'
// numbers in the mesh. Written as numbers, metres; no still is made and nothing of the page is changed.
// Why: the left file's button lies under its cloth as built; the page seats it on top. A shade of the button and of
// the cloth round it is read from the points as the page sets them (pipeline/blender/hands/skin_shade.py --posed).
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, record } from "../../../../tools/lib/page.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/cuff_posed.json"));
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const { page, close } = await openPage({ width: 1360, height: 765, tier, query: { mode: "live", preset } });
let code = 0;
try {
  const read = () => page.evaluate(() => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights;
    if (!lights || !lights.group) return { error: "the room's live lights are not on the page" };
    let top = lights.group;
    while (top.parent) top = top.parent;
    top.updateMatrixWorld(true);
    const under = (o, name) => { for (let n = o; n; n = n.parent) if (n.name === name) return true; return false; };
    const got = {};
    top.traverse((o) => {
      if (!o.isMesh) return;
      const side = under(o, "hands.built.left") ? "left" : under(o, "hands.built.right") ? "right" : null;
      if (!side || /shadow/i.test(o.name)) return;
      const geo = o.geometry, pos = geo.getAttribute("position"), part = geo.getAttribute("_part"), idx = geo.index;
      const kind = (i) => (part ? (Math.round(part.getX(i)) === 1 ? "cloth" : Math.round(part.getX(i)) === 3 ? "button" : null)
        : /watch/i.test(o.name) ? null : /button/i.test(o.name) ? "button" : /cuff/i.test(o.name) ? "cloth" : null);
      const v = o.position.clone();
      for (const k of ["cloth", "button"]) {
        const ids = [];
        for (let i = 0; i < pos.count; i++) if (kind(i) === k) ids.push(i);
        if (ids.length === 0) continue;
        const at = new Map(ids.map((i, n) => [i, n]));
        const set = [], drawn = [], tris = [];
        for (const i of ids) {
          v.fromBufferAttribute(pos, i); set.push(v.x, v.y, v.z);
          if (o.isSkinnedMesh) o.applyBoneTransform(i, v);
          v.applyMatrix4(o.matrixWorld); drawn.push(v.x, v.y, v.z);
        }
        for (let t = 0; t + 2 < idx.count; t += 3) {
          const p = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
          if (p.every((i) => at.has(i))) tris.push(at.get(p[0]), at.get(p[1]), at.get(p[2]));
        }
        (got[side] ??= {})[k] = { mesh: o.name, points: pos.count, ids, set, drawn, tris };
      }
    });
    return got;
  });
  await page.evaluate(async () => { const v = window.vrPoker; await v.ready; v.sit(); v.step(30); });
  const rest = await read();
  if (rest.error) throw new Error(rest.error);
  const raised = await page.evaluate(() => {
    const v = window.vrPoker;
    v.mouse({ type: "key", code: "KeyW", down: true }); v.step(1); v.mouse({ type: "key", code: "KeyW", down: false });
    let last = null, ticks = 1;
    for (; ticks < 360; ticks++) {
      const w = v.step(1); const p = w.hands.left.wrist.p;
      const still = last && Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) < 1e-6;
      last = [...p];
      if (w.ui.watchUp && still) break;
    }
    return { ticks, watchUp: v.state().ui.watchUp };
  });
  await page.evaluate(() => window.vrPoker.still("eyes"));
  const up = await read();
  writeFileSync(out, JSON.stringify({ ...record({}), tier, preset, raised, rest, watchUp: up }));
  console.log(`${tier}: written ${out}; watch up ${raised.watchUp} after ${raised.ticks} ticks`);
} catch (e) { console.error(String(e).slice(0, 600)); code = 1; } finally { await close(); }
process.exit(code);
