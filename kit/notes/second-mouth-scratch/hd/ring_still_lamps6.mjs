// ring_still.mjs: the light's builder's eye closeup of Donnie (B1721 (4)(b), his note of 12:07 PM MT Dec 6), drawn in a checkout with a head
// file laid in over the page's own, for his reader pipeline/look/read_eye_ring.py (ff7d6d88a). Reads only; adds nothing to the scene.
//
//   node ring_still.mjs --root CHECKOUT --tier rough|film [--head HEAD.glb] --out STILL.png [--port N]
//                       [--place x,y,z] [--aim x,y,z] [--fov DEG] [--look x,y,z] [--px W,H] [--face NAME] [--shapes '{"jawOpen":0.5}']
// --face NAME --shapes JSON (B2041 (2)): the page first draws its own still at that state; then the shapes named are set on every mesh of his
// head that carries them, every other shape whose name does not begin with "eye" is set to 0, the eye shapes stay as the page had set them,
// the influences are held against the page's own writing while the still is drawn again, and then put back. The record names the face.
// Without the second line's flags the still is his closeup as written below, unchanged. With them the same state is drawn from another place
// (the seat: --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 17 or 8.55 --px 1280,720) with Donnie's look held on --look (the player's eyes at
// the seat) instead of on his camera. The record then says the place, aim, angle, look and size as given, and in every case the eye shapes the
// page itself had set on the head at that still (nothing is set by this tool).
//
// The page: ?mode=capture&preset=hand.before-draw&seed=1987&tier=TIER&w=640&h=640 ; after window.vrPoker.ready the state is set as his
// line sets it (tick 1260, nobody speaking, Donnie idle with no line, temper 0, no tells, his look held on [0,1.32,0.85] since 1080), the
// camera stands at [0,1.32,0.85] aimed at [0.999,1.255,-0.205] with the upright angle 6.0 degrees, and the still is the view "eyes".
// Without --head the checkout's own head file is drawn. STILL.png.record.json says the checkout's commit and changed files, the head file's
// sha256 (the one served), config/look.json's sha256, the camera and the page's errors. The page runs from vite's dev server in CHECKOUT
// (his table ran from a build of the same checkout; whether the two draw alike is read by drawing the checkout's own head and comparing
// with his table).
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", ".")); const tier = flag("tier", "rough"); const out = path.resolve(flag("out", "/tmp/ring.png"));
const head = flag("head", "") ? path.resolve(flag("head", "")) : null; const VITE = Number(flag("port", tier === "film" ? "4431" : "4433"));
const v3 = (n, d) => { const t = flag(n, ""); return t ? t.split(",").map(Number) : d; };
const PLACE = v3("place", [0, 1.32, 0.85]); const AIM = v3("aim", [0.999, 1.255, -0.205]); const FOV = Number(flag("fov", "6.0")); const LOOK = v3("look", [0, 1.32, 0.85]); const PX = v3("px", [640, 640]);
const hisOwn = !["place", "aim", "fov", "look", "px"].some((n) => process.argv.includes("--" + n));
const FACE = flag("face", ""); const SHAPES = FACE ? JSON.parse(flag("shapes", "{}")) : null;
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
// --drawer gl: a second drawer (run under xvfb-run -a): ANGLE on the machine's own GL (Mesa's llvmpipe here) instead of SwiftShader
const DRAWER = flag("drawer", "swiftshader");
const browser = await chromium.launch(DRAWER === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } }); const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0;
  if (head) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  // only with the seat's flags: the page's own src/world/lights.ts is served with one line added that names the scene's root on window, so the
  // eye shapes and the balls' turn the page had set can be READ after the still (nothing is set; the light's closeup is served untouched)
  if (!hisOwn) await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replaceAll("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${PX[0]}&h=${PX[1]}`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const { shapesSetOnMeshes, data, eyeShapes, ballsTurnDeg, ballsPlaceM, lights, ballsInTheRoom } = await page.evaluate(({ PLACE, AIM, FOV, LOOK, SHAPES }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = LOOK; m.lookSince = 1080;
    api.setCamera(PLACE, AIM, FOV); let data = api.still("eyes"); const eyeShapes = {};
    const mount = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
    if (mount) mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && o.morphTargetInfluences[i]) eyeShapes[k] = +o.morphTargetInfluences[i].toFixed(4); });
    let shapesSetOnMeshes = null;
    if (SHAPES) {
      if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); }); shapesSetOnMeshes = {};
      const kept = meshes.map((m) => m.morphTargetInfluences.slice());
      for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; shapesSetOnMeshes[k] = (shapesSetOnMeshes[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      try { data = api.still("eyes");
        // SCRATCH parts: every draw of his head flat in a colour of its own, as tests/world.donnie.mouthpage.test.ts (8) draws them
        const TT = window.__THREE_REF; const sw = []; const dr = [];
        mount.traverse((o) => { if (o.isMesh) sw.push([o, o.material]); });
        const up2 = (o) => o.name === "teeth_upper" || (o.parent && o.parent.name === "teeth_upper");
        for (const [o, was] of sw) {
          const marks = o.geometry.attributes._part; /* SCRATCH mask2: any draw that carries _PART is coloured by it, the teeth's nodes too */
          const up = o.name === "teeth_upper" || (o.parent && o.parent.name === "teeth_upper"), low = o.name === "teeth_lower" || (o.parent && o.parent.name === "teeth_lower");
          if (marks) { const col = new Float32Array(marks.count * 3);
            for (let i = 0; i < marks.count; i++) { const q = Math.round(marks.getX(i)); col.set(q === 0 ? [1, 1, 1] : q === 3 ? [1, 0, 0] : q === 4 ? [0, 1, 0] : q === 5 ? [0, 0, 1] : q === 1 ? [1, 1, 0] : [0, 1, 1], i * 3); }
            dr.push([o, o.geometry.attributes.color]); o.geometry.setAttribute("color", new TT.BufferAttribute(col, 3)); }
          const flat = (mat) => new TT.MeshBasicMaterial({ color: marks ? 0xffffff : up ? 0xffff00 : low ? 0x00ffff : 0xff00ff, vertexColors: !!marks, side: mat.side, toneMapped: false });
          o.material = Array.isArray(was) ? was.map(flat) : flat(was);
        }
        // SCRATCH mask: the test's own mask (its lines 293 to 302): the teeth_upper draws white, every other draw of his head black with its own map, transparency and alpha test
        { const mk = []; for (const [o, was] of sw) { const flatM = (mat) => new TT.MeshBasicMaterial({ map: up2(o) ? null : (mat.map ?? null), color: up2(o) ? 0xffffff : 0x000000, side: mat.side, transparent: !!mat.transparent, opacity: mat.opacity ?? 1, alphaTest: mat.alphaTest ?? 0, toneMapped: false }); mk.push([o, o.material]); o.material = Array.isArray(was) ? was.map(flatM) : flatM(was); }
          try { window.__MASK = api.still("eyes"); } finally { for (const [o, m] of mk) o.material = m; } }
        try { window.__PARTS = api.still("eyes"); } finally { for (const [o, c] of dr) { if (c) o.geometry.setAttribute("color", c); else o.geometry.deleteAttribute("color"); } for (const [o, m] of sw) o.material = m; }
// SCRATCH lamps (B3627 (4), the dark band's cause one step further): the still once for each light of the room, every other light unseen, and once with none seen
{ const R = window.__WORLD_ROOT; const Ls = []; R.traverse((o) => { if (o.isLight) Ls.push(o); }); const wasSeen = Ls.map((l) => l.visible); window.__LAMPS = {}; window.__LAMPSEEN = {};
try { for (const l of Ls) { Ls.forEach((x) => { x.visible = x === l; }); window.__LAMPS[l.name || l.type] = api.still("eyes"); window.__LAMPSEEN[l.name || l.type] = Ls.filter((x) => x.visible).map((x) => x.name).join(","); } Ls.forEach((x) => { x.visible = false; }); window.__LAMPS.none = api.still("eyes"); window.__LAMPSEEN.none = Ls.filter((x) => x.visible).map((x) => x.name).join(",");
  // SCRATCH lamps2: what draws with no light seen: the scene's surround and each draw's own glow, read and then taken away for one still each
  let top = R; while (top.parent) top = top.parent; const outside = []; top.traverse((o) => { if (o.isLight && !Ls.includes(o)) outside.push({ kind: o.type, name: o.name, strength: o.intensity, seen: o.visible }); });
  const mats = []; mount.traverse((o) => { if (o.isMesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) mats.push({ draw: o.name, hangsOn: o.parent && o.parent.name, kind: m.type, colour: m.color ? "#" + m.color.getHexString() : null, glow: m.emissive ? "#" + m.emissive.getHexString() : null, glowStrength: m.emissiveIntensity ?? null, glowMap: !!m.emissiveMap, surroundMap: !!m.envMap, surroundStrength: m.envMapIntensity ?? null, lightMap: !!m.lightMap, aoMap: !!m.aoMap, map: !!m.map, takesShadow: !!o.receiveShadow, castsShadow: !!o.castShadow, side: m.side, toneMapped: m.toneMapped, rough: m.roughness ?? null, metal: m.metalness ?? null, sheen: m.sheen ?? null, onBeforeCompile: m.onBeforeCompile && m.onBeforeCompile.toString().length > 30 }); });
  window.__MATS = { sceneSurround: !!top.environment, sceneSurroundStrength: top.environmentIntensity ?? null, topKind: top.type, lightsOutsideTheRoot: outside, draws: mats };
  if (top.environment) { const e = top.environment; top.environment = null; try { window.__LAMPS["none-nosurround"] = api.still("eyes"); } finally { top.environment = e; } window.__LAMPSEEN["none-nosurround"] = ""; }
  { const g = []; mount.traverse((o) => { if (o.isMesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m.emissive) { g.push([m, m.emissiveIntensity]); m.emissiveIntensity = 0; } }); try { window.__LAMPS["none-noglow"] = api.still("eyes"); } finally { for (const [m, v] of g) m.emissiveIntensity = v; } window.__LAMPSEEN["none-noglow"] = ""; }
  // his top lamp alone with its shadow off, and every light as the page has it with his top lamp's shadow off
  const topL = Ls.find((x) => x.name === "world.light.man-top-donnie");
  if (topL) { const cs = topL.castShadow; try { Ls.forEach((x) => { x.visible = x === topL; }); topL.castShadow = false; window.__LAMPS["top-donnie-noshadow"] = api.still("eyes"); window.__LAMPSEEN["top-donnie-noshadow"] = "man-top-donnie, castShadow " + topL.castShadow;
      Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); window.__LAMPS["all-top-noshadow"] = api.still("eyes"); window.__LAMPSEEN["all-top-noshadow"] = Ls.filter((x) => x.visible).map((x) => x.name).join(",") + "; top castShadow " + topL.castShadow; } finally { topL.castShadow = cs; } }
  // SCRATCH lamps3 (reading only): the head's skin shader holds a rest-pose mouth box (src/world/lights.ts MEN_SKIN_GRADE.donnie.mouthBox) inside which the skin's grade and
  // the felt's light are left out. (i) the box's share drawn on the head by its points; (ii) the still with the box taken out of the compiled shader, whole, and each half alone.
  Ls.forEach((x, i) => { x.visible = wasSeen[i]; });
  { const TT = window.__THREE_REF; const hm = mount.getObjectByName("head"); const BOX = [0.0, -0.084, 0.010, 0.036, 0.012, 0.018]; const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const P = hm.geometry.attributes.position; const col = new Float32Array(P.count * 3); let inside = 0, fade = 0;
    for (let i = 0; i < P.count; i++) { const d = Math.hypot((P.getX(i) - BOX[0]) / BOX[3], (P.getY(i) - BOX[1]) / BOX[4], (P.getZ(i) - BOX[2]) / BOX[5]); const keep = 1 - ss(0.75, 1.15, d); col[i * 3] = keep; col[i * 3 + 1] = d < 0.75 ? 1 : 0; col[i * 3 + 2] = d < 1.15 ? 1 : 0; if (d < 0.75) inside++; else if (d < 1.15) fade++; }
    const sw2 = []; mount.traverse((o) => { if (o.isMesh) sw2.push([o, o.material]); }); const hadCol = hm.geometry.attributes.color;
    hm.geometry.setAttribute("color", new TT.BufferAttribute(col, 3));
    for (const [o, was] of sw2) { const one = (m) => new TT.MeshBasicMaterial({ color: o === hm ? 0xffffff : 0x000000, vertexColors: o === hm, side: m.side, toneMapped: false }); o.material = Array.isArray(was) ? was.map(one) : one(was); }
    try { window.__LAMPS["box"] = api.still("eyes"); } finally { for (const [o, m] of sw2) o.material = m; if (hadCol) hm.geometry.setAttribute("color", hadCol); else hm.geometry.deleteAttribute("color"); }
    window.__LAMPSEEN["box"] = "head points inside the box (under 0.75) " + inside + ", in its fade (0.75 to 1.15) " + fade + ", of " + P.count;
    const keys = []; mount.traverse((o) => { if (o.isMesh) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) keys.push({ draw: o.name, material: m.name, key: m.customProgramCacheKey ? String(m.customProgramCacheKey()) : null }); }); window.__MATS.programKeys = keys;
    const mat = Array.isArray(hm.material) ? hm.material[0] : hm.material; const pc = mat.onBeforeCompile, pk = mat.customProgramCacheKey; const C = "vec3(0.0000, -0.0840, 0.0100)"; const FAR = "vec3(0.0000, 9.0000, 0.0100)";
    for (const [nm, which] of [["nobox-both", [0, 1]], ["nobox-grade-only", [0]], ["nobox-felt-only", [1]]]) {
      let hits = -1; mat.onBeforeCompile = (sh, r) => { pc.call(mat, sh, r); const parts = sh.fragmentShader.split(C); hits = parts.length - 1; let out = parts[0]; for (let k = 1; k < parts.length; k++) out += (which.includes(k - 1) ? FAR : C) + parts[k]; sh.fragmentShader = out; window.__NOBOXORDER = sh.fragmentShader.indexOf("sgMouthD") < sh.fragmentShader.indexOf("hfMouthD") ? "grade first" : "felt first"; };
      mat.customProgramCacheKey = () => (pk ? pk.call(mat) : "") + "|" + nm; mat.needsUpdate = true;
      try { window.__LAMPS[nm] = api.still("eyes"); } finally { mat.onBeforeCompile = pc; mat.customProgramCacheKey = pk; mat.needsUpdate = true; }
      window.__LAMPSEEN[nm] = "the box's centre found " + hits + " times in the head's compiled fragment shader, " + (window.__NOBOXORDER || "?") + "; moved to y 9 m at " + JSON.stringify(which); }
    // SCRATCH lamps6 (reading only, B3716 (2)): what the head's skin reads with no light: the felt term and the skin grade taken out of the head's compiled fragment shader one at a time, with all lights and with none; and the paint alone
    { const FELT = "reflectedLight.indirectDiffuse += diffuseColor.rgb * (uHeadFeltLamp"; const GRADE = ", sgMask);";
      for (const [nm, cut, dark] of [["all-nofelt", ["f"], false], ["all-nograde", ["g"], false], ["none-nofelt", ["f"], true], ["none-nograde", ["g"], true], ["none-nofelt-nograde", ["f", "g"], true]]) {
        let hf = -1, hg = -1; mat.onBeforeCompile = (sh, r) => { pc.call(mat, sh, r); let f = sh.fragmentShader; hf = f.split(FELT).length - 1; hg = f.split(GRADE).length - 1; if (cut.includes("f")) f = f.split(FELT).join("reflectedLight.indirectDiffuse += 0.0 * diffuseColor.rgb * (uHeadFeltLamp"); if (cut.includes("g")) f = f.split(GRADE).join(", 0.0 * sgMask);"); sh.fragmentShader = f; };
        mat.customProgramCacheKey = () => (pk ? pk.call(mat) : "") + "|" + nm; mat.needsUpdate = true;
        try { if (dark) Ls.forEach((x) => { x.visible = false; }); window.__LAMPS[nm] = api.still("eyes"); } finally { Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); mat.onBeforeCompile = pc; mat.customProgramCacheKey = pk; mat.needsUpdate = true; }
        window.__LAMPSEEN[nm] = "the felt term found " + hf + " times, the grade's mix " + hg + " times in the head's compiled fragment shader; taken out: " + JSON.stringify(cut) + "; lights seen: " + (dark ? "none" : "all as the page holds them"); }
      const TT6 = window.__THREE_REF; const sw6 = []; mount.traverse((o) => { if (o.isMesh) sw6.push([o, o.material]); });
      for (const [o, was] of sw6) { const one = (m) => new TT6.MeshBasicMaterial({ map: m.map ?? null, color: m.color ? m.color.clone() : 0xffffff, vertexColors: !!m.vertexColors, side: m.side, toneMapped: false }); o.material = Array.isArray(was) ? was.map(one) : one(was); }
      try { window.__LAMPS["paint"] = api.still("eyes"); } finally { for (const [o, m] of sw6) o.material = m; } window.__LAMPSEEN["paint"] = "MeshBasicMaterial with each draw's own map, colour and point colours, not tone mapped"; }
  }
  // SCRATCH lamps4 (reading only): the head's own normals at the still, in the eye's axes (MeshNormalMaterial, no normal map), for the band's lean
  { const TT = window.__THREE_REF; const sw3 = []; mount.traverse((o) => { if (o.isMesh) sw3.push([o, o.material]); });
    for (const [o, was] of sw3) { const one = (m) => new TT.MeshNormalMaterial({ side: m.side }); o.material = Array.isArray(was) ? was.map(one) : one(was); }
    try { window.__LAMPS["normals"] = api.still("eyes"); } finally { for (const [o, m] of sw3) o.material = m; } window.__LAMPSEEN["normals"] = "MeshNormalMaterial on every draw of his head"; }
  // SCRATCH lamps5 (reading only): the shadows' share by two other switches, since castShadow on the light moved 0 px:
  // (i) every light's shadow.intensity at 0 (if the build of three has it), all lights seen, and his top lamp alone; (ii) his head's draw taking no shadow (receiveShadow false).
  { const TT = window.__THREE_REF; const withSh = Ls.filter((l) => l.shadow); const had = withSh.map((l) => l.shadow.intensity); const has = withSh.length && had[0] !== undefined;
    const topL2 = Ls.find((x) => x.name === "world.light.man-top-donnie");
    if (has) { try { withSh.forEach((l) => { l.shadow.intensity = 0; }); window.__LAMPS["all-shadow0"] = api.still("eyes");
        if (topL2) { Ls.forEach((x) => { x.visible = x === topL2; }); window.__LAMPS["top-donnie-shadow0"] = api.still("eyes"); Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); } } finally { withSh.forEach((l, i) => { l.shadow.intensity = had[i]; }); Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); } }
    window.__LAMPSEEN["all-shadow0"] = "shadow.intensity " + (has ? "set 0 on " + withSh.length + " lights (they held " + JSON.stringify(had) + ")" : "not in this build");
    const hm2 = mount.getObjectByName("head"); const rs = hm2.receiveShadow; const mats2 = Array.isArray(hm2.material) ? hm2.material : [hm2.material];
    try { hm2.receiveShadow = false; mats2.forEach((m) => { m.needsUpdate = true; }); window.__LAMPS["head-takes-no-shadow"] = api.still("eyes");
      if (topL2) { Ls.forEach((x) => { x.visible = x === topL2; }); window.__LAMPS["top-donnie-head-takes-no-shadow"] = api.still("eyes"); } } finally { Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); hm2.receiveShadow = rs; mats2.forEach((m) => { m.needsUpdate = true; }); }
    window.__LAMPSEEN["head-takes-no-shadow"] = "receiveShadow false on the head's draw (it held " + rs + ")";
    const casters = []; let top3 = R; while (top3.parent) top3 = top3.parent; top3.traverse((o) => { if (o.isMesh && o.castShadow) { let p = o, chain = []; while (p && chain.length < 4) { chain.push(p.name || p.type); p = p.parent; } casters.push(chain.join(" < ")); } }); window.__MATS.shadowCasters = casters.filter((c) => /donnie/i.test(c)).slice(0, 60); window.__MATS.shadowCastersInAll = casters.length;
    const rend = { }; if (topL2 && topL2.shadow) { rend.topShadowMap = topL2.shadow.mapSize ? [topL2.shadow.mapSize.x, topL2.shadow.mapSize.y] : null; rend.autoUpdate = topL2.shadow.autoUpdate; rend.bias = topL2.shadow.bias; rend.normalBias = topL2.shadow.normalBias; rend.radius = topL2.shadow.radius; } window.__MATS.topLampShadow = rend;
  }
  window.__LAMPS["all-again"] = api.still("eyes"); window.__LAMPSEEN["all-again"] = Ls.filter((x) => x.visible).map((x) => x.name).join(",");
} finally { Ls.forEach((x, i) => { x.visible = wasSeen[i]; }); } }
      } finally { meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; }); }
    }
    const ballsTurnDeg = {}; const T = window.__THREE_REF;
    if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) { const e = new T.Euler().setFromQuaternion(b.quaternion, "YXZ"); ballsTurnDeg[n] = { downInTheNodesOwnAxes: +((e.x * 180) / Math.PI).toFixed(2), toHisLeft: +((e.y * 180) / Math.PI).toFixed(2) }; } }
    const lights = []; const root = window.__WORLD_ROOT;
    if (root && T) { root.updateMatrixWorld(true); root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); lights.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } }); }
    const ballsPlaceM = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsPlaceM[n] = b.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(5)); }
    // B1919 (2) (a): where each ball and what it hangs on stand in the room at the still (read only), for eye_aim.py
    const ballsInTheRoom = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsInTheRoom[n] = { world: b.matrixWorld.elements.map((v) => +v.toFixed(7)), hangsOn: b.parent.name, hangsOnWorld: b.parent.matrixWorld.elements.map((v) => +v.toFixed(7)), turn: b.quaternion.toArray().map((v) => +v.toFixed(7)) }; }
    // SCRATCH front: his head draw's own axes in the room at the still (the file's +z is his face's forward, +x his left, +y up, as the first mouth's viewang.py takes them)
    const hd = mount && mount.getObjectByName("head"); if (hd) { hd.updateWorldMatrix(true, false); window.__HEADWORLD = hd.matrixWorld.elements.map((v) => +v.toFixed(7)); }
    return { shapesSetOnMeshes, data, eyeShapes: mount ? eyeShapes : null, ballsTurnDeg: mount ? ballsTurnDeg : null, ballsPlaceM: mount ? ballsPlaceM : null, lights: root ? lights : null, ballsInTheRoom: mount ? ballsInTheRoom : null };
  }, { PLACE, AIM, FOV, LOOK, SHAPES });
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  { const hw = await page.evaluate(() => window.__HEADWORLD || null); if (hw) fs.writeFileSync(out.replace(/\.png$/, ".headworld.json"), JSON.stringify({ headWorld: hw, place: PLACE, aim: AIM, look: LOOK, fov: FOV })); }
  { const mask = await page.evaluate(() => window.__MASK || null); if (mask) fs.writeFileSync(out.replace(/\.png$/, ".mask.png"), Buffer.from(mask.split(",")[1], "base64")); }
  { const names = await page.evaluate(() => Object.keys(window.__LAMPS || {})); const seen = await page.evaluate(() => window.__LAMPSEEN || {});
    for (const n of names) { const d = await page.evaluate((k) => window.__LAMPS[k], n); fs.writeFileSync(out.replace(/\.png$/, `.lamp.${n.replace(/[^A-Za-z0-9_-]/g, "_")}.png`), Buffer.from(d.split(",")[1], "base64")); }
    fs.writeFileSync(out.replace(/\.png$/, ".lamps.json"), JSON.stringify({ names, seenAtEachStill: seen, whatDrawsUnlit: await page.evaluate(() => window.__MATS || null) })); }
  { const parts = await page.evaluate(() => window.__PARTS || null); if (parts) fs.writeFileSync(out.replace(/\.png$/, ".parts.png"), Buffer.from(parts.split(",")[1], "base64")); }
  const own = path.join(root, `public/assets/men/donnie-head.${tier}.glb`);
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/ring_still.mjs", drawerAsked: DRAWER, checkout: { commit: git("rev-parse HEAD"), parents: git("rev-list --parents -n 1 HEAD").split(" ").slice(1), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    page: url, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : { file: own, sha256: sha(own), is: "the checkout's own" },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, state: `tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells, look held on [${LOOK}] since 1080; still of view eyes`,
    angle: hisOwn ? "the upright angle 6.0 degrees from the light's builder's place (not the seat's 3x or 6x)" : `the number ${FOV} handed to the page's setCamera from the place given; seat_angle.py reads what upright angle the picture has`, eyeShapes: "the page's own at that state", eyeShapesThePageHadSetAtTheStill: eyeShapes, ballsTurnAtTheStillDeg: ballsTurnDeg, eyeballsMiddlesInTheRoomM: ballsPlaceM, lookHeldOnM: hisOwn ? undefined : LOOK, eyeballsInTheRoom: ballsInTheRoom ?? undefined, lights: lights ?? undefined, face: hisOwn ? undefined : FACE ? { name: FACE, shapes: SHAPES, shapesSetOnHowManyMeshes: shapesSetOnMeshes, otherShapes: "every other shape whose name does not begin with eye at 0; the eye shapes as the page had set them" } : { name: "rest, the look held on the place given", shapes: {} }, pageErrors: errors, pngSha256: sha(out) }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
