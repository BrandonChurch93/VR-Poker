#!/usr/bin/env python3
# mk_b6631.py (B6631 (4); WORDS_b6631.md pushed first). Makes tracedraw_b6631.mjs from tracedraw_b6596.mjs (sha256 pinned) by changing whole lines,
# each change named in the words. Writes in /dev/shm/mi/b6631 alone. Draws nothing.
import hashlib, sys
SRC = "/dev/shm/mi/b6596/tracedraw_b6596.mjs"; OUT = "/dev/shm/mi/b6631/tracedraw_b6631.mjs"
raw = open(SRC, "rb").read(); h = hashlib.sha256(raw).hexdigest()
if not h.startswith("4f66cced53633253"): sys.exit(f"STOPPED: the drawer of b6596 is not 4f66cced: {h[:16]}")
L = raw.decode().split("\n")
def starts(n, s):
    if not L[n - 1].lstrip().startswith(s): sys.exit(f"STOPPED: line {n} does not begin {s!r}: {L[n - 1][:80]!r}")
starts(2, "// tracedraw_b6596.mjs"); starts(95, "const tri = { skinA: skin, skinB: skin };"); starts(117, "paneInfo[k] = {"); starts(118, "let sx = 0")
starts(128, "const still = (eye, fov, part)"); starts(133, "window.vrPoker.setCamera(eye, aim, fov);"); starts(134, "const readHead")
starts(178, 'for (const k of ["skinA", "skinB"])'); starts(181, "rec.alone = await page.evaluate")
HEADER = """// tracedraw_b6631.mjs (B6631 (4); WORDS_b6631.md pushed first): tracedraw_b6596.mjs with the panes changed, as named in the words. ONE pane of c3 at
// the same instant: the head's triangles wholly of part 0 (skin) ALONE, drawn by the head's OWN mesh, OWN material and OWN program (the index of the
// head's geometry is swapped to the skin's triangles for the one still and put back), made to glow white by numbers of the material that are
// uniforms (colour 000000, emissive ffffff at 1, roughness 1, metalness 0, envMapIntensity 0; no needsUpdate, so no new program). Every other drawn
// thing under the scene is left out by its LAYER (mask 0), not by hiding it: the page's draw switches things on again before each still
// (src/ui/words3d.ts, src/ui/roughbatch.ts, src/scenes/table/draw.ts), and no line of src on the still's path writes a layer. No box, no pane mesh.
// Below, tracedraw_b6596.mjs's own header as it stood."""
SETUP = r"""    const tri = { own: skin };
    if (Array.isArray(head.material)) return { error: "the head wears more than one material" };
    const hm = head.material, K = window.__b6537; K.ownIndex = new idx.constructor(new idx.array.constructor(skin), 1); K.fullIndex = idx; K.notes = []; K.alone = {}; K.seen = {}; K.plains = 0;
    K.black = new hm.color.constructor(0x000000); const fog = root.fog ?? null;
    const paneInfo = { own: { mesh: head.name, material: hm.name, type: hm.type, ownIndexCount: K.ownIndex.count, ownIndexArray: K.ownIndex.array.constructor.name, fullIndexCount: idx.count, fullIndexArray: idx.array.constructor.name,
      colour: hm.color.getHexString(), emissive: hm.emissive.getHexString(), emissiveIntensity: hm.emissiveIntensity, roughness: hm.roughness, metalness: hm.metalness, envMapIntensity: hm.envMapIntensity ?? null, envMap: Boolean(hm.envMap),
      emissiveMap: Boolean(hm.emissiveMap), vertexColors: hm.vertexColors, toneMapped: hm.toneMapped, fogOnTheMaterial: hm.fog, materialVersion: hm.version, headLayersMask: head.layers.mask,
      sceneFog: fog ? { type: fog.isFogExp2 ? "FogExp2" : "Fog", near: fog.near ?? null, far: fog.far ?? null, density: fog.density ?? null, colour: fog.color.getHexString() } : null, sceneEnvironment: Boolean(root.environment) } };
    const boxNote = "none: no box and no pane mesh; the background alone is set black for the still";"""
STILL = r"""  const still = (eye, fov, part) => page.evaluate(async ({ eye, aim, fov, part }) => { const k = window.__b6537, head = k.head, hm = head.material, g = head.geometry, own = part === "own", masks = [], seen = { calls: 0 };
    let bg = null, bgSet = false, was = null, fogWas = null; const b0 = head.onBeforeRender, a0 = head.onAfterRender, fog = k.root.fog ?? null;
    const glow = () => { hm.color.setRGB(0, 0, 0); hm.emissive.setRGB(1, 1, 1); hm.emissiveIntensity = 1; hm.roughness = 1; hm.metalness = 0; if ("envMapIntensity" in hm) hm.envMapIntensity = 0; };
    head.onBeforeRender = function (renderer, scene, camera, geometry, material) { if (b0) b0.apply(this, arguments); if (own) glow(); seen.calls += 1; seen.indexCountAtDraw = geometry.index ? geometry.index.count : null; seen.theHeadsOwnMaterialObject = material === hm;
      seen.cameraLayersMask = camera.layers.mask; seen.colourAtDraw = material.color.getHexString(); seen.emissiveAtDraw = material.emissive.getHexString(); seen.materialVersionAtDraw = material.version; };
    head.onAfterRender = function (renderer, scene, camera, geometry, material) { if (a0) a0.apply(this, arguments); try { const p = renderer.properties.get(material).currentProgram; if (!k.progs) k.progs = [];
        if (p && !k.progs.includes(p)) k.progs.push(p); const key = p ? String(p.cacheKey) : "";
        seen.program = p ? { id: p.id, name: p.name, usedTimes: p.usedTimes, cacheKeyLength: key.length, cacheKeySum: [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7), objectNumberInThisRun: k.progs.indexOf(p) + 1 } : null;
        seen.programsOfTheRenderer = renderer.info.programs ? renderer.info.programs.length : null; seen.callsOfTheRenderSoFar = renderer.info.render.calls; } catch (e) { seen.program = { error: String(e) }; } };
    if (own) { was = { color: hm.color.clone(), emissive: hm.emissive.clone(), emissiveIntensity: hm.emissiveIntensity, roughness: hm.roughness, metalness: hm.metalness, envMapIntensity: hm.envMapIntensity, version: hm.version };
      k.root.traverse((o) => { if (o === head) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) masks.push([o, o.layers.mask]); });
      for (const [o] of masks) o.layers.mask = 0; g.setIndex(k.ownIndex); glow();
      if (fog) { fogWas = { near: fog.near, far: fog.far, density: fog.density }; if (fog.isFogExp2) fog.density = 0; else { fog.near = 1e8; fog.far = 2e8; } }
      if (k.root.isScene) { bg = k.root.background; k.root.background = k.black; bgSet = true; } }
    window.vrPoker.setCamera(eye, aim, fov); let url = null;
    try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; }
    finally { head.onBeforeRender = b0; head.onAfterRender = a0;
      if (own) { let later = 0, laterOn = 0; k.root.traverse((o) => { if (o === head) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) { later += 1; if (o.layers.mask !== 0) laterOn += 1; } });
        seen.atTheEndOfTheStill = { colour: hm.color.getHexString(), emissive: hm.emissive.getHexString(), theIndexIsTheSkins: g.index === k.ownIndex, materialVersion: hm.version };
        g.setIndex(k.fullIndex); hm.color.copy(was.color); hm.emissive.copy(was.emissive); hm.emissiveIntensity = was.emissiveIntensity; hm.roughness = was.roughness; hm.metalness = was.metalness; if ("envMapIntensity" in hm) hm.envMapIntensity = was.envMapIntensity;
        if (fogWas) { if (fog.isFogExp2) fog.density = fogWas.density; else { fog.near = fogWas.near; fog.far = fogWas.far; } }
        for (const [o, m] of masks) o.layers.mask = m; if (bgSet) k.root.background = bg;
        k.alone[part] = { leftOutByLayer: masks.length, drawnThingsUnderTheSceneAfterTheStill: later, ofThemWithALayerOn: laterOn, fogStilled: Boolean(fogWas), backgroundSet: bgSet, backgroundWas: bg ? (bg.isColor ? `a colour ${bg.getHexString()}` : bg.isTexture ? "a texture" : typeof bg) : String(bg),
          theIndexIsBack: g.index === k.fullIndex, materialVersionBefore: was.version, materialVersionAfter: hm.version, colourBack: hm.color.getHexString(), emissiveBack: hm.emissive.getHexString() }; }
      k.plains += own ? 0 : 1; k.seen[own ? "own" : `plain${k.plains}`] = seen; }
    return url; }, { eye, aim: rec.setup.aim, fov, part });"""
out = L[:1] + HEADER.split("\n") + L[1:94] + SETUP.split("\n") + L[117:127] + STILL.split("\n") + L[133:]
txt = "\n".join(out)
a = 'for (const k of ["skinA", "skinB"])'; assert txt.count(a) == 1; txt = txt.replace(a, 'for (const k of ["own"])')
a = "rec.alone = await page.evaluate(() => ({ panes: window.__b6537.alone, notes: window.__b6537.notes }));"; assert txt.count(a) == 1
txt = txt.replace(a, "rec.alone = await page.evaluate(() => ({ panes: window.__b6537.alone, notes: window.__b6537.notes, seen: window.__b6537.seen }));")
for w in ("skinA", "skinB", "k.over", "k.box", "__b6537.over", "__b6537.box", "Basic"):
    n = sum(1 for l in txt.split("\n") if w in l and not l.lstrip().startswith("//")); print(f"lines not of the header that still hold {w!r}: {n}")
open(OUT, "w").write(txt); print(f"written {OUT}: {len(txt.encode())} B, {txt.count(chr(10)) + 1} lines, sha256 {hashlib.sha256(txt.encode()).hexdigest()[:16]}; from {SRC} sha256 {h[:16]}")
