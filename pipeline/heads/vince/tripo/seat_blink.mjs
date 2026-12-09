#!/usr/bin/env node
// seat_blink.mjs: the three men's eyes from the seat on the checkout's own page with a blink LAID BY THE PAGE'S OWN applyFace
// (pipeline/heads/vince/tripo; a measuring tool for the lead's ruling B1583 (3); it changes no file of the checkout it draws in).
//
// It is Donnie's head's builder's reader, pipeline/heads/donnie/tripo/seat_men.mjs as it stands on agent/head-donnie at 5a67929f, with
// one kind of cell added: --blinks 0,0.5,1. Why a copy: his --blink-too cell writes eyeBlinkLeft and eyeBlinkRight 1 onto the head's
// meshes AFTER the page has laid the face, so it shows what a head's shapes give with the look still on the skin and cannot show a rule
// that lives where the page lays the face (applyFace, src/faces/head.ts). A --blinks cell takes the face the page itself laid on the man
// at that frame, sets eyeBlinkLeft and eyeBlinkRight to the cell's value in a copy of it, and lays that copy with the page's own
// applyFace (reached through one line added to the served src/faces/head.ts in the browser only: the file on disk is not touched).
// Then the stills are drawn as his are (with and without the eyeballs), so his floor_rows.py and eye_seen.py read them unchanged.
// His cells (--floors, --blink-too) are kept as he wrote them. The record names the look and blink weights that stood on the skin
// when the still was drawn (eyeShapesOnTheSkinAsDrawn).
//
//   node seat_blink.mjs --root CHECKOUT --tier film|rough --men donnie:0,sal:0,vince:0 --blinks 0,0.5,1 [--floors page] [--blink-too]
//        --out DIR [--fov 17[,8.5]] [--format 1280,720] [--port N]
//   --look NAME:eyeLookUpLeft=0.4666,eyeLookUpRight=0.4666,...: the --blinks cells wear this look in place of the page's own of that frame
//   (its eight look shapes cleared, these set, each eyeball turned to it by the head's own eyeTurnDegrees); the stills are named
//   MAN.TIER.lookNAMEBlinkLaidB.png. While such a cell is drawn the page's own applyFace is held, so the eyeballs stay turned.
//   --lean: the two stills that only set the page to the frame (and are thrown away) are drawn at 64 x 36 px; the two stills that are
//   kept are drawn at the format as before. For the film tier, whose stills take minutes each on a machine that draws without a card.
//   --fov: degrees upright; 17 is his reader's own (the "3x" of his bench). More than one, parted by commas: the stills of the first
//   go into DIR, those of each further one into DIR_fovN (8.5 is the "6x").
//
// The page is the checkout's own (vite, ?mode=capture&tier=T&preset=hand.before-draw, the take of the config's seed), with its own head
// files. For each man the camera stands at the seat (0, 1.25, 0.898) and aims at the middle between his two eyeballs at that frame.
// No words in the pictures. A .record.json beside each names the commit, the files that differ from it (by name), each head file's
// sha256, the camera, the shapes and the lights.
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "."));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/seat_men"));
const fovs = flag("fov", "17").split(",").map(Number);
const format = flag("format", "1280,720").split(",").map(Number);
const place = flag("place", "0,1.25,0.898").split(",").map(Number);
const men = flag("men", "donnie:33").split(",").map((s) => { const [m, f] = s.split(":"); return { man: m, frame: Number(f) }; });
const floors = flag("floors", "").split(",").filter(Boolean);
const blinks = flag("blinks", "").split(",").filter(Boolean).map(Number);
const lookArg = flag("look", null);
const look = lookArg ? { name: lookArg.split(":")[0], shapes: Object.fromEntries(lookArg.split(":")[1].split(",").map((kv) => { const [k, v] = kv.split("="); if (!k.startsWith("eyeLook")) throw new Error("--look takes eyeLook shapes only"); return [k, Number(v)]; })) } : null;
const blinkToo = process.argv.includes("--blink-too");
const lean = process.argv.includes("--lean");
const scan = flag("scan", null) ? flag("scan", null).split(",").map(Number) : null;
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD"); const parents = git("log -1 --format=%P").split(" ");
const changed = git("status --porcelain").split("\n").filter(Boolean); const changes = changed.length;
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
  await page.route("**/src/faces/head.ts*", async (route) => {
    const resp = await route.fetch(); const text = await resp.text(); const at = "export const applyFace = (head, face) => {"; const held = " if (window.__HOLD_FACES && !window.__RELAYING) return;";
    if (!text.includes(at)) throw new Error("src/faces/head.ts has no place for the hook");
    return route.fulfill({ response: resp, body: text.replace(at, at + held + " if (!window.__RELAYING) (window.__FACE_LAID ??= {})[head.man.toLowerCase()] = { head, face };") + "\nwindow.__APPLY_FACE = applyFace;\n" });
  });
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
    for (const fov of fovs) { const outF = fov === fovs[0] ? out : `${out}_fov${String(fov).replace(".", "_")}`; fs.mkdirSync(outF, { recursive: true });
    for (const { man, frame } of men) {
      const headFile = path.join(root, `public/assets/men/${man}-head.${tier}.glb`);
      const cells = floors.map((f) => ({ name: f === "page" ? "floorAsThePageGives" : "floorCappedAt" + f.replace(".", "_"), cap: f === "page" ? null : Number(f) }));
      if (blinkToo) cells.push({ name: "fullBlink", cap: null, full: true });
      for (const b of blinks) cells.push({ name: (look ? "look" + look.name + "BlinkLaid" : "blinkLaid") + String(b).replace(".", "_"), cap: null, laid: b, look: look ? look.shapes : null });
      for (const cell of cells) {
        const r = await page.evaluate(({ man, frame, place, fov, cell, format, lean }) => {
          const T = window.__THREE_REF; const root = window.__WORLD_ROOT; const mount = root.getObjectByName(man + "_head_mount"); if (!mount) throw new Error("no " + man + "_head_mount");
          if (lean) window.vrPoker.setFormat(64, 36);
          window.vrPoker.setCamera(null); window.vrPoker.still("room.v1", frame); root.updateMatrixWorld(true);
          const balls = ["eyeball_L", "eyeball_R"].map((n) => mount.getObjectByName(n)); if (balls.some((b) => !b)) throw new Error(man + " has no eyeball_L / eyeball_R");
          const pos = balls.map((b) => b.getWorldPosition(new T.Vector3())); const aim = pos[0].clone().add(pos[1]).multiplyScalar(0.5).toArray();
          window.vrPoker.setCamera(place, aim, fov); window.vrPoker.still("eyes", frame); root.updateMatrixWorld(true);
          if (lean) window.vrPoker.setFormat(format[0], format[1]);
          // where each ball's middle falls in the picture and how far it is from the seat
          const cam = new T.PerspectiveCamera(fov, format[0] / format[1], 0.05, 50); cam.position.fromArray(place); cam.lookAt(new T.Vector3().fromArray(aim)); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
          const ballsSeen = {}; balls.forEach((b) => { const p = b.getWorldPosition(new T.Vector3()); const d = p.distanceTo(cam.position); const s = p.clone().project(cam); ballsSeen[b.name] = { px: [+(((s.x + 1) / 2) * format[0]).toFixed(1), +(((1 - s.y) / 2) * format[1]).toFixed(1)], fromTheSeatM: +d.toFixed(4) }; });
          const meshes = []; mount.traverse((o) => { if (o.isMesh && o.visible && o.morphTargetDictionary) meshes.push(o); });
          const pageEyeShapes = {}; for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) if (k.startsWith("eye") && m.morphTargetInfluences[i]) pageEyeShapes[k] = +m.morphTargetInfluences[i].toFixed(4);
          const kept = meshes.map((m) => m.morphTargetInfluences.slice()); const drawn = {};
          if (cell.laid !== undefined) {
            const was = window.__FACE_LAID && window.__FACE_LAID[man]; if (!was || !window.__APPLY_FACE) throw new Error("the page laid no face on " + man + " through applyFace");
            let under = false; for (let p = was.head.root; p; p = p.parent) if (p === mount) under = true; if (!under) throw new Error(man + ": the head the page laid a face on is not the one in the scene");
            const shapes = { ...was.face.shapes, eyeBlinkLeft: cell.laid, eyeBlinkRight: cell.laid }; let eyes = was.face.eyes;
            if (cell.look) {
              // a look given by its shapes: the page's own eight look shapes cleared, the given ones set, and each eyeball turned as far as
              // the head's own numbers say those shapes turn it (src/faces/live.ts, eyeShapes, read backwards: yaw to his left and pitch down are positive)
              for (const k of Object.keys(shapes)) if (k.startsWith("eyeLook")) shapes[k] = 0; Object.assign(shapes, cell.look);
              const lim = was.head.numbers.eyeTurnDegrees; const RAD = Math.PI / 180; const v = (n, side) => shapes["eyeLook" + n + side] ?? 0;
              const eye = (side, left) => ({ yaw: (left ? 1 : -1) * (v("Out", side) * lim.out - v("In", side) * lim.in) * RAD, pitch: (v("Down", side) * lim.down - v("Up", side) * lim.up) * RAD });
              eyes = { left: eye("Left", true), right: eye("Right", false) };
            }
            window.__RELAYING = true; window.__APPLY_FACE(was.head, { ...was.face, shapes, eyes }); window.__RELAYING = false; window.__HOLD_FACES = true;
          }
          for (const m of meshes) for (const k of ["eyeBlinkLeft", "eyeBlinkRight"]) { const i = m.morphTargetDictionary[k]; if (i === undefined) continue; if (cell.full) m.morphTargetInfluences[i] = 1; else if (cell.cap !== null) m.morphTargetInfluences[i] = Math.min(m.morphTargetInfluences[i], cell.cap); drawn[k] = +m.morphTargetInfluences[i].toFixed(4); }
          const real = meshes.map((m) => m.morphTargetInfluences);
          const onSkin = {}; for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) if (k.startsWith("eyeLook") || k.startsWith("eyeBlink")) { const v = +m.morphTargetInfluences[i].toFixed(4); if (k in onSkin && onSkin[k] !== v) throw new Error(man + ": " + k + " differs between meshes"); onSkin[k] = v; }
          const ballTurns = balls.map((b) => b.quaternion.toArray().map((v) => +v.toFixed(5)));
          if (cell.cap !== null || cell.full || cell.laid !== undefined) meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
          const url = window.vrPoker.still("eyes", frame);
          for (const b of balls) b.visible = false; const urlNoBalls = window.vrPoker.still("eyes", frame); for (const b of balls) b.visible = true;
          const e = new T.Euler().setFromQuaternion(mount.getWorldQuaternion(new T.Quaternion()), "YXZ");
          window.__HOLD_FACES = false;
          meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; });
          return { url, urlNoBalls, aim, ballsSeen, pageEyeShapes, drawn, onSkin, ballTurns, mountPitchDownDeg: +((e.x * 180) / Math.PI).toFixed(2) };
        }, { man, frame, place, fov, cell, format, lean });
        const f = `${outF}/${man}.${tier}.${cell.name}.png`; fs.writeFileSync(f, pngOf(r.url)); fs.writeFileSync(f.replace(/\.png$/, ".noballs.png"), pngOf(r.urlNoBalls));
        fs.writeFileSync(f + ".record.json", JSON.stringify({ tool: "pipeline/heads/vince/tripo/seat_blink.mjs", checkout: { commit, parents, filesThatDifferFromTheCommit: changes, theyAre: changed }, commitLabel: `${commit}${changes ? `+${changes}changes` : ""}`,
          page: `?mode=capture&tier=${tier}&preset=hand.before-draw, take of seed ${seed}, frame ${frame}, view eyes`, take, tier, px: format, man, frame,
          head: { file: path.relative(root, headFile), sha256: sha(headFile), bytes: fs.statSync(headFile).size, howItStands: "the page's own file, loaded by the page" },
          camera: { placeM: place, aimM: r.aim.map((v) => +v.toFixed(4)), aimIs: "the middle between his two eyeballs at that frame", fovDeg: fov },
          cell: { name: cell.name, lidFloorCap: cell.cap, fullBlink: !!cell.full, blinkLaidByThePagesApplyFace: cell.laid ?? null, lookGivenInPlaceOfThePages: cell.look ?? null, is: cell.laid !== undefined ? `the page's own face of that frame${cell.look ? ", its look replaced by the one given (the eyeballs turned to it)," : ""} with eyeBlinkLeft and eyeBlinkRight ${cell.laid}, laid by the page's own applyFace` : cell.full ? "eyeBlinkLeft and eyeBlinkRight at 1, written onto the meshes after the page laid its face" : cell.cap === null ? "the page's own face, nothing changed" : `the page's own face with eyeBlinkLeft and eyeBlinkRight at the lesser of the page's value and ${cell.cap}` },
          eyeShapesThePageSet: r.pageEyeShapes, eyeBlinkDrawn: r.drawn, eyeShapesOnTheSkinAsDrawn: r.onSkin, eyeballsTurnAsDrawn: r.ballTurns, ballsSeen: r.ballsSeen, headMountPitchDownDeg: r.mountPitchDownDeg, lights, pageErrors: errors }, null, 1));
        console.log(JSON.stringify({ wrote: f, page: { blink: r.pageEyeShapes.eyeBlinkLeft, down: r.pageEyeShapes.eyeLookDownLeft }, drawn: r.drawn, balls: r.ballsSeen, errors: errors.length }));
      }
    }
    }
  }
  await ctx.close();
} finally { await browser.close(); stop(); }
