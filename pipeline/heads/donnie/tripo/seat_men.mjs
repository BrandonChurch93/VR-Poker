#!/usr/bin/env node
// seat_men.mjs: the three men's eyes from the seat on the checkout's own page, each at a frame of the take, with the lid floor of
// src/faces/face.ts (PITCH_LID_MAX) as the page gives it and capped lower (pipeline/heads/donnie/tripo; a measuring tool for B1575, it
// changes no file of the checkout it draws in).
//
//   node seat_men.mjs --root CHECKOUT --tier film|rough --men donnie:33,sal:F,vince:F --floors page,0.175,0 --out DIR [--fov 17]
//        [--format 1280,720] [--port N] [--blink-too] [--blink-too-men donnie,sal] [--head donnie=/tmp/x.glb[,sal=...]]
// --blink-too-men donnie,sal: the full-blink still for those men alone.
// --head MAN=FILE: the page's own request for /assets/men/MAN-head.TIER.glb is answered with FILE's bytes (a trial head that is not the
// checkout's own; no file of the checkout changes); the record names the file, its sha256 and that it is not the checkout's own.
//   node seat_men.mjs --root CHECKOUT --tier rough --scan FROM,TO,STEP --out DIR      (no picture kept: a table of each man's lids by frame)
//
// The page is the checkout's own (vite, ?mode=capture&tier=T&preset=hand.before-draw, the take of the config's seed), with its own head
// files. For each man the camera stands at the seat (0, 1.25, 0.898) and aims at the middle between his two eyeballs at that frame, at
// --fov degrees upright (17 is the "3x" of this bench: 9.6 degrees upright in the 1280 by 720 picture).
// Each floor of --floors is one still: "page" is the page's own face with nothing changed. A number N is the page's own face with
// eyeBlinkLeft and eyeBlinkRight set to the lesser of what the page set and N (what face.ts gives with PITCH_LID_MAX = N when no blink
// passes at that frame and blinkShutAt is 1; the record carries the page's values, so a frame with a passing blink shows as a value
// over 0.35). Every other shape and the balls' turn stay as the page set them. --blink-too: one more still with both at 1 (a full blink).
// Beside each still NAME.noballs.png, the same with the two eyeballs not drawn, for eye_seen.py. No words in the pictures. A .record.json
// beside each names the commit, the files that differ from it, each head file's sha256, the camera, the shapes and the lights.
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "."));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/seat_men"));
const fov = Number(flag("fov", "17"));
const format = flag("format", "1280,720").split(",").map(Number);
const place = flag("place", "0,1.25,0.898").split(",").map(Number);
const men = flag("men", "donnie:33").split(",").map((s) => { const [m, f] = s.split(":"); return { man: m, frame: Number(f) }; });
const floors = flag("floors", "page").split(",");
const blinkToo = process.argv.includes("--blink-too");
const blinkTooMen = (flag("blink-too-men", "") || "").split(",").filter(Boolean);
const scan = flag("scan", null) ? flag("scan", null).split(",").map(Number) : null;
const headOf = Object.fromEntries((flag("head", "") || "").split(",").filter(Boolean).map((x) => { const i = x.indexOf("="); return [x.slice(0, i), path.resolve(x.slice(i + 1))]; }));
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD"); const parents = git("log -1 --format=%P").split(" ");
const changes = git("status --porcelain").split("\n").filter(Boolean).length;
const seed = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).seed;
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const VITE = Number(flag("port", String(4421 + (tier === "film" ? 0 : 2))));
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const pngOf = (url) => Buffer.from(url.split(",")[1], "base64");
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } });
  const page = await ctx.newPage(); const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    return route.fulfill({ response: resp, body });
  });
  const served = {};
  for (const [man, file] of Object.entries(headOf)) await page.route(`**/assets/men/${man}-head.${tier}.glb*`, (route) => { served[man] = (served[man] || 0) + 1; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) }); });
  await page.goto(`http://127.0.0.1:${VITE}/?mode=capture&tier=${tier}&preset=hand.before-draw`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  const take = await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); window.vrPoker.still("room.v1", 0); return window.vrPoker.info().take; }, { seed });
  await page.evaluate(({ format }) => window.vrPoker.setFormat(format[0], format[1]), { format });
  if (scan) {
    const rows = [];
    for (let f = scan[0]; f <= Math.min(scan[1], take.frames - 1); f += scan[2]) {
      rows.push(await page.evaluate(({ f }) => {
        window.vrPoker.still("room.v1", f); const o = { frame: f }; const T = window.__THREE_REF;
        for (const man of ["donnie", "sal", "vince"]) {
          const mount = window.__WORLD_ROOT.getObjectByName(man + "_head_mount"); if (!mount) { o[man] = null; continue; }
          const r = {}; mount.traverse((m) => { if (m.isMesh && m.morphTargetDictionary) for (const k of ["eyeLookDownLeft", "eyeBlinkLeft", "eyeLookInLeft", "eyeLookOutLeft", "eyeLookUpLeft"]) { const i = m.morphTargetDictionary[k]; if (i !== undefined && r[k] === undefined) r[k] = +m.morphTargetInfluences[i].toFixed(3); } });
          const e = new T.Euler().setFromQuaternion(mount.getWorldQuaternion(new T.Quaternion()), "YXZ"); r.headPitchDownDeg = +((e.x * 180) / Math.PI).toFixed(1);
          o[man] = r;
        }
        return o;
      }, { f }));
    }
    fs.writeFileSync(`${out}/scan.${tier}.json`, JSON.stringify({ commit, changes, take, rows }, null, 1));
    for (const r of rows) console.log(r.frame, ...["donnie", "sal", "vince"].map((m) => r[m] ? `${m} down ${r[m].eyeLookDownLeft} blink ${r[m].eyeBlinkLeft} pitch ${r[m].headPitchDownDeg}` : `${m} none`));
  } else {
    const lights = await page.evaluate(() => { const rows = []; const root = window.__WORLD_ROOT; const T = window.__THREE_REF; root.updateMatrixWorld(true); root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); rows.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } }); return rows; });
    for (const { man, frame } of men) {
      const headFile = headOf[man] || path.join(root, `public/assets/men/${man}-head.${tier}.glb`);
      if (headOf[man] && !served[man]) throw new Error(`the page never asked for ${man}-head.${tier}.glb`);
      const cells = floors.map((f) => ({ name: f === "page" ? "floorAsThePageGives" : "floorCappedAt" + f.replace(".", "_"), cap: f === "page" ? null : Number(f) }));
      if (blinkToo || blinkTooMen.includes(man)) cells.push({ name: "fullBlink", cap: null, full: true });
      for (const cell of cells) {
        const r = await page.evaluate(({ man, frame, place, fov, cell, format }) => {
          const T = window.__THREE_REF; const root = window.__WORLD_ROOT; const mount = root.getObjectByName(man + "_head_mount"); if (!mount) throw new Error("no " + man + "_head_mount");
          window.vrPoker.setCamera(null); window.vrPoker.still("room.v1", frame); root.updateMatrixWorld(true);
          const balls = ["eyeball_L", "eyeball_R"].map((n) => mount.getObjectByName(n)); if (balls.some((b) => !b)) throw new Error(man + " has no eyeball_L / eyeball_R");
          const pos = balls.map((b) => b.getWorldPosition(new T.Vector3())); const aim = pos[0].clone().add(pos[1]).multiplyScalar(0.5).toArray();
          window.vrPoker.setCamera(place, aim, fov); window.vrPoker.still("eyes", frame); root.updateMatrixWorld(true);
          // where each ball's middle falls in the picture and how far it is from the seat
          const cam = new T.PerspectiveCamera(fov, format[0] / format[1], 0.05, 50); cam.position.fromArray(place); cam.lookAt(new T.Vector3().fromArray(aim)); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
          const ballsSeen = {}; balls.forEach((b) => { const p = b.getWorldPosition(new T.Vector3()); const d = p.distanceTo(cam.position); const s = p.clone().project(cam); ballsSeen[b.name] = { px: [+(((s.x + 1) / 2) * format[0]).toFixed(1), +(((1 - s.y) / 2) * format[1]).toFixed(1)], fromTheSeatM: +d.toFixed(4) }; });
          const meshes = []; mount.traverse((o) => { if (o.isMesh && o.visible && o.morphTargetDictionary) meshes.push(o); });
          const pageEyeShapes = {}; for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) if (k.startsWith("eye") && m.morphTargetInfluences[i]) pageEyeShapes[k] = +m.morphTargetInfluences[i].toFixed(4);
          const kept = meshes.map((m) => m.morphTargetInfluences.slice()); const drawn = {};
          for (const m of meshes) for (const k of ["eyeBlinkLeft", "eyeBlinkRight"]) { const i = m.morphTargetDictionary[k]; if (i === undefined) continue; if (cell.full) m.morphTargetInfluences[i] = 1; else if (cell.cap !== null) m.morphTargetInfluences[i] = Math.min(m.morphTargetInfluences[i], cell.cap); drawn[k] = +m.morphTargetInfluences[i].toFixed(4); }
          const real = meshes.map((m) => m.morphTargetInfluences);
          if (cell.cap !== null || cell.full) meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
          const url = window.vrPoker.still("eyes", frame);
          for (const b of balls) b.visible = false; const urlNoBalls = window.vrPoker.still("eyes", frame); for (const b of balls) b.visible = true;
          const e = new T.Euler().setFromQuaternion(mount.getWorldQuaternion(new T.Quaternion()), "YXZ");
          meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; });
          return { url, urlNoBalls, aim, ballsSeen, pageEyeShapes, drawn, mountPitchDownDeg: +((e.x * 180) / Math.PI).toFixed(2) };
        }, { man, frame, place, fov, cell, format });
        const f = `${out}/${man}.${tier}.${cell.name}.png`; fs.writeFileSync(f, pngOf(r.url)); fs.writeFileSync(f.replace(/\.png$/, ".noballs.png"), pngOf(r.urlNoBalls));
        fs.writeFileSync(f + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/seat_men.mjs", checkout: { commit, parents, filesThatDifferFromTheCommit: changes }, commitLabel: `${commit}${changes ? `+${changes}changes` : ""}`,
          page: `?mode=capture&tier=${tier}&preset=hand.before-draw, take of seed ${seed}, frame ${frame}, view eyes`, take, tier, px: format, man, frame,
          head: { file: headOf[man] ? headFile : path.relative(root, headFile), sha256: sha(headFile), bytes: fs.statSync(headFile).size, howItStands: headOf[man] ? "NOT the checkout's own: this file's bytes answered to the page's own request for its head, loaded by the page's own loader" : "the page's own file, loaded by the page" },
          camera: { placeM: place, aimM: r.aim.map((v) => +v.toFixed(4)), aimIs: "the middle between his two eyeballs at that frame", fovDeg: fov },
          cell: { name: cell.name, lidFloorCap: cell.cap, fullBlink: !!cell.full, is: cell.full ? "eyeBlinkLeft and eyeBlinkRight at 1" : cell.cap === null ? "the page's own face, nothing changed" : `the page's own face with eyeBlinkLeft and eyeBlinkRight at the lesser of the page's value and ${cell.cap}` },
          eyeShapesThePageSet: r.pageEyeShapes, eyeBlinkDrawn: r.drawn, ballsSeen: r.ballsSeen, headMountPitchDownDeg: r.mountPitchDownDeg, lights, pageErrors: errors }, null, 1));
        console.log(JSON.stringify({ wrote: f, page: { blink: r.pageEyeShapes.eyeBlinkLeft, down: r.pageEyeShapes.eyeLookDownLeft }, drawn: r.drawn, balls: r.ballsSeen, errors: errors.length }));
      }
    }
  }
  await ctx.close();
} finally { await browser.close(); stop(); }
