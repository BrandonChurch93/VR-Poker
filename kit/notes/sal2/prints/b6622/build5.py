L=open('/dev/shm/b6568/draw3.mjs').read().split('\n')
head=L[3:34]
assert head[0].startswith('import fs') and head[-1].startswith('console.log(`${tier} ready')
new = r'''
// SCRATCH B6622 (4): ONE page, night.first, env SEED, env FIRST: stepped to FIRST+8 and drawn THREE times from the seat ("eyes") at that one tick:
// as it stands; with the lamp out (the scene's lights named "lamp", held at 0 for the one draw); in flat part colours (every mesh's material
// swapped for an unlit one with the part's own colour and colour map for the one draw). Read beside them, no draw: the lights, the renderer's
// tone map, and by rays from the eye on a 10 px grid (x 440..720, y 250..470) which mesh and which material stands at each point.
// No pose is changed; lights and materials are put back; no file of the tree is written.
const sec = () => ((Date.now() - t0) / 1000).toFixed(1);
const save = (name, url) => fs.writeFileSync(path.join(out, `S5.${tier}.n${SEED}.${name}.png`), Buffer.from(url.split(",")[1], "base64"));
const a = await page.evaluate(({ FIRST }) => {
  const v = window.vrPoker, T = window.__THREE, s = window.__gs, renderer = window.__rr, W = renderer.domElement.width, H = renderer.domElement.height;
  const auto = v.setAutoplay(true); v.step(FIRST + 8 - v.state().tick);
  const url = v.still("eyes");
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const hold = s.scene.getObjectByName("sal_hold_R"); const hp = hold.getWorldPosition(new T.Vector3()).project(s.camera);
  const head = s.scene.getObjectByName("sal_skeleton")?.getObjectByName("head"); const headAt = head ? head.getWorldPosition(new T.Vector3()) : null;
  const lights = []; s.scene.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); let par = []; for (let q = o.parent; q && par.length < 3; q = q.parent) par.push(q.name || q.type);
    lights.push({ type: o.type, name: o.name, intensity: o.intensity, color: "#" + o.color.getHexString(), at: p.toArray().map((n) => +(n * 1000).toFixed(0)), toHeadMm: headAt ? +(p.distanceTo(headAt) * 1000).toFixed(0) : null, visible: o.visible, shadow: !!o.castShadow, under: par.join("<") }); } });
  const ray = new T.Raycaster(); const hits = []; const mats = {};
  const partOf = (o) => { const c = []; for (let q = o; q && c.length < 6; q = q.parent) c.push(q.name || q.type); return c.join("<"); };
  for (let y = 250; y <= 470; y += 10) for (let x = 440; x <= 720; x += 10) {
    ray.setFromCamera(new T.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), s.camera);
    const h = ray.intersectObjects(s.scene.children, true).find((i) => i.object.isMesh && i.object.visible);
    if (!h) { hits.push({ x, y, mesh: null }); continue; }
    const m = Array.isArray(h.object.material) ? h.object.material[h.face?.materialIndex ?? 0] : h.object.material;
    const key = `${h.object.name}|${m.name}`;
    if (!mats[key]) mats[key] = { part: partOf(h.object), type: m.type, color: m.color ? "#" + m.color.getHexString() : null, map: m.map ? `${m.map.image?.width}x${m.map.image?.height} ${m.map.name || ""}` : null, normalMap: !!m.normalMap, roughnessMap: !!m.roughnessMap, roughness: m.roughness ?? null, metalness: m.metalness ?? null,
      emissive: m.emissive ? "#" + m.emissive.getHexString() : null, emissiveIntensity: m.emissiveIntensity ?? null, vertexColors: !!m.vertexColors, envMapIntensity: m.envMapIntensity ?? null, sheen: m.sheen ?? null, clearcoat: m.clearcoat ?? null, specularIntensity: m.specularIntensity ?? null, flatShading: !!m.flatShading, morphs: Object.keys(h.object.morphTargetDictionary ?? {}).length, n: 0 };
    mats[key].n++; hits.push({ x, y, mesh: key, dMm: +(h.distance * 1000).toFixed(0) });
  }
  return { auto, at: v.state().tick, url, W, H, holdPx: [((hp.x + 1) / 2) * W, ((1 - hp.y) / 2) * H], lights, hits, mats,
    renderer: { toneMapping: renderer.toneMapping, exposure: renderer.toneMappingExposure, outputColorSpace: renderer.outputColorSpace, shadows: renderer.shadowMap?.enabled, three: T.REVISION },
    env: !!s.scene.environment, envIntensity: s.scene.environmentIntensity ?? null, cam: { at: s.camera.getWorldPosition(new T.Vector3()).toArray(), fov: s.camera.fov } };
}, { FIRST });
save("asis", a.url); console.log(`T as it stands drawn at ${sec()} s; page at ${a.at}; autoplay ${a.auto}; the hold's px ${a.holdPx.map((n) => n.toFixed(1)).join(",")}`);
const b = await page.evaluate(() => {
  const v = window.vrPoker, s = window.__gs; const held = [];
  const all = []; s.scene.traverse((o) => { if (o.isLight) all.push(o); });
  let pick = all.filter((o) => /lamp/i.test(o.name) || /lamp/i.test(o.parent?.name ?? "")); let how = "by the name lamp";
  if (!pick.length) { const c = all.filter((o) => !o.isAmbientLight && !o.isHemisphereLight).sort((p, q) => q.intensity - p.intensity); pick = c.slice(0, 1); how = "no light is named lamp: the strongest light that is not ambient"; }
  for (const o of pick) { const was = o.intensity; held.push({ o, was }); Object.defineProperty(o, "intensity", { get: () => 0, set: () => {}, configurable: true }); }
  let url = null, err = null;
  try { url = v.still("eyes"); } catch (e) { err = String(e); }
  for (const h of held) Object.defineProperty(h.o, "intensity", { value: h.was, writable: true, configurable: true, enumerable: true });
  return { url, err, how, out: held.map((h) => `${h.o.type} "${h.o.name}" under "${h.o.parent?.name ?? ""}" was ${h.was}`) };
});
if (b.url) save("lampout", b.url); console.log(`T the lamp out drawn at ${sec()} s (${b.how}): ${b.out.join("; ")}${b.err ? " | ERROR " + b.err.slice(0, 200) : ""}`);
const c = await page.evaluate(() => {
  const v = window.vrPoker, T = window.__THREE, s = window.__gs; const held = []; let swapped = 0, left = 0;
  const flat = (m) => { if (!m || !m.color || m.isShaderMaterial) { left++; return m; } swapped++;
    return new T.MeshBasicMaterial({ color: m.color, map: m.map ?? null, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, alphaMap: m.alphaMap ?? null, side: m.side, vertexColors: m.vertexColors, depthWrite: m.depthWrite, depthTest: m.depthTest, visible: m.visible, toneMapped: false }); };
  s.scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) { held.push({ o, was: o.material }); o.material = Array.isArray(o.material) ? o.material.map(flat) : flat(o.material); } });
  let url = null, err = null;
  try { url = v.still("eyes"); } catch (e) { err = String(e); }
  for (const h of held) { const made = h.o.material; h.o.material = h.was; for (const m of Array.isArray(made) ? made : [made]) if (m && !(Array.isArray(h.was) ? h.was : [h.was]).includes(m)) m.dispose(); }
  return { url, err, swapped, left };
});
if (c.url) save("flat", c.url); console.log(`T flat part colours drawn at ${sec()} s: materials swapped ${c.swapped}, left as they are ${c.left}${c.err ? " | ERROR " + c.err.slice(0, 200) : ""}`);
fs.writeFileSync(path.join(out, `read5.${tier}.n${SEED}.json`), JSON.stringify({ tier, SEED, FIRST, tick: a.at, holdPx: a.holdPx, lights: a.lights, hits: a.hits, mats: a.mats, renderer: a.renderer, env: a.env, envIntensity: a.envIntensity, cam: a.cam, lampOut: b.out, lampHow: b.how, flat: { swapped: c.swapped, left: c.left } }));
console.log(`DRAW5 ${tier} night ${SEED} tick ${a.at}: eye ${a.cam.at.map((x) => (x * 1000).toFixed(0)).join(",")} fov ${a.cam.fov}; renderer ${JSON.stringify(a.renderer)}; scene.environment ${a.env} intensity ${a.envIntensity}`);
for (const l of a.lights) console.log(`L ${JSON.stringify(l)}`);
for (const [k, m] of Object.entries(a.mats)) console.log(`M ${k}: ${JSON.stringify(m)}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
'''.strip('\n').split('\n')
open('/dev/shm/b6622/draw5.mjs','w').write('\n'.join(head+new)+'\n')
