#!/usr/bin/env node
// THE BUILT HANDS AND THE WATCH IN THEIR BIND POSE, FOR A NEW SKIN TO BE DRAWN OVER (ruling B977, 3).
//
//   node pipeline/look/bench/hands_tools/bind_stills.mjs --out <folder> [--tier film] [--size 2048] [--trial 1] [--spread 8 --sides left]
//
// The film tier's own files (public/models/hands/<side>-hand.<tier>.glb) are loaded as they are and drawn as their
// bones stand in the file (no pose is set): no perspective, a plain mid-grey ground, an even white light from every
// side and a weaker one from the eye, no shadows. The page's own skin and cloth shaders are NOT used: these are the
// files' pictures on three's standard material. Each hand: back, palm, thumb's side, little finger's side, fingers up,
// the watch hidden; what is framed is 80 in 100 of the frame's side. The watch alone: face,
// side (from the fingers' end, and across the arm), back. Two frames of each hand: the arm (fingertips to the elbow,
// 0.26 m up the arm; the sleeve's mesh runs on to 0.52 m and leaves the frame) and the hand (to 0.06 m up the sleeve). measures.json holds the sizes in mm, read from the same vertices.
// The axes are the wrist bone's: x across the hand, y out of the back of the hand, -z toward the fingers.
// --spread <mm> (ruling B1033, 3a): the same stills of the hand with its four fingers spread, the camera and frame
// those of the bind pose. Each finger is turned about its knuckle (its proximal bone's joint), about the way out of the
// back of the hand; the thumb and the forearm's stub stay. The angle between two neighbours is raised a degree at a
// time until the gap between their skins is <mm> or more at every station from the web's end to the tips, or to 20
// degrees. The web's end is where, in the bind pose, the gap first stays at 1.5 mm or more (stations 2 mm long,
// along the first finger of the pair from its knuckle's joint). The watch is not drawn; spread_<tier>.json holds the
// angles and the gaps.
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, extname } from "node:path";
const REPO = process.env.VRPOKER_REPO ?? process.cwd();
const { args, record } = await import(join(REPO, "tools/lib/page.mjs"));
const { launch } = await import(join(REPO, "tools/lib/browser.mjs"));
const a = args();
const out = resolve(a.flag("out", "out/work/bind"));
const tier = a.flag("tier", "film");
const size = Number(a.flag("size", "2048"));
const FOREARM = 0.26; // the forearm bone, src/hands (elbow to wrist joint)
const HAND_UP = 0.06;
const trial = a.flag("trial", "0") === "1";
const spread = Number(a.flag("spread", "0"));
const sides = a.flag("sides", "left,right").split(",");
// The commit is read once, before this run writes anything: its own stills would else count as changes.
const { execFileSync } = await import("node:child_process");
const gitOut = (...g) => execFileSync("git", g, { cwd: REPO, encoding: "utf8" }).trim();
const changes = gitOut("status", "--porcelain");
if (!trial && changes.length > 0) throw new Error("the tree has changes: commit first, or --trial 1");
const commitNamed = gitOut("rev-parse", "HEAD") + (changes.length > 0 ? "+changes" : "");
const rec = (extra) => ({ ...record(extra), commit: commitNamed });
mkdirSync(out, { recursive: true });
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".glb": "model/gltf-binary", ".html": "text/html" };
const HTML = `<!doctype html><html><head><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script></head><body style="margin:0;background:#808080"><canvas id="c" width="${size}" height="${size}"></canvas><script type="module">
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(${size}, ${size}, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const GREY = new THREE.Color(0x808080); const ENV = 0.6, HEAD = 0.5; window.lights = { ENV, HEAD };
// an even white light from every side: a white ball round the scene, taken as the surroundings
const pm = new THREE.PMREMGenerator(renderer); const ball = new THREE.Scene(); ball.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide })));
const even = pm.fromScene(ball).texture;
const load = (url) => new Promise((ok, no) => new GLTFLoader().load(url, ok, undefined, no));
const V = () => new THREE.Vector3();
window.shoot = async (side, tier) => {
  const gltf = await load("/public/models/hands/" + side + "-hand." + tier + ".glb");
  const scene = new THREE.Scene(); scene.background = GREY; scene.environment = even; scene.environmentIntensity = ENV; scene.add(gltf.scene);
  const head = new THREE.DirectionalLight(0xffffff, HEAD); scene.add(head); scene.add(head.target);
  scene.updateMatrixWorld(true);
  const meshes = []; gltf.scene.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; meshes.push(o); } });
  const wrist = gltf.scene.getObjectByName("wrist"); const inv = wrist.matrixWorld.clone().invert();
  // the file's wrist bone has its fingers along +y and the back of the hand at +z: turned here to the game's frame (y out of the back, -z to the fingers)
  const bone = (n) => { const b = gltf.scene.getObjectByName(n); if (!b) return null; const w = b.getWorldPosition(V()).applyMatrix4(inv); return V().set(w.x, w.z, -w.y); };
  // every vertex as the skin puts it, in the wrist's frame, metres
  const pts = {}; for (const m of meshes) { const pos = m.geometry.getAttribute("position"); const list = []; const v = V();
    for (let i = 0; i < pos.count; i++) { if (m.isSkinnedMesh) m.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); list.push([v.x, v.z, -v.y]); }
    pts[m.name.replace(/^(left|right)_/, "").replace(/_mesh$/, "")] = list; }
  const ext = (list, k) => { let lo = Infinity, hi = -Infinity; for (const p of list) { lo = Math.min(lo, p[k]); hi = Math.max(hi, p[k]); } return [lo, hi]; };
  const box = (list) => [0, 1, 2].map((k) => ext(list, k));
  const mm = (x) => Math.round(x * 10000) / 10;
  const names = Object.keys(pts); const isWatch = (n) => n.startsWith("watch");
  const handPts = names.filter((n) => !isWatch(n)).flatMap((n) => pts[n]); const watchPts = names.filter(isWatch).flatMap((n) => pts[n]);
  const thumb = bone("thumb-tip"); const thumbSign = Math.sign(thumb.x);
  const cols = [0, 1, 2].map((k) => V().setFromMatrixColumn(wrist.matrixWorld, k).normalize()); const axes = [cols[0], cols[2], cols[1].clone().negate()];
  const toWorld = (p) => V().set(p[0], -p[2], p[1]).applyMatrix4(wrist.matrixWorld);
  const dir = (x, y, z) => V().addScaledVector(axes[0], x).addScaledVector(axes[1], y).addScaledVector(axes[2], z).normalize();
  const show = (pred) => { for (const m of meshes) m.visible = pred(m.name.replace(/^(left|right)_/, "").replace(/_mesh$/, "")); };
  const draw = (list, from, up, half, zs) => { // from: the way from the thing to the eye; half: half the frame's side, metres; zs: the stretch along the arm that is framed
    const b = box(list); if (zs) b[2] = zs; const c = toWorld(b.map((e) => (e[0] + e[1]) / 2));
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 10); cam.position.copy(c).addScaledVector(from, 2); cam.up.copy(up); cam.lookAt(c); cam.updateMatrixWorld(true);
    head.position.copy(cam.position); head.target.position.copy(c); head.target.updateMatrixWorld(true);
    renderer.render(scene, cam); return canvas.toDataURL("image/jpeg", 0.9); };
  const out = { side, tier, stills: {}, measures: {} };
  // ---- the fingers spread (B1033, 3a): the frame stays the bind pose's (handPts and tipZ are read before the turn)
  const tipZBind = box(pts["hand_clay"])[2][0];
  if (${spread} > 0) {
    const WANT = ${spread}, CAP = 20, WEB = 1.5;
    const clayMesh = meshes.find((m) => /hand_clay/.test(m.name) || /hand_clay/.test(m.parent ? m.parent.name : ""));
    const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"];
    const sk = clayMesh.skeleton, si = clayMesh.geometry.getAttribute("skinIndex"), sw = clayMesh.geometry.getAttribute("skinWeight");
    const own = FINGERS.map(() => []);
    for (let i = 0; i < si.count; i += 2) { const w = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) { const n = sk.bones[si.getComponent(i, k)].name; const f = FINGERS.findIndex((x) => n.startsWith(x + "-phalanx") || n === x + "-tip"); if (f >= 0) w[f] += sw.getComponent(i, k); }
      const f = w.indexOf(Math.max(...w)); if (w[f] >= 0.5) own[f].push(i); }
    const knuckle = FINGERS.map((f) => gltf.scene.getObjectByName(f + "-phalanx-proximal")); const rest = knuckle.map((b) => b.quaternion.clone());
    const setAngles = (deg) => { knuckle.forEach((b, k) => { b.quaternion.copy(rest[k]); b.updateWorldMatrix(true, false);
        const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()), wq = b.getWorldQuaternion(new THREE.Quaternion());
        b.quaternion.copy(pq.invert().multiply(new THREE.Quaternion().setFromAxisAngle(axes[1], (-thumbSign * deg[k] * Math.PI) / 180)).multiply(wq)); });
      scene.updateMatrixWorld(true); for (const m of meshes) if (m.isSkinnedMesh) m.skeleton.update(); };
    const posed = (list) => { const v = V(); return list.map((i) => { clayMesh.getVertexPosition(i, v); v.applyMatrix4(clayMesh.matrixWorld).applyMatrix4(inv); return [v.x, v.z, -v.y]; }); };
    // the gap between two fingers' skins by station: for every point of finger a, the nearest point of finger b
    const profile = (fa, fb) => { const A = posed(own[fa]), B = posed(own[fb]); const k = bone(FINGERS[fa] + "-phalanx-proximal"), t = bone(FINGERS[fa] + "-tip"); const ax = t.clone().sub(k).normalize(); const bins = {};
      for (const p of A) { let best = Infinity; for (const q of B) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < best) best = d; }
        const s = Math.floor((((p[0] - k.x) * ax.x + (p[1] - k.y) * ax.y + (p[2] - k.z) * ax.z) * 1000) / 2) * 2; bins[s] = Math.min(bins[s] ?? Infinity, Math.sqrt(best) * 1000); }
      return bins; };
    const PAIRS = [[0, 1], [1, 2], [2, 3]]; const r1 = (x) => Math.round(x * 10) / 10;
    const bindGaps = PAIRS.map(([x, y]) => profile(x, y));
    const webEnd = bindGaps.map((b) => { const ss = Object.keys(b).map(Number).sort((p, q) => p - q); for (let i = 0; i < ss.length; i++) if (ss[i] >= 0 && ss.slice(i).every((s) => b[s] >= WEB)) return ss[i]; return null; });
    const least = (b, from) => Math.min(...Object.keys(b).map(Number).filter((s) => s >= from).map((s) => b[s]));
    const between = [0, 0, 0]; const anglesOf = (d) => [d[1] / 2 + d[0], d[1] / 2, -d[1] / 2, -d[1] / 2 - d[2]];
    for (const p of [1, 0, 2]) { for (;;) { setAngles(anglesOf(between)); if (least(profile(...PAIRS[p]), webEnd[p]) >= WANT || between[p] >= CAP) break; between[p] += 1; } }
    setAngles(anglesOf(between));
    const after = PAIRS.map(([x, y]) => profile(x, y));
    const row = (b) => Object.fromEntries(Object.keys(b).map(Number).sort((p, q) => p - q).filter((s) => s >= 0).map((s) => [s, r1(b[s])]));
    out.spread = { wantMm: WANT, capDeg: CAP, pairs: ["index to middle", "middle to ring", "ring to pinky"], betweenNeighboursDeg: between,
      eachFingerTowardTheThumbDeg: Object.fromEntries(FINGERS.map((f, k) => [f, anglesOf(between)[k]])), webEndMmFromTheKnuckleJoint: webEnd,
      leastGapFromTheWebEndBindMm: bindGaps.map((b, i) => r1(least(b, webEnd[i]))), leastGapFromTheWebEndSpreadMm: after.map((b, i) => r1(least(b, webEnd[i]))),
      gapByStationBindMm: bindGaps.map(row), gapByStationSpreadMm: after.map(row), pointsOfEachFinger: own.map((o) => o.length),
      note: "a station is 2 mm long, along the pair's first finger from its knuckle's joint; the gap is from each second point of that finger's skin to the nearest second point of its neighbour's" };
  }
  // ---- the hand, the watch hidden
  const up = dir(0, 0, -1); const tipZ = tipZBind;
  show((n) => !isWatch(n));
  // two frames, each at one scale for its four stills: the arm (fingertips to the elbow, FOREARM m up the arm from the wrist joint; the sleeve runs on out of the frame) and the hand (fingertips to HAND_UP m up the sleeve)
  out.frames = {};
  for (const [name, upTo] of [["arm", ${FOREARM}], ["hand", ${HAND_UP}]]) {
    const zs = [tipZ, upTo]; const half = (upTo - tipZ) / 0.8 / 2;
    out.stills[name + "_back"] = draw(handPts, dir(0, 1, 0), up, half, zs);
    out.stills[name + "_palm"] = draw(handPts, dir(0, -1, 0), up, half, zs);
    out.stills[name + "_thumb_side"] = draw(handPts, dir(thumbSign, 0, 0), up, half, zs);
    out.stills[name + "_little_side"] = draw(handPts, dir(-thumbSign, 0, 0), up, half, zs);
    out.frames[name] = { mmPerPx: (2 * half * 1000) / ${size}, fromTheWristJointMm: [tipZ * 1000, upTo * 1000] };
  }
  // ---- the sizes
  const clay = pts["hand_clay"]; const cuff = pts["denim_cuff"]; const near = (list, z, t) => list.filter((p) => Math.abs(p[2] - z) <= t);
  const cut = (list, z, t = 0.003) => { const s = near(list, z, t); if (s.length < 6) return null; const x = ext(s, 0), y = ext(s, 1); return { widthMm: mm(x[1] - x[0]), thicknessMm: mm(y[1] - y[0]), points: s.length }; };
  const M = out.measures;
  M.axes = "the wrist bone's frame: x across the hand (the thumb is at x " + (thumbSign > 0 ? "+" : "-") + "), y out of the back of the hand, -z toward the fingers; 0 0 0 is the wrist joint (the crease)";
  M.clayBoxMm = box(clay).map((e) => e.map(mm)); M.cuffBoxMm = box(cuff).map((e) => e.map(mm));
  M.wristAtTheJoint = cut(clay, 0); M.wrist10mmUpTheArm = cut(clay, 0.01); M.wrist20mmUpTheArm = cut(clay, 0.02);
  M.palmAcrossTheKnuckles = cut(clay, bone("middle-finger-phalanx-proximal").z, 0.004);
  const mid = bone("middle-finger-tip"); M.middleTipBoneMm = [mm(mid.x), mm(mid.y), mm(mid.z)];
  M.handLengthWristJointToFarthestClayMm = mm(-ext(clay, 2)[0]);
  M.handLengthWristJointToMiddleTipBoneMm = mm(Math.hypot(mid.x, mid.y, mid.z));
  M.clayBehindTheWristJointMm = mm(ext(clay, 2)[1]);
  M.cuff = { fromTheJointMm: ext(cuff, 2).map(mm), lengthAlongTheArmMm: mm(ext(cuff, 2)[1] - ext(cuff, 2)[0]), widthMm: mm(ext(cuff, 0)[1] - ext(cuff, 0)[0]), thicknessMm: mm(ext(cuff, 1)[1] - ext(cuff, 1)[0]), atItsHandEnd: cut(cuff, ext(cuff, 2)[0] + 0.003), atItsArmEnd: cut(cuff, ext(cuff, 2)[1] - 0.003) };
  M.fingers = {}; for (const f of ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"]) { const t = bone(f + "-tip"); M.fingers[f] = { tipBoneMm: [mm(t.x), mm(t.y), mm(t.z)] }; }
  const tips = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"].map((f) => bone(f + "-tip"));
  M.tipToTipMm = { indexToMiddle: mm(tips[0].distanceTo(tips[1])), middleToRing: mm(tips[1].distanceTo(tips[2])), ringToPinky: mm(tips[2].distanceTo(tips[3])), thumbToIndex: mm(thumb.distanceTo(tips[0])) };
  M.triangles = Object.fromEntries(meshes.map((m) => [m.name, (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count) / 3]));
  // ---- the watch alone
  if (watchPts.length && !(${spread} > 0)) {
    const cs = pts["watch_case"], dl = pts["watch_dial"], st = pts["watch_strap"]; const cb = box(cs), db = box(dl), sb = box(st);
    // the dial's own face: the way out of it is the thin way of the dial's box
    const thin = [0, 1, 2].sort((p, q) => (db[p][1] - db[p][0]) - (db[q][1] - db[q][0]))[0];
    const dc = db.map((e) => (e[0] + e[1]) / 2), cc = cb.map((e) => (e[0] + e[1]) / 2);
    M.watch = { caseBoxMm: cb.map((e) => e.map(mm)), dialBoxMm: db.map((e) => e.map(mm)), strapBoxMm: sb.map((e) => e.map(mm)), caseMiddleMm: cc.map(mm), dialMiddleMm: dc.map(mm), thinAxisOfTheDial: "xyz"[thin],
      caseAcrossTheArmMm: mm(cb[0][1] - cb[0][0]), caseAlongTheArmMm: mm(cb[2][1] - cb[2][0]), caseOutOfTheArmMm: mm(cb[1][1] - cb[1][0]), dialAcrossMm: mm(db[0][1] - db[0][0]), dialAlongMm: mm(db[2][1] - db[2][0]),
      strapWidthAlongTheArmMm: mm(sb[2][1] - sb[2][0]), strapAcrossTheArmMm: mm(sb[0][1] - sb[0][0]), strapOutOfTheArmMm: mm(sb[1][1] - sb[1][0]),
      caseOnTheBackOfTheWrist: (() => { const top = cs.filter((p) => p[1] > 0); const t = box(top); return { acrossMm: mm(t[0][1] - t[0][0]), alongTheArmMm: mm(t[2][1] - t[2][0]), thicknessMm: mm(t[1][1] - t[1][0]), fromTheWristAxisMm: t[1].map(mm), upTheArmFromTheJointMm: t[2].map(mm), points: top.length }; })(),
      caseUnderTheWrist: (() => { const bot = cs.filter((p) => p[1] <= 0); if (!bot.length) return null; const t = box(bot); return { acrossMm: mm(t[0][1] - t[0][0]), alongTheArmMm: mm(t[2][1] - t[2][0]), thicknessMm: mm(t[1][1] - t[1][0]), points: bot.length }; })(),
      caseMiddleUpTheArmFromTheJointMm: mm(cc[2]), caseNearEdgeUpTheArmFromTheJointMm: mm(cb[2][0]), caseFarEdgeUpTheArmFromTheJointMm: mm(cb[2][1]), dialFaceOutOfTheBackFromTheJointMm: mm(db[1][1]) };
    const wl = Math.max(...box(watchPts).map((e) => e[1] - e[0])); const wh = wl / 0.8 / 2;
    show(isWatch);
    out.stills.watch_face = draw(watchPts, dir(0, 1, 0), up, wh);
    out.stills.watch_side = draw(watchPts, dir(0, 0, -1), dir(0, 1, 0), wh);
    out.stills.watch_side_across = draw(watchPts, dir(thumbSign, 0, 0), dir(0, 1, 0), wh);
    out.stills.watch_back = draw(watchPts, dir(0, -1, 0), up, wh);
    out.watchMmPerPx = (2 * wh * 1000) / ${size};
  }
  out.lights = window.lights; out.measures.spread = out.spread ?? null;
  return out;
};
window.ready = true;
</script></body></html>`;
const server = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/bind.html") { res.writeHead(200, { "content-type": "text/html" }); res.end(HTML); return; }
  const file = join(REPO, url);
  if (!file.startsWith(REPO) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }); res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const { browser, page, consoleLines } = await launch({ width: size, height: size });
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/bind.html`);
  await page.waitForFunction("window.ready === true", null, { timeout: 120000 });
  const all = {};
  for (const side of sides) {
    const r = await page.evaluate(([s, t]) => window.shoot(s, t), [side, tier]);
    for (const [name, url] of Object.entries(r.stills)) {
      const file = join(out, `${name.startsWith("watch") ? name : side + "_" + name}_${tier}.jpg`);
      writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      writeFileSync(file + ".record.json", JSON.stringify(rec({ what: `the built ${name.startsWith("watch") ? "watch alone" : side + " hand and cuff, the watch hidden"} in the file's ${spread > 0 ? "bind pose with the four fingers spread about their knuckles (the gap asked: " + spread + " mm; the frame is the bind pose's)" : "bind pose"}: ${name.replace(/_/g, " ")}`, tier, file: `public/models/hands/${side}-hand.${tier}.glb`, size, mmPerPx: Math.round((name.startsWith("watch") ? r.watchMmPerPx : r.frames[name.split("_")[0]].mmPerPx) * 10000) / 10000, ...(name.startsWith("watch") ? {} : { framedFromTheWristJointMm: r.frames[name.split("_")[0]].fromTheWristJointMm.map((v) => Math.round(v * 10) / 10) }), light: `an even white light from every side (${r.lights.ENV}) and one from the eye (${r.lights.HEAD}); no shadows; three's standard material, not the page's shaders`, ground: "#808080", perspective: "none" }), null, 2) + "\n");
    }
    all[side] = { frames: r.frames, mmPerPxWatch: r.watchMmPerPx ?? null, ...r.measures };
    console.log(`[bind] ${side}: ${Object.keys(r.stills).join(", ")}`);
  }
  writeFileSync(join(out, `${spread > 0 ? "spread" : "measures"}_${tier}.json`), JSON.stringify({ ...rec({ what: spread > 0 ? "the spread of the four fingers (angles, gaps by station) and the sizes of the bind pose, mm" : "sizes of the built hands, cuffs and watch in the bind pose, mm", tier }), measures: all }, null, 1) + "\n");
  console.log(JSON.stringify(all, null, 0).slice(0, 6000));
} finally { if (consoleLines.length) console.log(consoleLines.slice(0, 8).join("\n")); await browser.close(); server.close(); }
