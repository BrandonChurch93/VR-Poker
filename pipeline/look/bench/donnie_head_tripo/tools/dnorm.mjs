#!/usr/bin/env node
// dnorm.mjs (donnie_head_builder; a measuring tool kept OUTSIDE the repo's branch, after vince_head_builder's holes.mjs):
// Donnie's head on his body in the game's scene and light, lamp on, from one place: the lit picture, the shaded normals
// as the game's own skin material would use them (its normal picture and scale on a MeshNormalMaterial), the skin's
// pixels, and the head alone (the outline).
import { writeFileSync, mkdirSync } from "node:fs";
import { args, openPage, pngOf } from "../../../tools/lib/page.mjs";
import { config } from "../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const tier = a.flag("tier", "rough"); const out = a.flag("out", "/tmp/w/pm/x"); const W = Number(a.flag("px", "960")), H = W;
mkdirSync(out, { recursive: true });
const faces = JSON.parse(a.flag("faces", "{}"));
const three = (t) => t.split(",").map(Number);
const place = three(a.flag("place", "0,1.25,0.898")); let aim = a.flag("aim") ? three(a.flag("aim")) : null; const fov = Number(a.flag("fov", "17")); const name = a.flag("name", "seat3x");
const game = a.flag("game");                 // the game's own finished picture of its own night at a tick, the free camera at the seat
const { page, close } = await openPage({ width: W, height: H, tier, seed: game ? 1987 : cfg.seed, query: { preset: game ? "night.open" : "hand.before-draw", lamp: a.flag("lamp", "1") } });
const rows = [];
try {
  if (game) {
    const tick = Number(game);
    await page.evaluate((n) => window.vrPoker.step(n), tick);
    const gaim = aim ?? [0.761, 1.19, -0.35];
    const url = await page.evaluate(({ place, gaim, fov }) => { window.vrPoker.setCamera(place, gaim, fov); return window.vrPoker.still("eyes"); }, { place, gaim, fov });
    writeFileSync(`${out}/${tier}.game.tick${tick}.${name}.png`, pngOf(url));
    const infl = await page.evaluate(() => { const d = window.__dbg; const o = {}; d.g.scene.traverse((q) => { if (q.isMesh && q.name === "head" && q.parent && q.parent.name === "donnie_head" && q.morphTargetDictionary) for (const [k, i] of Object.entries(q.morphTargetDictionary)) if (Math.abs(q.morphTargetInfluences[i]) > 1e-4) o[k] = +q.morphTargetInfluences[i].toFixed(3); }); return o; });
    console.log(JSON.stringify({ tier, game: "night.open", seed: 1987, tick, placeM: place, aimM: gaim, fovDeg: fov, px: [W, H], shapesPlayedOnDonniesHead: infl }));
    writeFileSync(`${out}/${tier}.game.tick${tick}.${name}.json`, JSON.stringify({ tier, game: "night.open", seed: 1987, tick, placeM: place, aimM: gaim, fovDeg: fov, px: [W, H], shapesPlayedOnDonniesHead: infl }, null, 1));
    await close(); process.exit(0);
  }
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); }, { seed: cfg.seed });
  await page.evaluate(() => window.vrPoker.still("room.v1", 33));
  const found = await page.evaluate(() => { const d = window.__dbg; const names = []; d.g.scene.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && "jawOpen" in o.morphTargetDictionary) { let p = o; const chain = []; while (p) { chain.push(p.name); p = p.parent; } names.push(chain.slice(0, 5).join(" < ")); } }); return names; });
  console.log("meshes with jawOpen:", JSON.stringify(found));
  if (!aim) aim = await page.evaluate(() => { const d = window.__dbg; let h = null; d.g.scene.traverse((o) => { if (o.name === "donnie_head") h = o; }); d.g.scene.updateMatrixWorld(true); const v = new d.THREE.Box3().setFromObject(h).getCenter(new d.THREE.Vector3()); return [v.x, v.y, v.z]; });
  console.log("aim", aim.map((x) => x.toFixed(3)).join(","));
  await page.evaluate(({ place, aim, fov }) => { window.vrPoker.setCamera(place, aim, fov); }, { place, aim, fov });
  for (const [fname, face] of Object.entries(faces)) {
    await page.evaluate(({ place, aim, fov }) => { window.vrPoker.setCamera(place, aim, fov); }, { place: face.place ?? place, aim: face.aim ?? aim, fov: face.fov ?? fov });
    const r = await page.evaluate(({ face, W, H, noMap }) => {
      const d = window.__dbg, T = d.THREE, g = d.g, R = d.renderer;
      let head = null; g.scene.traverse((o) => { if (!head && /donnie/i.test(o.name) && /head/i.test(o.name) && !/mount|standin/i.test(o.name)) { let has = false; o.traverse((q) => { if (q.isMesh && q.morphTargetDictionary && "jawOpen" in q.morphTargetDictionary) has = true; }); if (has) head = o; } });
      if (!head) g.scene.traverse((o) => { if (!head && o.name === "donnie_head") head = o; });
      if (!head) throw new Error("no head of Donnie's found");
      const meshes = []; head.traverse((o) => { if (o.isMesh) meshes.push(o); });
      // the head turned about the room's upright line through its mount's own middle (a turn of the neck), the body left as it is
      let piv = null; if (face.turnDeg || face.pitchDeg) { piv = new T.Group(); const kids = head.children.slice(); head.add(piv); kids.forEach((k) => piv.add(k)); g.scene.updateMatrixWorld(true); const ax = new T.Vector3(0, 1, 0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()).invert()).normalize(); piv.quaternion.setFromAxisAngle(ax, ((face.turnDeg ?? 0) * Math.PI) / 180);
        // and tipped forward about the room's level line across his face (his chin down), after the turn
        if (face.pitchDeg) { const qi = head.getWorldQuaternion(new T.Quaternion()); const fw = new T.Vector3(0, 0, 1).applyQuaternion(qi); fw.y = 0; fw.normalize(); const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), fw).normalize().applyQuaternion(qi.clone().invert()); piv.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(right, (face.pitchDeg * Math.PI) / 180)); } }
      const keptInfl = meshes.map((m) => (m.morphTargetInfluences ? m.morphTargetInfluences.slice() : null));
      for (const m of meshes) if (m.morphTargetDictionary) for (const [k, i] of Object.entries(m.morphTargetDictionary)) m.morphTargetInfluences[i] = face.shapes[k] ?? 0;
      // the game's own finished picture of this face: while it draws, what it writes into the head's shapes is dropped
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { if (m.morphTargetInfluences) m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      const game = window.vrPoker.still("eyes", 33);
      meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; });
      g.scene.updateMatrixWorld(true);
      const was = meshes.map((m) => m.material);
      if (noMap) for (const m of meshes) for (const x of [].concat(m.material)) { if (x.normalMap) { x.userData.keptNormalMap = x.normalMap; x.normalMap = null; x.needsUpdate = true; } }
      const rt = new T.WebGLRenderTarget(W, H); const px = () => { const b = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, b); return b; };
      const draw = () => { R.setRenderTarget(rt); R.clear(); R.render(g.scene, g.camera); R.setRenderTarget(null); return px(); };
      const toUrl = (buf) => { const im = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) im.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 0; i < W * H; i++) im[i * 4 + 3] = 255; const cc = document.createElement("canvas"); cc.width = W; cc.height = H; cc.getContext("2d").putImageData(new ImageData(im, W, H), 0, 0); return cc.toDataURL("image/png"); };
      // the shaded normals in the camera's frame
      const nm = meshes.map((m, i) => { const o = [].concat(was[i])[0]; const f = new T.MeshNormalMaterial({ side: T.FrontSide }); if (o.normalMap) { f.normalMap = o.normalMap; f.normalScale.copy(o.normalScale); } return f; });
      meshes.forEach((m, i) => { m.material = nm[i]; }); const normalsUrl = toUrl(draw());
      // the skin's pixels: the part numbered 0 where the mesh says its parts, else the material named for the face
      const pm = new T.MeshBasicMaterial({ toneMapped: false, fog: false, side: T.FrontSide }); pm.onBeforeCompile = (s) => { s.vertexShader = "attribute float _part;\nvarying float vPart;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvPart = _part;"); s.fragmentShader = "varying float vPart;\n" + s.fragmentShader.replace(/}\s*$/, "gl_FragColor = vec4(vec3(vPart < 0.5 ? 1.0 : 0.0), 1.0); }"); }; pm.customProgramCacheKey = () => "skinpart";
      const wh = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), bk = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false });
      meshes.forEach((m, i) => { const o = [].concat(was[i])[0]; m.material = m.geometry.attributes._part ? pm : (/clay_face/.test(o.name) ? wh : bk); });
      const SB = draw(); for (let i = 0; i < W * H; i++) { const on = SB[i * 4] === 255 && SB[i * 4 + 1] === 255 && SB[i * 4 + 2] === 255; SB[i * 4] = SB[i * 4 + 1] = SB[i * 4 + 2] = on ? 255 : 0; } const skinUrl = toUrl(SB);
      // the head alone, fronts only: the outline
      const fronts = new T.MeshBasicMaterial({ side: T.FrontSide, toneMapped: false, fog: false, color: 0xffffff });
      const inHead = new Set(); head.traverse((o) => inHead.add(o));
      const hidden = []; g.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !inHead.has(o) && o.visible) { o.visible = false; hidden.push(o); } });
      const bg = g.scene.background; g.scene.background = new T.Color(0x000000);
      for (const m of meshes) m.material = fronts; const soloUrl = toUrl(draw()); const both = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false, fog: false, color: 0xffffff }); for (const m of meshes) m.material = both; const bothUrl = toUrl(draw()); both.dispose(); g.scene.background = bg; for (const o of hidden) o.visible = true;
      meshes.forEach((m, i) => { m.material = was[i]; });
      const normalInfo = meshes.map((m, i) => { const o = [].concat(was[i])[0]; return { mesh: m.name, material: o.name, type: o.type, normalMap: o.normalMap ? [o.normalMap.image.width, o.normalMap.image.height, o.normalMap.generateMipmaps, o.normalMap.flipY, o.normalMap.channel] : null, normalScale: o.normalScale ? o.normalScale.toArray() : null, map: o.map ? [o.map.image.width, o.map.image.height] : null, tangents: !!m.geometry.attributes.tangent, part: !!m.geometry.attributes._part, triangles: (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 }; });
      R.render(g.scene, g.camera); const lit = R.domElement.toDataURL("image/png");
      if (noMap) for (const m of meshes) for (const x of [].concat(m.material)) { if (x.userData.keptNormalMap) { x.normalMap = x.userData.keptNormalMap; x.needsUpdate = true; } }
      meshes.forEach((m, i) => { if (keptInfl[i]) for (let k = 0; k < keptInfl[i].length; k++) m.morphTargetInfluences[k] = keptInfl[i][k]; });
      if (piv) { piv.children.slice().forEach((k) => head.add(k)); head.remove(piv); }
      rt.dispose(); nm.forEach((f) => f.dispose()); pm.dispose(); wh.dispose(); bk.dispose(); fronts.dispose();
      return { head: head.name, normalsUrl, skinUrl, soloUrl, bothUrl, lit, game, normalInfo };
    }, { face, W, H, noMap: !!a.flag("nonormalmap") });
    const stem = `${tier}.${fname}.${face.name ?? name}`;
    writeFileSync(`${out}/${stem}.lit.png`, pngOf(r.lit)); writeFileSync(`${out}/${stem}.game.png`, pngOf(r.game)); writeFileSync(`${out}/${stem}.normals.png`, pngOf(r.normalsUrl)); writeFileSync(`${out}/${stem}.skin.png`, pngOf(r.skinUrl)); writeFileSync(`${out}/${stem}.solo.png`, pngOf(r.soloUrl)); writeFileSync(`${out}/${stem}.both.png`, pngOf(r.bothUrl));
    const row = { tier, face: fname, head: r.head, turnDeg: face.turnDeg ?? 0, pitchDeg: face.pitchDeg ?? 0, placeM: face.place ?? place, aimM: face.aim ?? aim, fovDeg: face.fov ?? fov, px: [W, H], normalInfo: r.normalInfo };
    rows.push(row); console.log(JSON.stringify(row));
  }
} finally { await close(); }
writeFileSync(`${out}/${tier}.${name}.rows.json`, JSON.stringify(rows, null, 1));
