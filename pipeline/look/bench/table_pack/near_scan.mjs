// B2425 (1): which frames of a take to read. No still, no picture; rough page, numbers only.
// Every Nth frame: each man's action; and for each man's top light, how near every other group's points come to
// that light's shadow view. The view is built from the light itself as three builds a spot light's shadow camera
// (fov = 2 x the light's angle x focus, aspect 1; near and far given, the film's own: --near 0.4 --far 1.65).
// A group's points: the world places of every node (bones too) under it; a thing's place comes from the page's
// state (things.list, with who holds it). For each light and group: the points inside the view, and how far
// outside the nearest point is (0 = inside).
// Also for each man: how far his nearer hand bone is from his head's mount (the sip's peak is its least), and
// the kinds of the things inside each light's view. --ranges "a-b,c-d" reads those spans alone, each by --step.
//   node <this> [--preset hand.whole] [--seed 1987] [--step 10] [--from 0] [--to 99999] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args(); const cfg = config();
const preset = a.flag("preset", "hand.whole");
const seed = Number(a.flag("seed", String(cfg.seed)));
const step = Number(a.flag("step", "10")), from = Number(a.flag("from", "0")), to = Number(a.flag("to", "1e9"));
const near = Number(a.flag("near", "0.4")), far = Number(a.flag("far", "1.65"));
const tier = a.flag("tier", "rough");
const ranges = a.flag("ranges", "") ? a.flag("ranges", "").split(",").map((r) => r.split("-").map(Number)) : null;
const out = resolve(a.flag("out", "out/work/near_scan.json"));
const { page, close } = await openPage({ width: 320, height: 180, tier, seed, query: { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ PRESET, seed, step, from, to, near, far, ranges }) => {
    const v = window.vrPoker; if (v.ready) await v.ready;
    const t = await v.makeTake({ preset: PRESET, seed }); await v.loadTake(t.text);
    await v.frame(from);
    let scene = window.vrPokerWorld.lights.group; while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const MEN = ["sal", "vince", "donnie"];
    const groups = {}; // name -> nodes
    scene.traverse((o) => {
      const p = path(o); let g = null;
      for (const m of MEN) if (p.includes(`${m}.built/`)) g = p.includes(`${m}_head_mount`) ? `${m}'s head` : `${m}'s body`;
      if (/hands\.built\./.test(p)) g = "the hands and sleeves";
      if (g) (groups[g] ??= []).push(o);
    });
    const lights = {}; scene.traverse((o) => { const m = /man-top-(\w+)$/.exec(o.name || ""); if (m && o.isLight) lights[m[1]] = o; });
    const any = Object.values(lights)[0]; if (!any) return { error: "no top light found" };
    const Cam = any.shadow.camera.constructor; const V = () => any.position.clone();
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const planesOf = (cam) => {
      const e = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements;
      const raw = [[e[3] - e[0], e[7] - e[4], e[11] - e[8], e[15] - e[12]], [e[3] + e[0], e[7] + e[4], e[11] + e[8], e[15] + e[12]], [e[3] + e[1], e[7] + e[5], e[11] + e[9], e[15] + e[13]], [e[3] - e[1], e[7] - e[5], e[11] - e[9], e[15] - e[13]], [e[3] - e[2], e[7] - e[6], e[11] - e[10], e[15] - e[14]], [e[3] + e[2], e[7] + e[6], e[11] + e[10], e[15] + e[14]]];
      return raw.map((q) => { const L = Math.hypot(q[0], q[1], q[2]); return q.map((n) => n / L); });
    };
    const outBy = (pl, x, y, z) => { let m = 0; for (const q of pl) { const d = -(q[0] * x + q[1] * y + q[2] * z + q[3]); if (d > m) m = d; } return m; };
    const cams = {}; const lightFacts = {};
    for (const [m, l] of Object.entries(lights)) { const fov = (360 / Math.PI) * l.angle * (l.shadow.focus ?? 1); cams[m] = new Cam(fov, 1, near, far); lightFacts[m] = { name: l.name, fovDegrees: r3(fov), distance: l.distance, castShadow: l.castShadow }; }
    const n = v.info().take.frames; const rows = []; const p = V(); const q = V();
    const handsOf = {}, mountOf = {};
    for (const m of MEN) { handsOf[m] = (groups[`${m}'s body`] ?? []).filter((o) => /^hand_[LR]$/.test(o.name)); mountOf[m] = (groups[`${m}'s head`] ?? []).find((o) => o.name === `${m}_head_mount`) ?? null; }
    const list = []; if (ranges) { for (const [x, y] of ranges) for (let f = x; f <= Math.min(n - 1, y); f += step) list.push(f); } else for (let f = from; f < Math.min(n, to); f += step) list.push(f);
    for (const f of list) {
      await v.frame(f);
      const s = v.state();
      const row = { frame: f, actions: Object.fromEntries(Object.entries(s.men).map(([k, m]) => [k, `${m.action}.${m.variant}`])), cards: Object.fromEntries(Object.entries(s.men).map(([k, m]) => [k, m.cards])), holds: [s.hands?.left?.holds ?? null, s.hands?.right?.holds ?? null], held: s.things.list.filter((x) => x.heldBy).map((x) => `${x.kind} by ${typeof x.heldBy === "string" ? x.heldBy : JSON.stringify(x.heldBy)}`), near: {} };
      const things = s.things.list.filter((x) => Array.isArray(x.p));
      row.handsAt = Object.fromEntries(MEN.map((m) => [m, handsOf[m].map((o) => { p.setFromMatrixPosition(o.matrixWorld); return [o.name, r3(p.x), r3(p.y), r3(p.z)]; })]));
      row.shop = s.shop ? { serve: s.shop.serve ? (s.shop.serve.phase ?? Object.keys(s.shop.serve).join(",")) : null } : null;
      row.handToHead = {};
      for (const m of MEN) { if (!mountOf[m] || !handsOf[m].length) continue; q.setFromMatrixPosition(mountOf[m].matrixWorld); row.handToHead[m] = r3(Math.min(...handsOf[m].map((o) => p.setFromMatrixPosition(o.matrixWorld).distanceTo(q)))); }
      for (const [m, l] of Object.entries(lights)) {
        const cam = cams[m]; l.updateWorldMatrix(true, false); l.target.updateWorldMatrix(true, false);
        cam.position.setFromMatrixPosition(l.matrixWorld); cam.lookAt(V().setFromMatrixPosition(l.target.matrixWorld)); cam.updateMatrixWorld(true);
        const pl = planesOf(cam);
        if (f === list[0]) { lightFacts[m].place = [r3(cam.position.x), r3(cam.position.y), r3(cam.position.z)]; const tp = V().setFromMatrixPosition(l.target.matrixWorld); lightFacts[m].aim = [r3(tp.x), r3(tp.y), r3(tp.z)]; }
        const cell = {};
        for (const [g, nodes] of Object.entries(groups)) {
          if (g.startsWith(m + "'")) continue;
          let inside = 0, least = Infinity;
          for (const o of nodes) { p.setFromMatrixPosition(o.matrixWorld); const d = outBy(pl, p.x, p.y, p.z); if (d === 0) inside++; if (d < least) least = d; }
          cell[g] = [inside, r3(least)];
        }
        let inside = 0, least = Infinity, which = null; const kinds = {};
        for (const x of things) { const d = outBy(pl, x.p[0], x.p[1], x.p[2]); if (d === 0) { inside++; kinds[x.kind] = (kinds[x.kind] ?? 0) + 1; } if (d < least) { least = d; which = `${x.kind}${x.heldBy ? " held" : ""}`; } }
        cell["the things"] = [inside, r3(least), which, kinds];
        row.near[m] = cell;
      }
      rows.push(row);
    }
    return { frames: n, presets: v.info().presets, handBones: Object.fromEntries(MEN.map((m) => [m, handsOf[m].length])), lights: lightFacts, groupNodes: Object.fromEntries(Object.entries(groups).map(([g, x]) => [g, x.length])), rows };
  }, { PRESET: preset, seed, step, from, to, near, far, ranges });
  if (got.error) throw new Error(got.error);
  got.ms = Date.now() - t0; got.what = { preset, seed, step, from, to, near, far, tier };
  writeFileSync(out, JSON.stringify(got));
  console.log(JSON.stringify({ frames: got.frames, rows: got.rows.length, ms: got.ms, lights: got.lights, groupNodes: got.groupNodes }));
} finally { await close(); }
