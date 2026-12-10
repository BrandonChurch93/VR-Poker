#!/usr/bin/env node
// Scratch stills for the lead's B5839 (3). Not a proof. Run from a clean whole tree:
//   node /tmp/stills_b5839/stills.mjs --man vince|sal --tier film|rough --out DIR
// The same rest as stills_b5802.mjs: take hand.before-draw, seed 1987, frame 33, view room.v1; the man at 3 times the
// seat view's size, the free camera at the seat's eye place aimed 0.08 m under his head mount.
//   --man vince: vince_3x_rest alone.   --man sal: seat_rest, then sal_3x_rest.
// Beside each 3x still a boxes file: where the man's head lies in the picture (every drawn point of every shape under his
// head mount, as posed at that frame, put through the still's own camera numbers), and where the points lie that the named
// face shapes move. No text is drawn in any picture.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const cwd = process.cwd();
const { args, openPage, pngOf, now, seconds, writeRecord } = await import(pathToFileURL(join(cwd, "tools/lib/page.mjs")).href);
const a = args();
const tier = a.flag("tier", "film");
const man = a.flag("man");
const outDir = a.flag("out");
if (!outDir || !["vince", "sal"].includes(man)) throw new Error("Give --out DIR and --man vince|sal.");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const MOUNTS = { sal: "sal_head_mount", vince: "vince_head_mount" };
// The shapes whose points are boxed. Vince: the shapes of pipeline/heads/vince/presets.json faces.rest without the brow.
const GROUPS = {
  vince: { mouth: ["mouthPressLeft", "mouthPressRight", "mouthFrownLeft", "mouthFrownRight"], toothpick: ["vince_toothpickBite"], eyesDown: ["eyeLookDownLeft", "eyeLookDownRight"] },
  sal: { mouth: ["mouthPressLeft", "mouthPressRight", "mouthFrownLeft", "mouthFrownRight", "mouthSmileLeft", "mouthSmileRight"], jaw: ["jawOpen"] },
};
const REST = "hand.before-draw";
const REST_SEED = 1987;
const REST_FRAME = 33;
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const mountOf = (page, name) => page.evaluate((name) => {
  let scene = window.vrPokerWorld.lights.group;
  while (scene.parent) scene = scene.parent;
  const o = scene.getObjectByName(name);
  if (!o) return null;
  o.updateWorldMatrix(true, false);
  const e = o.matrixWorld.elements;
  return { at: [e[12], e[13], e[14]] };
}, name);
const boxesOf = (page, name, groups, camera) => page.evaluate(({ name, groups, camera, W, H }) => {
  let scene = window.vrPokerWorld.lights.group;
  while (scene.parent) scene = scene.parent;
  const mount = scene.getObjectByName(name);
  if (!mount) return null;
  scene.updateMatrixWorld(true);
  const V = mount.position.constructor;
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const norm = (p) => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };
  const z = norm(sub(camera.place, camera.aim));
  const x = norm(cross([0, 1, 0], z));
  const y = cross(z, x);
  const t = Math.tan((camera.fov * Math.PI) / 360);
  const px = (w) => { const d = sub(w, camera.place); const zv = -dot(d, z); return [(dot(d, x) / (zv * t * (W / H)) + 1) / 2 * W, (1 - dot(d, y) / (zv * t)) / 2 * H]; };
  const grow = (b, p) => { if (!b) return [p[0], p[1], p[0], p[1]]; if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; return b; };
  const out = { head: null, meshes: [], groups: {}, posed: true };
  for (const g in groups) out.groups[g] = { anyStep: null, tenthOfGreatest: null, points: 0, shapesFound: [] };
  const v = new V();
  mount.traverse((m) => {
    if (!m.isMesh || !m.visible || !m.geometry || !m.geometry.attributes.position) return;
    const pos = m.geometry.attributes.position;
    const n = pos.count;
    const at = new Array(n);
    let box = null;
    for (let i = 0; i < n; i++) {
      if (typeof m.getVertexPosition === "function") m.getVertexPosition(i, v); else { v.fromBufferAttribute(pos, i); out.posed = false; }
      v.applyMatrix4(m.matrixWorld);
      const p = px([v.x, v.y, v.z]);
      at[i] = p; box = grow(box, p); out.head = grow(out.head, p);
    }
    out.meshes.push({ name: m.name || (m.parent && m.parent.name) || "(no name)", points: n, box, shapes: m.morphTargetDictionary ? Object.keys(m.morphTargetDictionary).length : 0 });
    const dict = m.morphTargetDictionary;
    const morphs = m.geometry.morphAttributes && m.geometry.morphAttributes.position;
    if (!dict || !morphs) return;
    const rel = m.geometry.morphTargetsRelative === true;
    for (const g in groups) for (const shape of groups[g]) {
      const idx = dict[shape];
      if (typeof idx !== "number" || !morphs[idx]) continue;
      const mo = morphs[idx];
      const len = new Float32Array(n);
      let greatest = 0;
      for (let i = 0; i < n; i++) {
        const dx = mo.getX(i) - (rel ? 0 : pos.getX(i)), dy = mo.getY(i) - (rel ? 0 : pos.getY(i)), dz = mo.getZ(i) - (rel ? 0 : pos.getZ(i));
        const l = Math.hypot(dx, dy, dz); len[i] = l; if (l > greatest) greatest = l;
      }
      const G = out.groups[g];
      G.shapesFound.push(`${m.name || "(no name)"}:${shape} greatest step ${greatest.toFixed(6)}`);
      for (let i = 0; i < n; i++) {
        if (len[i] > 1e-7) { G.anyStep = grow(G.anyStep, at[i]); G.points++; }
        if (greatest > 0 && len[i] >= 0.1 * greatest) G.tenthOfGreatest = grow(G.tenthOfGreatest, at[i]);
      }
    }
  });
  return out;
}, { name, groups, camera, W: format.width, H: format.height });
let code = 0;
const saveTo = async (info, name, extra, draw) => {
  const started = now();
  const dataUrl = await draw();
  const drawSeconds = seconds(started);
  const out = join(outDir, `${name}_${tier}.png`);
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { commit: fullCommit(), what: `B5839 (3) scratch still, not a proof: ${name}`, tier, samples: info.samples, format, ...extra, drawSeconds });
  console.log(`${out}  ${drawSeconds.toFixed(1)} s`);
};
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: REST_SEED, query: { preset: REST } });
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const takeSha256 = await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); return t.sha256; }, { preset: REST, seed: REST_SEED });
  const base = { seed: REST_SEED, preset: REST, frame: REST_FRAME, takeSha256 };
  if (man === "sal") await saveTo(info, "seat_rest", { ...base, view: "room.v1" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: REST_FRAME }));
  // Vince alone: his mount as the B5802 film stills' records hold it for this frame (the same on 1713e7ab and bfa3d3fa), so
  // no other picture is drawn first; the mount is read again after the still and printed beside it.
  const head = man === "vince" ? { at: [-0.8515373853513941, 1.3313984631002245, -0.000549306198167236] } : await mountOf(page, MOUNTS[man]);
  if (!head) throw new Error(`${man}: no head mount`);
  const camera = { place: EYE, aim: [head.at[0], head.at[1] - 0.08, head.at[2]], fov: fov3 };
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
  await saveTo(info, `${man}_3x_rest`, { ...base, view: "free camera", camera, times: TIMES, headMount: head }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: REST_FRAME }));
  const after = await mountOf(page, MOUNTS[man]);
  console.log(`mount used ${JSON.stringify(head.at)}; mount read after the still ${JSON.stringify(after && after.at)}`);
  try {
    const boxes = await boxesOf(page, MOUNTS[man], GROUPS[man], camera);
    writeFileSync(join(outDir, `${man}_3x_rest_${tier}.boxes.json`), JSON.stringify({ commit: fullCommit(), what: "B5839 (3) scratch: boxes in the still's px, x0 y0 x1 y1, from the head's drawn points through the still's camera numbers (up 0 1 0, fov the frame's height)", tier, format, camera, frame: REST_FRAME, boxes }, null, 1) + "\n");
    console.log(`boxes: head ${JSON.stringify(boxes && boxes.head && boxes.head.map(Math.round))}`);
    // The face as posed for the still: every face shape's value on each shape under the mount that carries shapes, and
    // how each part under the mount stands (its own place and turn against its parent).
    const posed = await page.evaluate((name) => {
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const mount = scene.getObjectByName(name);
      const out = { shapes: {}, parts: {} };
      mount.traverse((m) => {
        if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) {
          const v = {};
          for (const k in m.morphTargetDictionary) v[k] = m.morphTargetInfluences[m.morphTargetDictionary[k]];
          out.shapes[m.name || "(no name)"] = v;
        }
        if (m !== mount && (m.isMesh || /eyeball|toothpick|cigar|head/i.test(m.name || ""))) out.parts[(m.name || "(no name)") + (out.parts[m.name] ? "#" + m.id : "")] = { place: m.position.toArray(), turn: m.quaternion.toArray() };
      });
      return out;
    }, MOUNTS[man]);
    writeFileSync(join(outDir, `${man}_3x_rest_${tier}.posed.json`), JSON.stringify({ commit: fullCommit(), what: "B5848 (2) scratch: the face as posed for the still", tier, frame: REST_FRAME, posed }, null, 1) + "\n");
    console.log(`posed: ${Object.keys(posed.shapes).length} shapes with face shapes, ${Object.keys(posed.parts).length} parts`);
  } catch (e) { console.error(`boxes failed: ${e.message}`); }
  await page.evaluate(() => window.vrPoker.setCamera(null));
} catch (e) { code = 1; console.error(`rest failed: ${e.message}`); for (const l of consoleLines.slice(-8)) console.error("  page " + l); } finally { await close(); }
process.exit(code);
