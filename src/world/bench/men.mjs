#!/usr/bin/env node
// The men's light read on a built head (the manager's call M46; the lead's ruling B157). The head's file is stood
// three times, once at each man's place, each turned to face the table's middle, with the stand-ins' heads hidden.
// One page a lamp level; on it every trial of the list is set, drawn and put back, so a list of tries costs one load.
//   node src/world/bench/men.mjs --head out/work/sal-head.film.glb --trials TRIALS.json --out out/work/world/m46
//   --trials FILE   a JSON list: [{ "name": "base" }, { "name": "w3", "wide": { "strength": 3, "decay": 0 }, "bounce": 0.5 }]
//                   wide.strength: the wide light's strength at the lamp's full level; wide.decay 0 (it does not
//                   fall with distance) or 2 (a plain bulb: strength is then candela); wide.angleDegrees (89),
//                   wide.softness (0.1); wide.up (0): metres above the bulb, a question to the lead only, since
//                   M46 puts the wide light at the bulb; wide.shadow true: the try's wide light has a shadow
//                   picture of its own (the lamp's size), covering wide.shadowFocus (0.9) of its cone; it falls
//                   on what moves only (the room's baked light reads the lamp's shadow alone). Not set: no shadow.
//                   wide.shadowBias, wide.shadowNormalBias, wide.shadowNearM: the lamp's own unless given.
//                   bounce and fill multiply the page's own lights. Default: [{ "name": "base" }].
//                   With `"built": true` nothing is tried: the page's own lights are drawn as they are.
//                   `"ownWide": false`: the game's own wide light is not drawn in this try, so that the try's
//                   wide light stands in its place (the game has had one since B167). Not set: nothing changes.
//   --lamp 1,0      the lamp's levels to draw (default 1,0)
//   --views close,v1   close: one still a head on the line from the seat, square, --px a side (default 1280);
//                      v1: the seat's still room.v1 at --format (default 2720x1530). One kind a run is quickest.
//   --heads 0       no head is stood (the stand-ins' heads stay hidden): the still to take a head's outline from
//   --standins 1    the stand-ins' heads stay and no head is stood: today's page
//   --boxes-only 1  the boxes of the stills already in --out are set again from FACE and WALL below; nothing is drawn
//   --clear-face 1  a stand-in's body thing that stands between the seat's eye and a head's place is not drawn (its
//                   box's middle 0.05 m or more nearer the eye than the head's middle, and its middle or a
//                   corner within 0.12 m of the line from the eye to the head's middle: at frame 33 Sal's stand-in holds a hand ball in front of his mouth). The
//                   `.boxes.json` names what was left out. Not drawn means not drawn into any shadow picture either.
//   --passes 1      beside each still its `.boxes.json` also says what the renderer drew for it, by pass (the view,
//                   each light's shadow picture): draws and triangles a sample, read from the two calls three.js
//                   itself makes before each draw (as bench/drawlist.mjs reads them), and the page's own counters
//   --men sal       the close stills of these men only (default all three); every head is stood all the same
//   --casters 1     `casters.json` in --out names every thing that casts a shadow as the page stands (a head's
//                   meshes by man and name, a stand-in's things by tag, kind and number, the room's by name), and a
//                   try may switch some off: `"noCast": ["^head.sal/brow"]` (patterns on those names: the thing is
//                   still drawn in the view, it is in no shadow picture), `"noShadow": ["world.light.lamp-wide"]`
//                   (that light's shadow picture is drawn but weighs nothing in the try: shadow.intensity 0), `"noCastBoxes": { "thing": "^head.sal/head$", "boxes":
//                   [[[x0, y0, z0], [x1, y1, z1]]], "invert": false }` (the triangles of that one thing whose middle
//                   lies in a box, metres in the thing's own file, cast nothing; with invert, all the others).
//                   All are put back after the try.
// Beside each close still a `.boxes.json` says where the face's boxes fall in it: points of the head's own shape
// (FACE below, metres in the head's file) put through the still's camera, so every try reads the same boxes.
// Nothing of this is in the game: the bench is drawn only when a still's address asks for it.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "../../../tools/lib/page.mjs";
import { root, config } from "../../../tools/lib/paths.mjs";
import { ownWideShown } from "./trial.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "33"));
const outDir = resolve(a.flag("out", "out/work/world/m46"));
const px = Number(a.flag("px", "1280"));
const format = formatOf(a.flag("format", "2720x1530"), cfg);
const eye = a.flag("eye", "0,1.2,0.9").split(",").map(Number);
const trials = a.flag("trials") ? JSON.parse(readFileSync(resolve(a.flag("trials")), "utf8")) : [{ name: "base" }];
const lamps = a.flag("lamp", "1,0").split(",").map(Number);
const views = a.flag("views", "close").split(",");
const withHeads = a.flag("heads", "1") !== "0" && a.flag("standins", "0") !== "1";
const keepStandIns = a.flag("standins", "0") === "1";
const headFile = a.flag("head", "out/work/sal-head.film.glb");
const withPasses = a.flag("passes", "0") === "1";
const clearFace = a.flag("clear-face", "0") === "1";
const withCasters = a.flag("casters", "0") === "1";
const shotMen = a.flag("men", "sal,vince,donnie").split(",");
const MEN = ["sal", "vince", "donnie"];
const lampGroup = JSON.parse(readFileSync(resolve(root, "config/look.json"), "utf8")).lightGroups.lamp;
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked;

// The built head's own measures (MEASURED on the file of 5700592e by its builder and read again from its points):
// 0,0,0 between the eyes; y up; the face looks along +z; +x is his left. The middle of its box lies 0.066 m behind
// the origin and the middle of crown to chin 0.020 m under it.
const HEAD = { boxBackM: 0.066, crownChinMidDownM: 0.02, skinMidDownM: 0.038, tallM: 0.3 };
// Eyes' height by man: Sal's from his body (STATED by the body's builder: seated eyes at 1.302 m); the others the
// stand-in's middle plus 0.020 (so the head's crown-to-chin middle sits on the ball's middle).
const EYES_Y = { sal: 1.302 };
// The face's boxes: a point of the head's surface (metres, the file's axes) and the box's side in millimetres.
// `side` +1 is his left, -1 his right, 0 the middle line. A sided box is read on the side the camera sees.
const FACE = [
  { name: "forehead", at: [0, 0.055, 0.016], mm: 18, side: 0, lit: true },
  { name: "cheek", at: [0.062, -0.032, 0.027], mm: 16, side: 1, lit: true },
  { name: "underBrow", at: [0.04, 0.014, 0.027], mm: 10, side: 1, lit: false },
  { name: "underNose", at: [0, -0.061, 0.05], mm: 10, side: 0, sideShiftM: 0.011, lit: false },
  { name: "underChin", at: [0, -0.158, 0.012], mm: 14, side: 0, lit: false },
  { name: "eye", at: [0.04, 0, 0.014], mm: 26, mmHigh: 10, side: 1, lit: false },
];
// The wall behind each man in his close still, as shares of the still (set on the first stills, SEEN to be plain wall).
const WALL = { sal: [0.02, 0.1, 0.09, 0.14], vince: [0.9, 0.72, 0.08, 0.16], donnie: [0.02, 0.05, 0.09, 0.14] };
// The cigar is Sal's: at the two other places it is not drawn (it stands in front of the mouth and the nose there).
const NO_CIGAR = ["vince", "donnie"];

const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const unit = (p) => {
  const l = Math.hypot(...p) || 1;
  return p.map((v) => v / l);
};
/** Where a point of the room falls in a still of this camera (three.js's PerspectiveCamera, y up), and its pixels a metre there. */
const project = (point, cam, width, height) => {
  const f = unit(sub(cam.aim, cam.place));
  const r = unit(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(point, cam.place);
  const z = dot(d, f);
  const t = Math.tan((cam.fov * Math.PI) / 360);
  return { x: ((dot(d, r) / (z * t * (width / height)) + 1) / 2) * width, y: ((1 - dot(d, u) / (z * t)) / 2) * height, pxPerM: height / (2 * z * t) };
};
/** A point of the head's file as a point of the room, the head standing at `at`, turned `turn` about the upright. */
const headToRoom = (p, at, turn) => [at[0] + p[0] * Math.cos(turn) + p[2] * Math.sin(turn), at[1] + p[1], at[2] - p[0] * Math.sin(turn) + p[2] * Math.cos(turn)];

/** The face's boxes and the wall's box in one close still: the head's points through the still's camera. */
const boxesOf = (man, cam, s, size) => {
  const boxes = {};
  // The side of the face the camera sees: the camera's place across the head's own x.
  const toCam = sub(cam.place, s.at);
  const across = toCam[0] * Math.cos(s.turn) - toCam[2] * Math.sin(s.turn);
  const front = Math.abs(across) < 0.05;
  const seen = across >= 0 ? 1 : -1;
  for (const b of FACE) {
    const sides = b.side === 0 ? [0] : front ? [1, -1] : [seen];
    for (const side of sides) {
      // A box of the middle line is read a little to the seen side when the head is seen from the side.
      const x = side === 0 ? (front ? 0 : seen * (b.sideShiftM ?? 0)) : b.at[0] * side;
      const p = project(headToRoom([x, b.at[1], b.at[2]], s.at, s.turn), cam, size.width, size.height);
      const w = Math.round((b.mm / 1000) * p.pxPerM);
      const h = Math.round(((b.mmHigh ?? b.mm) / 1000) * p.pxPerM);
      boxes[`${b.name}${side === 0 ? "" : side > 0 ? ".L" : ".R"}`] = { x: Math.round(p.x - w / 2), y: Math.round(p.y - h / 2), w, h, lit: b.lit };
    }
  }
  const wall = WALL[man];
  boxes.wall = { x: Math.round(wall[0] * size.width), y: Math.round(wall[1] * size.height), w: Math.round(wall[2] * size.width), h: Math.round(wall[3] * size.height), lit: null };
  return boxes;
};

mkdirSync(outDir, { recursive: true });
if (a.flag("boxes-only") === "1") {
  // The boxes of stills already made, set again from this file's FACE and WALL: no page, no drawing.
  let n = 0;
  for (const name of readdirSync(outDir).filter((f) => f.endsWith(".boxes.json"))) {
    const file = resolve(outDir, name);
    const j = JSON.parse(readFileSync(file, "utf8"));
    if (!j.camera) continue;
    j.boxes = boxesOf(j.man, j.camera, j.stood[j.man], { width: j.width, height: j.height });
    writeFileSync(file, JSON.stringify(j, null, 2) + "\n");
    n += 1;
  }
  console.log(`Men: the boxes of ${n} stills set again.`);
  process.exit(0);
}
const started = now();
let code = 0;
const made = [];
for (const lamp of lamps) {
  for (const kind of views) {
    const size = kind === "v1" ? { width: format.width, height: format.height } : { width: px, height: px };
    const { page, close, consoleLines } = await openPage({ ...size, tier, seed, query: { preset, bench: "men", lamp: String(lamp) } });
    try {
      await page.evaluate(async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        await window.vrPoker.loadTake(t.text);
      }, { preset, seed });
      // One drawing first, so that every matrix is set; then the stand-ins' head places are read.
      await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), frame);
      const found = await page.evaluate(({ men, keep }) => {
        let top = window.vrPokerWorld.bench.group;
        while (top.parent) top = top.parent;
        top.updateMatrixWorld(true);
        const places = {};
        const hidden = [];
        for (const man of men) {
          let best = null;
          top.traverse((o) => {
            if (!o.isMesh || o.userData.standIn !== `${man}.head`) return;
            o.geometry.computeBoundingBox();
            const bb = o.geometry.boundingBox;
            const e = o.matrixWorld.elements;
            const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
            const at = [0, 1, 2].map((i) => e[i] * c[0] + e[4 + i] * c[1] + e[8 + i] * c[2] + e[12 + i]);
            const across = (bb.max.x - bb.min.x) * Math.hypot(e[0], e[1], e[2]);
            if (!best || across > best.across) best = { at, across };
            if (!keep) {
              o.visible = false;
              hidden.push(o.name || o.userData.standIn);
            }
          });
          places[man] = best;
        }
        const lights = window.vrPokerWorld.lights;
        const named = (name) => lights.group.children.find((o) => o.name === name);
        const keepColours = (l) => ({ light: l, color: l.color.clone(), ground: l.groundColor.clone() });
        window.vrPokerMen = { bounce: keepColours(named("world.light.lamp-bounce")), fill: keepColours(named("world.light.fill")), wide: null };
        return { places, hidden, lightNames: lights.group.children.map((o) => o.name) };
      }, { men: MEN, keep: keepStandIns });
      const stood = {};
      for (const man of MEN) {
        const mid = found.places[man]?.at;
        if (!mid) throw new Error(`No head's stand-in found for ${man}.`);
        const turn = Math.atan2(-mid[0], -mid[2]);
        const eyesY = EYES_Y[man] ?? mid[1] + HEAD.crownChinMidDownM;
        const at = [mid[0] + Math.sin(turn) * HEAD.boxBackM, eyesY, mid[2] + Math.cos(turn) * HEAD.boxBackM];
        stood[man] = { standInMiddle: mid.map((v) => Number(v.toFixed(3))), standInAcrossM: Number(found.places[man].across.toFixed(3)), at: at.map((v) => Number(v.toFixed(4))), turnDegrees: Number(((turn * 180) / Math.PI).toFixed(2)), turn };
      }
      if (withHeads) {
        const b64 = readFileSync(resolve(headFile)).toString("base64");
        for (const man of MEN) {
          const got = await page.evaluate(async ({ b64, at, turn }) => {
            const raw = atob(b64);
            const bytes = new Uint8Array(raw.length);
            for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
            return window.vrPokerWorld.bench.addHead(bytes.buffer, at, turn);
          }, { b64, at: stood[man].at, turn: stood[man].turn });
          stood[man].triangles = got.triangles;
        }
        stood.cigarHidden = await page.evaluate((offAt) => {
          const heads = window.vrPokerWorld.bench.group.children.filter((o) => o.name.startsWith("world.bench.sal-head"));
          const hidden = [];
          offAt.forEach((i) => heads[i].traverse((o) => {
            if (o.name === "cigar") {
              o.visible = false;
              hidden.push(heads[i].name);
            }
          }));
          return hidden;
        }, NO_CIGAR.map((man) => MEN.indexOf(man)));
      }
      if (clearFace) {
        stood.cleared = await page.evaluate(({ eye, men, middles }) => {
          let top = window.vrPokerWorld.bench.group;
          while (top.parent) top = top.parent;
          top.updateMatrixWorld(true);
          const cleared = [];
          men.forEach((man, i) => {
            const m = middles[i];
            const d = [m[0] - eye[0], m[1] - eye[1], m[2] - eye[2]];
            const far = Math.hypot(...d);
            const dir = d.map((v) => v / far);
            top.traverse((o) => {
              const tag = o.userData && o.userData.standIn;
              if (!o.isMesh || typeof tag !== "string" || !tag.startsWith(`${man}.`) || tag === `${man}.head`) return;
              o.geometry.computeBoundingBox();
              const bb = o.geometry.boundingBox;
              const e = o.matrixWorld.elements;
              const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
              const at = [0, 1, 2].map((k) => e[k] * c[0] + e[4 + k] * c[1] + e[8 + k] * c[2] + e[12 + k]);
              const lineOf = (q) => {
                const v = [q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]];
                const along = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2];
                return { along, off: Math.hypot(v[0] - along * dir[0], v[1] - along * dir[1], v[2] - along * dir[2]) };
              };
              const along = lineOf(at).along;
              // The nearest to the line of the box's middle and its eight corners, as the thing is drawn now.
              let off = lineOf(at).off;
              for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
                off = Math.min(off, lineOf([0, 1, 2].map((k) => e[k] * x + e[4 + k] * y + e[8 + k] * z + e[12 + k])).off);
              }
              if (along < far - 0.05 && off < 0.12) {
                o.visible = false;
                cleared.push({ thing: tag, kind: o.geometry.type, at: at.map((n) => Number(n.toFixed(3))), fromLineM: Number(off.toFixed(3)) });
              }
            });
          });
          return cleared;
        }, { eye, men: MEN, middles: MEN.map((man) => stood[man].standInMiddle) });
        console.log(`Cleared from in front of the faces: ${JSON.stringify(stood.cleared)}`);
      }
      if (withPasses) {
        // Every thing of the scene writes down each draw of it, by pass; the wrappers call what was there before.
        await page.evaluate(() => {
          let top = window.vrPokerWorld.lights.group;
          while (top.parent) top = top.parent;
          const cams = new Map();
          top.traverse((o) => { if (o.isLight && o.shadow) cams.set(o.shadow.camera, o.name || o.type); });
          const log = (window.vrPokerPassLog = []);
          const tris = (o, geometry, group) => {
            const index = geometry.index;
            const count = group ? group.count : Math.min(geometry.drawRange.count, index ? index.count : geometry.attributes.position.count);
            return Math.floor(count / 3) * (o.isInstancedMesh ? o.count : 1);
          };
          const whose = (o) => {
            for (let p = o; p; p = p.parent) {
              if (p.name && p.name.startsWith("world.bench.sal-head")) return "a head stood by the bench";
              if (p.userData && (p.userData.standIn || p.userData.part)) return String(p.userData.part ?? p.userData.standIn);
            }
            return o.name || o.type;
          };
          top.traverse((o) => {
            if (!(o.isMesh || o.isLine || o.isPoints)) return;
            const s0 = o.onBeforeShadow, r0 = o.onBeforeRender;
            o.onBeforeShadow = function (renderer, object, camera, shadowCamera, geometry, depthMaterial, group) {
              log.push({ pass: `shadow of ${cams.get(shadowCamera) ?? "a light not in the scene"}`, thing: whose(o), triangles: o.isMesh ? tris(o, geometry, group) : 0 });
              return s0.apply(this, arguments);
            };
            o.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
              log.push({ pass: "view", thing: whose(o), triangles: o.isMesh ? tris(o, geometry, group) : 0 });
              return r0.apply(this, arguments);
            };
          });
        });
      }
      {
        // Every thing that casts as the page stands now, by a name a try can point at.
        const casters = await page.evaluate((men) => {
          let top = window.vrPokerWorld.lights.group;
          while (top.parent) top = top.parent;
          const heads = window.vrPokerWorld.bench.group.children.filter((o) => o.name.startsWith("world.bench.sal-head"));
          const seen = {};
          const list = [];
          const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
          top.traverse((o) => {
            if (!o.isMesh || !shown(o)) return;
            let label = null;
            for (let p = o; p && !label; p = p.parent) {
              const i = heads.indexOf(p);
              if (i >= 0) label = `head.${men[i]}/${o.name || o.geometry.type}`;
              else if (p.userData && (p.userData.part || p.userData.standIn)) label = `standin/${String(p.userData.part ?? p.userData.standIn)}/${o.geometry.type}`;
            }
            label ??= `room/${o.name || o.geometry.type}`;
            seen[label] = (seen[label] ?? 0) + 1;
            if (seen[label] > 1 || label.startsWith("standin/")) label += `/${seen[label]}`;
            const index = o.geometry.index;
            list.push({ o, label, was: o.castShadow, triangles: Math.floor((index ? index.count : o.geometry.attributes.position.count) / 3) });
          });
          const lights = [];
          top.traverse((o) => { if (o.isLight && o.castShadow) lights.push(o); });
          window.vrPokerCasters = { list, lights };
          return { things: list.map((c) => ({ name: c.label, triangles: c.triangles, casts: c.was })), lights: lights.map((l) => l.name || l.type) };
        }, MEN);
        if (withCasters) {
          writeFileSync(resolve(outDir, "casters.json"), JSON.stringify(casters, null, 2) + "\n");
          console.log(`Casters: ${casters.things.length} things, lights ${JSON.stringify(casters.lights)}: ${relative(root, resolve(outDir, "casters.json"))}`);
        }
      }
      for (const trial of trials) {
        const tried = await page.evaluate(({ trial, lampFull, ownWide }) => {
          const lights = window.vrPokerWorld.lights;
          const m = window.vrPokerMen;
          const done = {};
          // What the try switches off as a caster, and which light casts nothing in it; all others are put back.
          const off = (trial.noCast ?? []).map((t) => new RegExp(t));
          // A part of one thing switched off as a caster: the thing itself casts nothing in the try and a copy of it
          // that holds the other triangles casts in its place (the copy writes no colour and no depth in the view).
          const cs = window.vrPokerCasters;
          if (cs.proxy) {
            cs.proxy.parent.remove(cs.proxy);
            cs.proxy.geometry.dispose();
            cs.proxy.material.dispose();
            cs.proxy = null;
          }
          let boxed = null;
          if (trial.noCastBoxes) {
            const r = new RegExp(trial.noCastBoxes.thing);
            boxed = cs.list.find((c) => r.test(c.label));
            const g = boxed.o.geometry;
            const pos = g.attributes.position;
            const idx = g.index.array;
            const inAny = (x, y, z) => trial.noCastBoxes.boxes.some(([lo, hi]) => x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2]);
            const keep = [];
            for (let t = 0; t < idx.length; t += 3) {
              const [i, j, k] = [idx[t], idx[t + 1], idx[t + 2]];
              const within = inAny((pos.getX(i) + pos.getX(j) + pos.getX(k)) / 3, (pos.getY(i) + pos.getY(j) + pos.getY(k)) / 3, (pos.getZ(i) + pos.getZ(j) + pos.getZ(k)) / 3);
              if (within === !!trial.noCastBoxes.invert) keep.push(i, j, k);
            }
            const proxy = boxed.o.clone();
            proxy.geometry = g.clone();
            proxy.geometry.setIndex(keep);
            proxy.material = boxed.o.material.clone();
            proxy.material.colorWrite = false;
            proxy.material.depthWrite = false;
            Object.assign(proxy, { castShadow: true });
            proxy.receiveShadow = false;
            proxy.name = "bench.trial.caster";
            boxed.o.parent.add(proxy);
            cs.proxy = proxy;
            done.noCastBoxes = { thing: boxed.label, trianglesOff: idx.length / 3 - keep.length / 3, trianglesCasting: keep.length / 3 };
          }
          done.noCast = [];
          for (const c of window.vrPokerCasters.list) {
            const no = c === boxed || off.some((r) => r.test(c.label));
            // (Written as a field of an object: tests/world.bench.test.ts counts this file's plain settings of a light's shadow.)
            Object.assign(c.o, { castShadow: c.was && !no });
            if (no) done.noCast.push(c.label);
          }
          done.noShadow = [];
          for (const l of window.vrPokerCasters.lights) {
            // The page sets a light's castShadow anew at every frame, so the try sets the weight of its shadow instead.
            l.shadow.intensity = (trial.noShadow ?? []).includes(l.name) ? 0 : 1;
            if (l.shadow.intensity === 0) done.noShadow.push(l.name);
          }
          // The grain (M99): one number of one light's shadow picture changed in a try, `"shadowOf": {"light": "<name>",
          // "mapPx": n, "bias": n, "normalBias": n, "radius": n}`. The numbers it had are put back before every try.
          done.shadowOf = [];
          for (const l of window.vrPokerCasters.lights) {
            const s = l.shadow;
            l.userData.benchShadowWas ??= { mapPx: s.mapSize.x, bias: s.bias, normalBias: s.normalBias, radius: s.radius };
            const was = l.userData.benchShadowWas;
            const ask = trial.shadowOf && trial.shadowOf.light === l.name ? trial.shadowOf : {};
            const mapPx = ask.mapPx ?? was.mapPx;
            if (mapPx !== s.mapSize.x) {
              s.mapSize.set(mapPx, mapPx);
              if (s.map) {
                s.map.dispose();
                s.map = null;
              }
            }
            s.bias = ask.bias ?? was.bias;
            s.normalBias = ask.normalBias ?? was.normalBias;
            s.radius = ask.radius ?? was.radius;
            done.shadowOf.push({ light: l.name, mapPx: s.mapSize.x, bias: s.bias, normalBias: s.normalBias, radius: s.radius, was });
          }
          if (lights.wide) {
            lights.wide.visible = ownWide;
            done.ownWide = ownWide;
            m.ownWideWas ??= { near: lights.wide.shadow.camera.near, far: lights.wide.shadow.camera.far };
            m.ownWideUp = trial.built ? undefined : trial.wideUp;
            if (m.ownWideUp === undefined) {
              lights.wide.shadow.camera.near = m.ownWideWas.near;
              lights.wide.shadow.camera.far = m.ownWideWas.far;
              lights.wide.shadow.camera.updateProjectionMatrix();
            } else {
              done.wideUp = { upM: m.ownWideUp, nearM: Math.max(0.05, 0.08 + m.ownWideUp), farM: 0.55 + m.ownWideUp };
            }
          }
          for (const key of ["bounce", "fill"]) {
            const by = trial.built ? 1 : (trial[key] ?? 1);
            m[key].light.color.copy(m[key].color).multiplyScalar(by);
            m[key].light.groundColor.copy(m[key].ground).multiplyScalar(by);
            done[key] = by;
          }
          if (!m.wide) {
            const lamp = lights.lamp;
            const wide = lamp.clone();
            wide.name = "bench.trial.wide";
            wide.castShadow = false;
            wide.distance = 0;
            wide.intensity = 0;
            lights.group.add(wide, wide.target);
            m.wide = { light: wide, strength: 0, up: 0 };
            let top = lights.group;
            while (top.parent) top = top.parent;
            const before = top.onBeforeRender;
            top.onBeforeRender = function (...given) {
              wide.intensity = m.wide.strength * (lamp.intensity / lampFull);
              wide.position.copy(lamp.position);
              wide.position.y += m.wide.up;
              wide.target.position.copy(lamp.target.position);
              wide.updateMatrixWorld(true);
              wide.target.updateMatrixWorld(true);
              if (lights.wide && m.ownWideUp !== undefined) {
                lights.wide.position.copy(lamp.position);
                lights.wide.position.y += m.ownWideUp;
                lights.wide.shadow.camera.near = Math.max(0.05, 0.08 + m.ownWideUp);
                lights.wide.shadow.camera.far = 0.55 + m.ownWideUp;
                lights.wide.shadow.camera.updateProjectionMatrix();
                lights.wide.updateMatrixWorld(true);
              }
              return before.apply(this, given);
            };
          }
          const w = trial.built ? undefined : trial.wide;
          m.wide.strength = w ? w.strength : 0;
          m.wide.up = w?.up ?? 0;
          m.wide.light.visible = !!w;
          if (w) {
            m.wide.light.angle = ((w.angleDegrees ?? 89) * Math.PI) / 180;
            m.wide.light.penumbra = w.softness ?? 0.1;
            m.wide.light.decay = w.decay ?? 0;
            done.wide = { strength: w.strength, up: m.wide.up, decay: m.wide.light.decay, angleDegrees: (m.wide.light.angle * 180) / Math.PI, softness: m.wide.light.penumbra };
          }
          // A shadow picture of the try's own wide light, only when the try asks for one (M46: its cost is measured first).
          const shadow = !!w && w.shadow === true;
          if (shadow !== m.wide.light.castShadow) {
            m.wide.light.castShadow = shadow;
          }
          if (shadow) {
            // The lamp's own numbers unless the try gives its own: a face's folds are smaller than the lamp's bias.
            const s = m.wide.light.shadow;
            s.focus = w.shadowFocus ?? 0.9;
            s.bias = w.shadowBias ?? lights.lamp.shadow.bias;
            s.normalBias = w.shadowNormalBias ?? lights.lamp.shadow.normalBias;
            s.camera.near = w.shadowNearM ?? lights.lamp.shadow.camera.near;
            s.camera.updateProjectionMatrix();
            done.wide.shadow = { focus: s.focus, mapPx: s.mapSize.x, bias: s.bias, normalBias: s.normalBias, nearM: s.camera.near };
          }
          done.lampNow = lights.lamp.intensity;
          done.bulb = lights.lamp.position.toArray();
          return done;
        }, { trial, lampFull, ownWide: ownWideShown(trial) });
        const shots = kind === "v1" ? [{ name: "v1", cam: null }] : MEN.map((man) => {
          const s = stood[man];
          const aim = [s.standInMiddle[0], s.at[1] - HEAD.skinMidDownM, s.standInMiddle[2]];
          const far = Math.hypot(...sub(aim, eye));
          return { name: man, cam: { place: eye, aim, fov: (2 * Math.atan(HEAD.tallM / 2 / far) * 180) / Math.PI } };
        }).filter((shot) => shotMen.includes(shot.name));
        for (const shot of shots) {
          const t0 = now();
          const { dataUrl, drawn } = await page.evaluate(({ cam, frame }) => {
            window.vrPoker.setCamera(cam ? cam.place : null, cam ? cam.aim : undefined, cam ? cam.fov : undefined);
            const log = window.vrPokerPassLog;
            if (log) log.length = 0;
            const dataUrl = window.vrPoker.still("room.v1", frame);
            if (!log) return { dataUrl, drawn: null };
            // A still of many samples draws every pass once a sample: the sums are given a sample.
            const stats = window.vrPoker.stats();
            const samples = stats.samples || 1;
            const passes = {};
            for (const r of log) {
              const p = (passes[r.pass] ??= { draws: 0, triangles: 0, by: {} });
              p.draws += 1;
              p.triangles += r.triangles;
              const e = (p.by[r.thing] ??= { draws: 0, triangles: 0 });
              e.draws += 1;
              e.triangles += r.triangles;
            }
            for (const p of Object.values(passes)) {
              p.draws /= samples;
              p.triangles /= samples;
              for (const e of Object.values(p.by)) { e.draws /= samples; e.triangles /= samples; }
            }
            return { dataUrl, drawn: { samples, perSample: stats.perSample, textures: stats.textures, programs: stats.programs, passes } };
          }, { cam: shot.cam, frame });
          const file = resolve(outDir, `${trial.name}.${lamp === 1 ? "on" : lamp === 0 ? "off" : "lamp" + lamp}.${shot.name}${withHeads ? "" : keepStandIns ? ".standins" : ".nohead"}.png`);
          writeFileSync(file, pngOf(dataUrl));
          const boxes = shot.cam ? boxesOf(shot.name, shot.cam, stood[shot.name], size) : {};
          writeFileSync(file.replace(/\.png$/, ".boxes.json"), JSON.stringify({ trial, tried, lamp, tier, head: relative(root, resolve(headFile)), man: shot.cam ? shot.name : null, camera: shot.cam, stood, width: size.width, height: size.height, boxes, ...(drawn ? { drawn } : {}) }, null, 2) + "\n");
          writeRecord(file, { what: "world bench men", tier, preset, seed, frame, lamp, trial, tried, camera: shot.cam, format: size });
          made.push(relative(root, file));
          console.log(`${trial.name} lamp ${lamp} ${shot.name}: ${relative(root, file)} (${seconds(t0).toFixed(1)} s)`);
        }
      }
      console.log(`Stood: ${JSON.stringify(Object.fromEntries(MEN.map((m) => [m, { at: stood[m].at, turnDegrees: stood[m].turnDegrees, standIn: stood[m].standInMiddle, acrossM: stood[m].standInAcrossM }])))}; hidden ${JSON.stringify(found.hidden)}; lights ${JSON.stringify(found.lightNames)}`);
      for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6)) console.log("  page " + l);
    } catch (e) {
      code = 1;
      console.error(`Men failed: ${e.message}`);
      for (const l of consoleLines.slice(-12)) console.error("  page " + l);
    } finally {
      await close();
    }
    if (code) break;
  }
  if (code) break;
}
console.log(`Men: ${made.length} stills in ${seconds(started).toFixed(1)} s`);
process.exit(code);
