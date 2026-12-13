#!/usr/bin/env python3
"""mk_b7543.py (B7543 (4); WORDS_b7543.md pushed first; pushed before it runs; run ONCE). Writes cdraw_b7543.mjs from b7529/fdraw_b7529.mjs by content: its lines as they stand, with the
renderer's counts read round each still (a counter hung on the renderer's own info.update and on its shadowMap.render in the page, taken off after each still; no line under src), frame 46
asked once before the stills so the page hands the renderer, and the 9 meshes' triangles read once. Opens no page; starts nothing."""
import hashlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'b7529', 'fdraw_b7529.mjs'); DST = os.path.join(HERE, 'cdraw_b7543.mjs')
b = open(SRC, 'rb').read(); s = hashlib.sha256(b).hexdigest()[:16]; L = b.decode().split('\n')
if L[-1] == '': L.pop()
print(f"the source: fdraw_b7529.mjs, sha256 {s}, {len(L)} lines")
if s != '22b655ee2d7a7f6c': print("STOPPED: fdraw_b7529.mjs is not as pushed (22b655ee2d7a7f6c)"); sys.exit(3)
if os.path.exists(DST): print("STOPPED: the drawer is written already"); sys.exit(6)
def at(start):
    hit = [i for i, x in enumerate(L) if x.startswith(start)]
    if len(hit) != 1: print(f"STOPPED: the line that starts '{start}' is found {len(hit)} times"); sys.exit(4)
    return hit[0]
i_one = at('  const one ='); i_s1 = at('  const s1 ='); i_end = at('  rec.atTheEnd')
if not (i_one + 2 == i_s1 and i_s1 + 6 == i_end and L[i_one + 1].lstrip().startswith('rec.cells.push(')): print(f"STOPPED: the lines are not where they were read: {i_one}, {i_s1}, {i_end}"); sys.exit(4)
head = ["// cdraw_b7543.mjs (B7543 (4); WORDS_b7543.md pushed first; written by mk_b7543.py from fdraw_b7529.mjs by content). ONE page of --tier rough, ONE cell (the seat's own eye), three stills:",
        "// OFF (as it stands); ON (the mark __b7419cast set, every head and eyeball mesh made to cast, frame 46 asked again); BACK (all put back). Round each still the renderer's draws and triangles",
        "// are counted by a counter hung in the page on the renderer's own info.update and shadowMap.render and taken off after the still. The head is the one --head names. Lays nothing; writes in --out alone."]
new = [
"  // ---- B7543: the renderer's counts round each still; the 9 meshes' triangles once ----",
"  const countOn = () => page.evaluate(() => { const k = window.__b6374, r = k.b7493renderer; if (!r) return { error: \"the page handed the drawer no renderer\" };",
"    const c = k.b7543 = { update: r.info.update, shadowRender: r.shadowMap.render, inShadow: false, all: { calls: 0, triangles: 0, other: 0 }, shadow: { calls: 0, triangles: 0, other: 0 }, passes: [], frame0: r.info.render.frame, autoReset: r.info.autoReset, raw0: { calls: r.info.render.calls, triangles: r.info.render.triangles } };",
"    r.info.update = function (count, mode, instanceCount) { const t = mode === 4 ? instanceCount * (count / 3) : 0; c.all.calls += 1; c.all.triangles += t; if (mode !== 4) c.all.other += 1; if (c.inShadow) { c.shadow.calls += 1; c.shadow.triangles += t; if (mode !== 4) c.shadow.other += 1; } return c.update.call(this, count, mode, instanceCount); };",
"    r.shadowMap.render = function (lights, scene, camera) { const a0 = c.all.calls, t0 = c.all.triangles; c.inShadow = true; try { return c.shadowRender.call(this, lights, scene, camera); } finally { c.inShadow = false; c.passes.push({ lightsGiven: Array.isArray(lights) ? lights.length : null, names: Array.isArray(lights) ? lights.map((l) => l.name) : null, draws: c.all.calls - a0, triangles: Math.round(c.all.triangles - t0) }); } };",
"    return { autoReset: c.autoReset, theRenderersOwnBefore: c.raw0 }; });",
"  const countOff = () => page.evaluate(() => { const k = window.__b6374, r = k.b7493renderer, c = k.b7543; if (!r || !c) return { error: \"no renderer handed or no count begun\" };",
"    r.info.update = c.update; r.shadowMap.render = c.shadowRender; delete k.b7543; const i = r.info.render; let own = {};",
"    try { const inf = window.vrPoker.info(); for (const [n, v] of Object.entries(inf)) if (v && typeof v === \"object\" && !Array.isArray(v) && (\"calls\" in v || \"perSample\" in v || \"whole\" in v || \"draws\" in v)) own[n] = v; } catch (e) { own = { error: String(e).slice(0, 120) }; }",
"    return { draws: c.all.calls, triangles: Math.round(c.all.triangles), drawsNotOfTriangles: c.all.other, inTheShadowPasses: { draws: c.shadow.calls, triangles: Math.round(c.shadow.triangles), notOfTriangles: c.shadow.other }, outsideTheShadowPasses: { draws: c.all.calls - c.shadow.calls, triangles: Math.round(c.all.triangles - c.shadow.triangles) },",
"      shadowPasses: c.passes, drawsOfTheScene: i.frame - c.frame0, theRenderersOwn: { calls: i.calls, triangles: i.triangles, points: i.points, lines: i.lines, autoReset: r.info.autoReset }, held: { geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs ? r.info.programs.length : null }, thePagesOwn: own }; });",
"  const one = async (key, file) => { const ts = Date.now(), c0 = await countOn(), url = await still(SEAT, 70, null), c = await countOff(), s = save(file, url), l = await lights(), p = await prog(key);",
"    console.log(`[${el()} s] ${key}: ${((Date.now() - ts) / 1000).toFixed(1)} s; sha256 ${s.slice(0, 16)}; THE COUNTS: ${JSON.stringify(c)}; begun ${JSON.stringify(c0)}; ${JSON.stringify(l)}; the program: ${JSON.stringify(p)}`);",
"    rec.cells.push({ key, frame: 46, what: \"the seat's own eye (0, 1.20, 0.90), 70 degrees\", eye: SEAT, fovDegrees: 70, file: `${OUT}/${file}`, sha256: s, counts: c, countBegun: c0, after: l, program: p, weights: await readHead(), at: await readAt() }); return s; };",
"  rec.handed = await page.evaluate(async () => { const f = await window.vrPoker.frame(46); return { frame: f, rendererHanded: window.__b6374.b7493handed || 0, renderer: Boolean(window.__b6374.b7493renderer) }; }); console.log(`[${el()} s] frame 46 asked once more so the page hands the renderer: ${JSON.stringify(rec.handed)}`);",
"  rec.nine = await page.evaluate(() => { const root = window.__b6374.root, out = []; let casters = 0, meshes = 0; root.traverse((o) => { if (!o.isMesh) return; meshes += 1; if (o.castShadow) casters += 1; if (!(o.name === \"head\" || /^eyeball_[LR](_\\d+)?$/.test(o.name))) return;",
"      let own = null; for (let c = o; c && !own; c = c.parent) if (/\\.built$/.test(c.name)) own = c.name; const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count;",
"      out.push({ name: o.name, of: own, triangles: n / 3, points: g.attributes.position.count, drawRange: [g.drawRange.start, Number.isFinite(g.drawRange.count) ? g.drawRange.count : \"all\"], casts: o.castShadow, culled: o.frustumCulled, skinned: o.isSkinnedMesh === true, shapes: g.morphAttributes && g.morphAttributes.position ? g.morphAttributes.position.length : 0 }); });",
"    return { meshesInTheScene: meshes, meshesThatCast: casters, the9: out, trianglesOfThe9: out.reduce((s, m) => s + m.triangles, 0) }; }); console.log(`[${el()} s] the 9 meshes as the page holds them: ${JSON.stringify(rec.nine)}`);",
]
out = head + L[3:i_one] + new + L[i_s1:]
open(DST, 'w').write('\n'.join(out) + '\n')
print(f"written: cdraw_b7543.mjs, {len(out)} lines, sha256 {hashlib.sha256(open(DST, 'rb').read()).hexdigest()[:16]}")
print(f"of fdraw_b7529.mjs kept as they stand: {len(L[3:i_one]) + len(L[i_s1:])} lines; new: {len(head) + len(new)}; left out: its head of 3 and its cell's 2 lines; stills named: {sum(x.count('await one(') for x in out)}")
