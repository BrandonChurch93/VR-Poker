# mk_b6596.py (B6596 (1)): makes tracedraw_b6596.mjs from tracedraw_b6554.mjs (pushed at 431b97028) by named swaps (each must match once), and
# sets_b6596.json from the rough file. Draws nothing; writes the two files beside itself and prints the drawer's sha256.
import json, struct, hashlib, numpy as np
s = open("/dev/shm/mi/b6554/tracedraw_b6554.mjs").read()
def swap(s, x, y, n=1):
    assert s.count(x) == n, (s.count(x), x[:70]); return s.replace(x, y)
s = swap(s, "// tracedraw_b6554.mjs (B6554 (2)(c), (4); WORDS_b6554.md pushed first): tracedraw_b6537.mjs with three things changed, each named in the words: ONE",
  "// tracedraw_b6596.mjs (B6596 (1); WORDS_b6596.md pushed first): tracedraw_b6554.mjs with the paint changed, as named in the words. Two panes of c3 at the\n"
  "// same instant: (A) the head's triangles wholly of part 0 (skin) ALONE, flat white, no light, on black, through the page's own still (its 4 samples),\n"
  "// the head material's own side, alpha test, transparency, blending and depth kept; (B) the same with both sides drawn. For a pane every other drawn\n"
  "// thing under the scene's root is switched off for that one still and switched on again after it; a black box and a black background stand behind.\n"
  "// After the panes the plain still is taken again and its bytes set beside the first plain. Below, tracedraw_b6554.mjs's own header as it stood.\n"
  "// tracedraw_b6554.mjs (B6554 (2)(c), (4); WORDS_b6554.md pushed first): tracedraw_b6537.mjs with three things changed, each named in the words: ONE")
s = swap(s, "    const tri = { skin3: sets.skin3 };",
  "    const skin = []; for (let t = 0; t + 2 < idx.count; t += 3) { const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2); if (part[a] === 0 && part[b] === 0 && part[c] === 0) skin.push(a, b, c); }\n"
  "    if (skin.length / 3 !== sets.skinTriangles) return { error: `the page's head holds ${skin.length / 3} triangles wholly of part 0, the file ${sets.skinTriangles}` };\n"
  "    const tri = { skinA: skin, skinB: skin };")
s = swap(s, "      const mat = new Basic({ color: 0x00ff00 }); mat.toneMapped = false; mat.fog = false; mat.side = hm.side; mat.polygonOffset = false;",
  "      const mat = new Basic({ color: 0xffffff }); mat.toneMapped = false; mat.fog = false; mat.vertexColors = false; mat.side = k === \"skinB\" ? 2 : hm.side; mat.alphaTest = hm.alphaTest; mat.transparent = hm.transparent; mat.opacity = hm.opacity;\n"
  "      mat.blending = hm.blending; mat.depthWrite = hm.depthWrite; mat.depthTest = hm.depthTest; mat.depthFunc = hm.depthFunc; mat.alphaToCoverage = Boolean(hm.alphaToCoverage); mat.polygonOffset = hm.polygonOffset;")
s = swap(s, "o.name = `b6554_${k}_flat`", "o.name = `b6596_${k}_white`")
s = swap(s, "      o.renderOrder = head.renderOrder + 1; o.frustumCulled = false; if (head.isSkinnedMesh) o.bind(head.skeleton, head.bindMatrix); o.visible = false; head.add(o); over[k] = o; }",
  "      o.renderOrder = head.renderOrder; o.frustumCulled = false; if (head.isSkinnedMesh) o.bind(head.skeleton, head.bindMatrix); o.visible = false;\n"
  "      o.position.copy(head.position); o.quaternion.copy(head.quaternion); o.scale.copy(head.scale); o.matrixAutoUpdate = head.matrixAutoUpdate; o.matrix.copy(head.matrix); head.parent.add(o); over[k] = o; }")
s = swap(s, "    window.__b6537.over = over;", r'''    window.__b6537.over = over; window.__b6537.alone = {}; window.__b6537.notes = []; window.__b6537.black = new hm.color.constructor(0x000000);
    let box = null, boxNote = "made: 12 triangles, 30 m to each side of the room's middle, flat black, both sides, no depth test, no depth write, drawn first";
    try { if (!pos.isBufferAttribute || pos.isInterleavedBufferAttribute) throw new Error("the head's place attribute is not a plain one");
      const bm = new Basic({ color: 0x000000 }); bm.toneMapped = false; bm.fog = false; bm.side = 2; bm.depthTest = false; bm.depthWrite = false;
      const bg = new g.constructor(), c = [], s = 30; for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) c.push(x, y, z);
      bg.setAttribute("position", new pos.constructor(new Float32Array(c), 3)); bg.setIndex([0, 1, 3, 0, 3, 2, 4, 7, 5, 4, 6, 7, 0, 5, 1, 0, 4, 5, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]);
      box = new head.constructor(bg, bm); box.name = "b6596_black_box"; box.renderOrder = -1000; box.frustumCulled = false; box.visible = false; root.add(box);
    } catch (e) { box = null; boxNote = `not made: ${e}`; }
    window.__b6537.box = box; head.updateWorldMatrix(true, false);
    const paneInfo = {}, e0 = head.matrixWorld.elements; for (const [k, o] of Object.entries(over)) { o.updateWorldMatrix(true, false); const m = o.material, e1 = o.matrixWorld.elements; let dmax = 0; for (let i = 0; i < 16; i++) dmax = Math.max(dmax, Math.abs(e0[i] - e1[i]));
      paneInfo[k] = { under: o.parent?.name ?? null, side: m.side, alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity, blending: m.blending, depthWrite: m.depthWrite, depthTest: m.depthTest, depthFunc: m.depthFunc, alphaToCoverage: m.alphaToCoverage, colour: m.color.getHexString(), matrixWorldAgainstTheHeadGreatestDifference: dmax }; }''')
s = swap(s, "headSide: hm.side, depthTest: true,", "headSide: hm.side, depthTest: true, panes: paneInfo, box: boxNote, rootIsScene: Boolean(root.isScene),")
s = swap(s, "page.evaluate(({ eye, aim, fov, part }) => { const k = window.__b6537; for (const o of Object.values(k.over)) o.visible = false; if (part && k.over[part]) k.over[part].visible = true;",
  r'''page.evaluate(async ({ eye, aim, fov, part }) => { const k = window.__b6537; for (const o of Object.values(k.over)) o.visible = false; if (k.box) k.box.visible = false; const hid = []; let bg = null, bgSet = false;
    if (part && k.over[part]) { const keep = k.over[part], anc = new Set(); for (let p = keep.parent; p; p = p.parent) anc.add(p);
      k.root.traverse((o) => { if (o === keep || o === k.box || !o.visible) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) { if (anc.has(o)) { k.notes.push(`a drawn thing above the pane's mesh was left on: ${o.name || o.type}`); return; } hid.push(o); } });
      for (const o of hid) o.visible = false; keep.visible = true; if (k.box) k.box.visible = true; if (k.root.isScene) { bg = k.root.background; k.root.background = k.black; bgSet = true; }
      k.alone[part] = { switchedOff: hid.length, box: Boolean(k.box), backgroundSet: bgSet, backgroundWas: bg ? (bg.isColor ? `a colour ${bg.getHexString()}` : bg.isTexture ? "a texture" : typeof bg) : String(bg) }; }''')
s = swap(s, 'const url = window.vrPoker.still("eyes"); for (const o of Object.values(k.over)) o.visible = false; return url; }',
  'let url = null; try { url = window.vrPoker.still("eyes"); if (url && typeof url.then === "function") url = await url; } finally { for (const o of hid) o.visible = true; if (bgSet) k.root.background = bg; for (const o of Object.values(k.over)) o.visible = false; if (k.box) k.box.visible = false; } return url; }')
s = swap(s, 'for (const k of ["skin3"])', 'for (const k of ["skinA", "skinB"])')
s = swap(s, "  const wb = await readHead();", "  const wb = await readHead();\n"
  "  const a2 = pngOf(await still(C.eye, C.fov, 0)); writeFileSync(`${base}.again.png`, a2); rec.plainAgain = { sha256: sha256(a2), theSameBytesAsThePlain: sha256(a2) === sha256(a) };\n"
  "  rec.alone = await page.evaluate(() => ({ panes: window.__b6537.alone, notes: window.__b6537.notes }));\n"
  "  console.log(`[${el()} s] the plain again: ${JSON.stringify(rec.plainAgain)}; the panes alone: ${JSON.stringify(rec.alone)}`);")
open("/dev/shm/mi/b6596/tracedraw_b6596.mjs", "w").write(s)
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
hm = [m for m in j["meshes"] if m.get("name") == "head"][0]; pr = hm["primitives"][0]
def arr(i, w): a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; assert "sparse" not in a and not v.get("byteStride"); return np.frombuffer(b, CT[a["componentType"]], a["count"] * w, bin0 + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, w)
T = arr(pr["indices"], 1).astype(int).reshape(-1, 3); part = np.rint(arr(pr["attributes"]["_PART"], 1).ravel()).astype(int); nskin = int(((part[T] == 0).all(1)).sum()); old = json.load(open("/dev/shm/mi/b6554/sets_b6554.json"))
json.dump({"glbSha256": hashlib.sha256(b).hexdigest(), "rows": old["rows"], "triangles": len(T), "seeds": old["seeds"], "skinTriangles": nskin, "probeRows": old["probeRows"]}, open("/dev/shm/mi/b6596/sets_b6596.json", "w"))
print("mk_b6596.py | the drawer written,", len(s), "B, sha256", hashlib.sha256(s.encode()).hexdigest(), "; the sets:", open("/dev/shm/mi/b6596/sets_b6596.json").read()[:500])
