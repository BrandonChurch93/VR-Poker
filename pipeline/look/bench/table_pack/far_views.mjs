#!/usr/bin/env node
// B886: the pictures of one set of files from the seat and from nearer than the seat, and, on the same page, the
// same views with the shadow of one shape off at a time. Run in a tree of the game:
//   node <this> --out <folder> [--size 3840x2160] [--views room.v1,room.v2,room.v3]
//        [--lean "felt=0,0.76,0.45;ashtray=-0.15,0.755,0.188"] [--lean-by 0.40] [--off "every die;every cap"] [--off-views room.v1]
//        [--query "a=1;b=x,y"] [--where 1] [--draws 2] [--hide "hands.built.left;hands.built.right"] [--tier rough] [--preset hand.before-draw] [--frame 33]
// --hide: the named groups under "the game" (each with every shape under it) are not drawn in any picture of the run:
// for a thing the player's own arm lies over on this frame. What is hidden casts no shadow either.
// --draws: how often a view is drawn before its picture is kept (2 unless said; a shape whose shadow is switched is always drawn twice).
// A lean view: the camera is carried from the seat's eye (read from the camera of the drawing of room.v1) toward the
// aim by --lean-by metres, or to 0.25 m from the aim if that is nearer, and looks at the aim with the seat's field
// of view (vrPoker.setCamera). --off: castShadow false on every shape under the game's "table" whose own name or
// whose line under the table is the name; the frame is drawn twice and the second kept. Nothing in src/ is changed.
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, pngOf } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const out = resolve(a.flag("out", "out/work/table_far/views"));
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const views = a.flag("views", "room.v1,room.v2,room.v3").split(",").filter(Boolean);
const lean = a.flag("lean", "").split(";").filter(Boolean).map((s) => { const [n, p] = s.split("="); return { name: n, aim: p.split(",").map(Number) }; });
const leanBy = Number(a.flag("lean-by", "0.40"));
const off = a.flag("off", "").split(";").filter(Boolean);
const offViews = a.flag("off-views", "room.v1,room.v2,room.v3").split(",").filter(Boolean);
const preset = a.flag("preset", "hand.before-draw");
const frame = a.flag("frame", "33"); // a number, a number under 0 (from the take's end), or "50%" of the take
const draws = Math.max(1, Number(a.flag("draws", "2")));
const hide = a.flag("hide", "").split(";").filter(Boolean);
const query = { preset };
for (const kv of a.flag("query", "").split(";").filter(Boolean)) { const i = kv.indexOf("="); query[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "1" : kv.slice(i + 1); }
mkdirSync(out, { recursive: true });
const tier = a.flag("tier", "rough");
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query });
const save = (name, url) => writeFileSync(join(out, `${name}.png`), pngOf(url));
try {
  const first = await page.evaluate(async ({ seed, PRESET, FRAME }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    let cam = null;
    const was = scene.onBeforeRender;
    scene.onBeforeRender = (r, s, c) => { cam = { place: c.getWorldPosition(c.position.clone()).toArray(), fov: c.fov, aspect: c.aspect }; };
    FRAME = String(FRAME).endsWith("%") ? Math.round((v.info().take.frames - 1) * parseFloat(FRAME) / 100) : Number(FRAME) < 0 ? Math.max(0, v.info().take.frames + Number(FRAME)) : Math.min(Number(FRAME), v.info().take.frames - 1);
    v.still("room.v1", FRAME);
    scene.onBeforeRender = was;
    window.__far = { scene, FRAME };
    return { eye: cam, frame: FRAME, frames: v.info().take.frames, things: v.state().things.list.filter((t) => t && t.where !== "away").map((t) => ({ id: t.id, kind: t.kind, where: t.where, p: t.p.map((n) => Math.round(n * 1000) / 1000) })) };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame });
  const record = { size: [width, height], tier, preset, frame, frameDrawn: first.frame, framesOfTheTake: first.frames, draws, query, hide, eye: first.eye, leanBy, views: {}, off: {} };
  if (a.flag("where", "")) { console.log(JSON.stringify(first, null, 0)); }
  const E = first.eye.place;
  const cams = {};
  for (const l of lean) {
    const d = l.aim.map((n, i) => n - E[i]);
    const len = Math.hypot(...d);
    const by = Math.max(0, Math.min(leanBy, len - 0.25));
    cams[`lean.${l.name}`] = { place: E.map((n, i) => n + (d[i] / len) * by), aim: l.aim, fromEye: len, leanedBy: by, toAim: len - by };
  }
  const shot = async (name, offName) => page.evaluate(async ({ name, cam, offName, draws, hide }) => {
    const v = window.vrPoker;
    const { scene, FRAME } = window.__far;
    const table = scene.getObjectByName("the game").getObjectByName("table");
    const changed = [];
    if (offName) table.traverse((o) => {
      if (!o.isMesh) return;
      let top = o; while (top.parent && top.parent !== table) top = top.parent;
      const line = top.name === "Scene" ? null : top.name;
      if ((o.name === offName || line === offName || o.name === offName.replace(/^Scene\//, "")) && o.castShadow) { o.castShadow = false; changed.push(o); }
    });
    const hidden = [];
    for (const h of hide) scene.getObjectByName("the game").children.filter((c) => c.name === h).forEach((g) => g.traverse((o) => { if (o.visible) { o.visible = false; hidden.push(o); } }));
    v.setCamera(cam ? cam.place : null, cam ? cam.aim : undefined);
    const view = cam ? "room.v1" : name;
    for (let i = 1; i < (offName ? Math.max(2, draws) : draws); i++) v.still(view, FRAME);
    const url = v.still(view, FRAME);
    const st = v.stats();
    for (const o of changed) o.castShadow = true;
    const stillHidden = hidden.filter((o) => !o.visible).length;
    for (const o of hidden) o.visible = true;
    v.setCamera(null);
    return { url, draws: st.calls, triangles: st.triangles, shapesOff: changed.length, hidden: hidden.length, stillHidden };
  }, { name, cam: cams[name] ?? null, offName: offName ?? null, draws, hide });
  for (const name of [...views, ...Object.keys(cams)]) {
    const r = await shot(name);
    save(name, r.url);
    record.views[name] = { draws: r.draws, triangles: r.triangles, camera: cams[name] ?? "the page's view", ...(hide.length ? { hidden: r.hidden, stillHiddenAfterTheDrawing: r.stillHidden } : {}) };
    console.log(`${name}: ${r.draws} draws ${r.triangles} triangles`);
  }
  for (const o of off) for (const name of offViews) {
    const r = await shot(name, o);
    const key = `${name}.off.${o.replace(/[ /]/g, "_")}`;
    save(key, r.url);
    record.off[key] = { shape: o, view: name, shapesOff: r.shapesOff, draws: r.draws, triangles: r.triangles };
    console.log(`${key}: ${r.shapesOff} shape(s) off, ${r.draws} draws ${r.triangles} triangles`);
  }
  writeFileSync(join(out, "record.json"), JSON.stringify(record, null, 1) + "\n");
} finally { await close(); }
