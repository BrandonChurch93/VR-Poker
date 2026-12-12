// B7223 (5): ONE page start, one browser, one page, the tiers in turn (the page way of B7180 / B7190 / B7210):
//  rough, night 26 from tick 0 (autoplay), the mended rough body (the scratch commit's blob) served in the committed file's place: stills from the seat at ticks 1010 and 1090;
//  then film, the tree's committed files: a still at tick 1090 lit, then the same pose with every opaque standard material in one flat colour by part.
// The page's copy of src/capture/api.ts is given, in the browser alone, the lines of B7180 (the scene handed out and __pose). No file of the tree is written.   node mend.mjs <out dir>
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2]; const COPY = process.env.COPY; const LIST = JSON.parse(fs.readFileSync(process.env.LIST, "utf8"));
const SEED = 26; const W = 1280, H = 960, port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch(); let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.split(a).length === 2) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__pose = (w) => now.scene.draw(w, { tick: w.tick, shutter: 0, next: null, frame: -1, seed: w.seed, tier, diagnostic, captions, wristsBefore: night ? night.wristsBefore() : undefined });"); patched++; }
  await route.fulfill({ response: got, body: text });
});
let served = 0; const bytes = fs.readFileSync(COPY);
await page.route(/sal-body\.rough\.glb/, async (route) => { served++; await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: bytes }); });
const f = (x) => x.toFixed(4);
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
const all = { rough: null, film: null };
const T0 = Date.now();

async function tierPage(tier, TICKS, PTS, flat) {
  const t0 = Date.now(); const p0 = patched;
  await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=${SEED}&preset=night.first&captions=0`);
  await page.waitForFunction(() => window.vrPoker, null, { timeout: 120000 });
  await page.evaluate(async () => { await window.vrPoker.ready; });
  console.log(`K7223 PAGE ${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; api patched ${patched - p0}; the mended rough body served ${served} time(s) so far, ${bytes.length} bytes; all else the tree's committed files`);
  if (patched - p0 !== 1) { console.log(`K7223 PAGE ${tier} STOPPED: the page's api.ts did not take the lines (${patched - p0}); no still`); return { error: "api" }; }
  if (tier === "rough" && served < 1) { console.log("K7223 PAGE rough STOPPED: the mended file was not served; no still"); return { error: "served" }; }
  const set = await page.evaluate(({ PTS, LIST }) => {
    const v = window.vrPoker; const auto = v.setAutoplay(true);
    const T = window.__THREE, s = window.__gs;
    const cy = []; s.scene.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && typeof o.morphTargetDictionary.collarYield === "number" && o.morphTargetInfluences) cy.push({ m: o, i: o.morphTargetDictionary.collarYield }); });
    if (!cy.length) return { error: "no mesh carries collarYield" };
    const ce = cy.find((e) => e.m.name === "sal_shirt") ?? cy[0]; const body = ce.m; const pos = body.geometry.getAttribute("position");
    const wOf = () => Math.max(...cy.map((e) => e.m.morphTargetInfluences[e.i]));
    const hm = s.scene.getObjectByName("sal_head_mount");
    const pitch = () => { const q = new T.Quaternion(); hm.getWorldQuaternion(q); const fw = new T.Vector3(0, 0, 1).applyQuaternion(q); return (Math.atan2(-fw.y, Math.hypot(fw.x, fw.z)) * 180) / Math.PI; };
    const cam = s.camera; const eye = new T.Vector3();
    let poseErr = ""; try { window.__pose(v.state()); } catch (e) { poseErr = String(e).slice(0, 200); }
    if (poseErr) return { error: "the pose alone threw: " + poseErr };
    const wPose0 = wOf();
    const px = (p) => { const q = p.clone().project(cam); return [((q.x + 1) / 2) * 1280, ((1 - q.y) / 2) * 960]; };
    const at = (i) => { const p = new T.Vector3(); body.getVertexPosition(i, p); p.applyMatrix4(body.matrixWorld); return { i, p, d: p.distanceTo(eye), px: px(p) }; };
    // The listed points of rough sal_body: where the page draws them (the mended travel) and where the committed travel would put them at the same pose and weight.
    const listed = () => {
      if (!LIST) return null;
      try {
        const w = body.morphTargetInfluences[ce.i]; const rows = []; let worst = 0;
        for (const r of LIST) {
          const i = r[0]; const a = at(i);
          const own = new T.Vector3(pos.getX(i) + r[4] * w, pos.getY(i) + r[5] * w, pos.getZ(i) + r[6] * w); body.applyBoneTransform(i, own); own.applyMatrix4(body.matrixWorld); const po = px(own);
          worst = Math.max(worst, Math.hypot(po[0] - a.px[0], po[1] - a.px[1]));
          const st = new T.Vector3(pos.getX(i) + r[1] * w, pos.getY(i) + r[2] * w, pos.getZ(i) + r[3] * w); body.applyBoneTransform(i, st); st.applyMatrix4(body.matrixWorld); const ps = px(st);
          rows.push([i, +a.px[0].toFixed(2), +a.px[1].toFixed(2), +a.d.toFixed(4), +ps[0].toFixed(2), +ps[1].toFixed(2), +st.distanceTo(eye).toFixed(4)]);
        }
        return { w, worst, rows };
      } catch (e) { return { error: String(e).slice(0, 200) }; }
    };
    let wMax = 0, ticks = 0;
    window.__k = (target) => {
      const t = performance.now();
      while (v.state().tick < target) { v.step(1); ticks++; window.__pose(v.state()); const w = wOf(); if (w > wMax) wMax = w; }
      const world = v.state(); const wPose = wOf(), pPose = pitch(); const tp = performance.now();
      const url = v.still("eyes"); const wStill = wOf(); s.scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); cam.getWorldPosition(eye);
      const a = at(PTS[0]), b = at(PTS[1]);
      return { tick: world.tick, act: world.men.Sal.action, since: world.men.Sal.actionSince, ticks, wMax, wPose, wStill, pPose, pStill: pitch(), pts: [a, b].map((q) => ({ i: q.i, w: q.p.toArray(), px: q.px })), listed: listed(), url, msStep: tp - t, msStill: performance.now() - tp, cam: { at: eye.toArray(), fov: cam.fov } };
    };
    // Flat colours by part: every mesh whose material is an opaque standard material gets a copy of it that gives light of one colour and takes none.
    window.__flat = () => {
      const pal = { head: [255, 0, 0], eye: [255, 128, 0], cigar: [255, 255, 255], sal_shirt: [0, 255, 0], sal_tie: [0, 0, 255], sal_waistcoat: [255, 255, 0], sal_jacket: [255, 0, 255], sal_body: [0, 255, 255], sal_other: [128, 0, 255], other: [64, 64, 64] };
      const under = (o, re) => { for (let p = o; p; p = p.parent) if (re.test(p.name || "")) return true; return false; };
      const cls = {}, kept = [], saved = []; let err = "";
      try {
        s.scene.traverse((o) => {
          if (!o.isMesh || !o.material) return;
          let c = "other";
          if (under(o, /^sal_head_mount$/)) c = under(o, /cigar/i) ? "cigar" : /eye/i.test(o.name) ? "eye" : "head";
          else if (under(o, /cigar/i) && under(o, /sal/i)) c = "cigar";
          else if (pal[o.name] && /^sal_/.test(o.name)) c = o.name;
          else if (/^sal_/.test(o.name)) c = "sal_other";
          const arr = Array.isArray(o.material) ? o.material : [o.material];
          const ok = arr.every((m) => m.isMeshStandardMaterial && !m.transparent && !(m.alphaTest > 0));
          if (!ok) { kept.push(`${o.name}(${c}:${arr.map((m) => m.type + (m.transparent ? ",transparent" : "") + (m.alphaTest > 0 ? ",alphaTest" : "")).join("+")})`); return; }
          const col = pal[c];
          const mk = (m) => { const k = m.clone(); k.color.setRGB(0, 0, 0); k.map = null; k.emissive.setRGB(col[0] / 255, col[1] / 255, col[2] / 255, T.SRGBColorSpace); k.emissiveMap = null; k.emissiveIntensity = 1; k.metalness = 0; k.roughness = 1; k.metalnessMap = null; k.roughnessMap = null; k.normalMap = null; k.aoMap = null; k.bumpMap = null; k.envMapIntensity = 0; k.vertexColors = false; k.toneMapped = false; k.fog = false; if (k.isMeshPhysicalMaterial) { k.sheen = 0; k.clearcoat = 0; k.iridescence = 0; k.transmission = 0; k.specularIntensity = 0; } k.userData = { flat: c }; k.needsUpdate = true; return k; };
          saved.push([o, o.material]); o.material = Array.isArray(o.material) ? arr.map(mk) : mk(arr[0]);
          (cls[c] ??= []).push(o.name);
        });
      } catch (e) { err = "the swap threw: " + String(e).slice(0, 200); }
      let url = null, held = 0, changed = 0;
      if (!err) {
        try { url = v.still("eyes"); } catch (e) { err = "the flat still threw: " + String(e).slice(0, 200); }
        for (const [o] of saved) { const arr = Array.isArray(o.material) ? o.material : [o.material]; if (arr.every((m) => m.userData && m.userData.flat)) held++; for (const m of arr) if (m.userData && m.userData.flat && (m.color.r + m.color.g + m.color.b > 0 || m.emissiveIntensity !== 1 || m.map)) changed++; }
      }
      for (const [o, m] of saved) o.material = m;
      const count = {}; for (const k of Object.keys(cls)) count[k] = cls[k].length;
      const sal = {}; for (const k of Object.keys(cls)) if (k !== "other") sal[k] = cls[k];
      return { url, err, pal, count, sal, kept: kept.slice(0, 40), keptN: kept.length, swapped: saved.length, held, changed, w: wOf(), pitch: pitch(), tick: v.state().tick };
    };
    return { auto, wPose0, n: pos.count, name: body.name, names: cy.map((e) => e.m.name), tick0: v.state().tick, tri: body.geometry.index ? Array.from(body.geometry.index.array) : null, range: [body.geometry.drawRange.start, body.geometry.drawRange.count], groups: body.geometry.groups.length };
  }, { PTS, LIST: tier === "rough" ? LIST.pts : null });
  if (set.error) { console.log(`K7223 PAGE ${tier} STOPPED: ` + set.error); return { error: set.error }; }
  console.log(`K7223 PAGE ${tier} night ${SEED}: autoplay ${set.auto}; tick ${set.tick0}; the weight at tick 0 after the pose alone ${f(set.wPose0)}; meshes with the yield: ${set.names.join(",")}; the points are read on ${set.name} (${set.n} points)`);
  const kept = [];
  for (const target of TICKS) {
    const k = await page.evaluate((t) => window.__k(t), target);
    const name = `S.t${k.tick}.${tier}.${tier === "rough" ? "mended" : "lit"}.png`; save(name, k.url); k.url = undefined; k.name = name; kept.push(k);
    console.log(`K7223 PAGE KEPT ${name}: tick ${k.tick}, Sal "${k.act}" since ${k.since}; ${k.ticks} ticks stepped in all, each posed with no picture; stepping ${(k.msStep / 1000).toFixed(1)} s, the still ${(k.msStill / 1000).toFixed(1)} s; the page's own weight after the pose alone ${f(k.wPose)}, after the still ${f(k.wStill)}; the greatest weight met ${f(k.wMax)}; pitch ${k.pPose.toFixed(1)} and ${k.pStill.toFixed(1)} deg; eye ${k.cam.at.map((x) => (x * 1000).toFixed(0)).join(",")} fov ${k.cam.fov}`);
    for (const p of k.pts) console.log(`K7223 PAGE KEPT ${name} point ${p.i}: world ${p.w.map((x) => (x * 1000).toFixed(1)).join(", ")} mm; px ${p.px.map((x) => x.toFixed(1)).join(", ")}`);
    if (k.listed) console.log(k.listed.error ? `K7223 PAGE ${name} the listed points: NOT READ: ${k.listed.error}` : `K7223 PAGE ${name} the listed points: ${k.listed.rows.length} read at weight ${f(k.listed.w)}; my own sum of rest, travel and bones against the page's place of the same point: ${k.listed.worst.toFixed(4)} px apart at the most`);
    fs.writeFileSync(path.join(out, `page.${tier}.json`), JSON.stringify({ set, kept }));
  }
  let flatR = null;
  if (flat) {
    flatR = await page.evaluate(() => window.__flat());
    if (flatR.url) { save(`S.t${flatR.tick}.${tier}.flat.png`, flatR.url); flatR.url = undefined; flatR.name = `S.t${flatR.tick}.${tier}.flat.png`; }
    console.log(`K7223 PAGE FLAT ${tier} tick ${flatR.tick}: ${flatR.err ? "NOT DRAWN: " + flatR.err : "KEPT " + flatR.name}; meshes given a flat copy ${flatR.swapped}, still carrying it after the still ${flatR.held}, a copy the draw changed ${flatR.changed}; left with their own material ${flatR.keptN}: ${flatR.kept.join(" ")}; weight ${f(flatR.w)}, pitch ${flatR.pitch.toFixed(1)} deg`);
    console.log(`K7223 PAGE FLAT ${tier} colours: ${JSON.stringify(flatR.pal)}; meshes by part: ${JSON.stringify(flatR.count)}; Sal's: ${JSON.stringify(flatR.sal)}`);
    fs.writeFileSync(path.join(out, `page.${tier}.json`), JSON.stringify({ set, kept, flat: flatR }));
  }
  console.log(`K7223 PAGE ${tier} done ${((Date.now() - t0) / 1000).toFixed(1)} s; ${((Date.now() - T0) / 1000).toFixed(1)} s since the first page`);
  return { set, kept, flat: flatR };
}
let code = 0;
all.rough = await tierPage("rough", [1010, 1090], [6204, 7255], true);
if (all.rough.error) code = 2;
else { all.film = await tierPage("film", [1090], [5522, 7719], true); if (all.film.error) code = 3; }
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(code);
