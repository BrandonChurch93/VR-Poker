#!/usr/bin/env node
// One thing held over the felt under the lamp, drawn with and without its shadow (the lead's ruling B863, item 1:
// the caps and the matchbook cast no shadow while they lie at rest; what a held one shows). Run from the
// repository's root:
//   node pipeline/look/bench/table_pack/held_shadow.mjs [--thing cap] [--at 0.12,0.84,0.30] [--size 3840x2160] [--view room.v1] [--as-is 1] [--query "a=1;b=x,y"] [--out out/work/table_pack/held]
// Method. The rough tier's page loads the take of the preset hand.before-draw. The take is then made a second time
// with a script for the player's right hand, as oneshape_places.mjs --carry makes it: the hand is said to hold
// the first thing of the kind asked that lies on the table (or the thing of the id given as `kind:id`), at the
// thing, and waits there (ticks 24 to 80: the clay hand follows the said hand at its own speed and takes a thing
// only when it is at it; with a shorter wait no thing was taken, MEASURED Dec 5, 2026 on 4a1e7ed3); then, still
// holding, it is put at the point asked (--at, the room's metres; tick 96) and stays there. The rows of a script
// are not eased. The frame drawn is the first one sixteen ticks after the said hand is at the point; the run
// stops with an error if the world does not say the thing is in a hand on that frame.
// First frame 0 of that take, where the thing still lies at rest, is drawn as the page stands
// (<out>.rest.png); then the held frame as the page stands (<out>.cast.png); then, unless --as-is 1, `castShadow`
// is set false on the shape that draws the thing's kind (`every <kind>`, one shape for every thing of the kind)
// and the held frame is drawn twice more, the second kept (<out>.flat.png). The record says where the world has
// the thing on each frame, by which hand it is held, whether its shape cast on each as the page left it, and the
// page's count of draws and triangles for each drawing. Nothing in src/ is changed: the switch is thrown on the
// loaded page. With --as-is 1 no switch is thrown: for a page whose own code sets the shape's `castShadow` (a
// proposed hunk), to set its rest and held pictures against those of a page without it.
// What this does not say: anything of a thing in the air after a throw (no throw is scripted here), or the headset.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, pngOf } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const out = resolve(a.flag("out", "out/work/table_pack/held"));
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const view = a.flag("view", "room.v1");
const thing = a.flag("thing", "cap");
const at = a.flag("at", "0.12,0.84,0.30").split(",").map(Number);
const asIs = a.flag("as-is", "") === "1";
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const query = { preset: "hand.before-draw" };
for (const kv of a.flag("query", "").split(";").filter(Boolean)) { const i = kv.indexOf("="); query[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "1" : kv.slice(i + 1); }
const { page, close } = await openPage({ width, height, tier: "rough", seed: cfg.seed, query });
try {
  const r = await page.evaluate(async ({ seed, thing, at, view, asIs }) => {
    const v = window.vrPoker;
    let t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still(view, 0);
    const [kind, id] = thing.split(":");
    const x = v.state().things.list.filter((th) => th && typeof th === "object" && !["hand", "air", "man", "away"].includes(th.where) && !th.heldBy && th.kind === kind && (!id || th.id === id)).sort((p, q) => (p.id < q.id ? -1 : 1))[0];
    if (!x) return { error: `no ${thing} lies on the table` };
    const perFrame = t.ticks / v.info().take.frames;
    const hand = (p, holds) => ({ tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: holds ? 1 : 0, curl: holds ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0], holds });
    const [px, py, pz] = x.p;
    // The clay hand follows the hand said at its own speed and takes a thing only when it is at it: the said hand
    // waits at the thing (ticks 24 to 80) before it lifts, and is at the point from tick 96.
    const near = [px + 0.003, py + 0.028, pz + 0.056], up = [px, py + 0.08, pz], near2 = [px, py + 0.03, pz + 0.09];
    const script = [{ tick: 24, right: hand(near, x.id) }, { tick: 28, right: hand(up, x.id) }, { tick: 32, right: hand(near2, x.id) }, { tick: 48, right: hand(near, x.id) }, { tick: 64, right: hand(near2, x.id) }, { tick: 80, right: hand([px, py + 0.2, pz], x.id) }, { tick: 96, right: hand(at, x.id) }];
    t = await v.makeTake({ preset: "hand.before-draw", seed, script });
    await v.loadTake(t.text);
    const frame = Math.min(v.info().take.frames - 1, Math.ceil(112 / perFrame));
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const shapeNow = () => table.children.find((c) => c.isMesh && c.name === `every ${kind}`);
    const worldNow = () => { const n = v.state().things.list.find((th) => th && th.id === x.id); return { p: [...n.p], heldBy: n.heldBy ?? null, where: n.where, asleep: n.asleep ?? null }; };
    const count = (f) => { const png = v.still(view, f); const st = v.stats(); return { png, frame: f, draws: Math.round(st.perSample.calls), triangles: Math.round(st.perSample.triangles), shapeCasts: shapeNow()?.castShadow ?? null, world: worldNow() }; };
    count(0);
    const rest = count(0);
    count(frame);
    const cast = count(frame);
    if (cast.world.heldBy === null) return { error: `the ${thing} is in no hand on frame ${frame}: nothing is said of a held one`, world: cast.world };
    const shape = shapeNow();
    if (!shape && !asIs) return { error: `no shape "every ${kind}" under the table (the trial on? then the kind is rows of a one shape)`, shapes: table.children.filter((c) => c.isMesh).map((c) => c.name) };
    const rows = shape?.userData.rows ? [...shape.userData.rows] : null; // a kind drawn alone (the ashtray, the beer case) has no such shape: --as-is only
    let flat = null;
    if (!asIs) {
      shape.castShadow = false;
      count(frame);
      flat = count(frame);
    }
    return { rest, cast, flat, frame, ticksAFrame: perFrame, id: x.id, from: [...x.p], shape: shape ? shape.name : null, rows };
  }, { seed: cfg.seed, thing, at, view, asIs });
  if (r.error) { console.error(JSON.stringify(r)); process.exitCode = 1; }
  else {
    mkdirSync(dirname(out), { recursive: true });
    const said = (d) => (d ? { frame: d.frame, draws: d.draws, triangles: d.triangles, shapeCasts: d.shapeCasts, world: d.world } : null);
    writeFileSync(out + ".rest.png", pngOf(r.rest.png));
    writeFileSync(out + ".cast.png", pngOf(r.cast.png));
    if (r.flat) writeFileSync(out + ".flat.png", pngOf(r.flat.png));
    const record = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), trialAsked: process.env.VITE_TABLE_ONE_SHAPE === "1", asIs, size: [width, height], view, asked: thing, at, ticksAFrame: r.ticksAFrame, thing: r.id, from: r.from, shape: r.shape, rowsOfTheShape: r.rows, atRestAsThePageStands: said(r.rest), heldAsThePageStands: said(r.cast), heldWithTheShapeSetNotToCast: said(r.flat) };
    writeFileSync(out + ".json", JSON.stringify(record, null, 1) + "\n");
    console.log(JSON.stringify(record));
  }
} finally {
  await close();
}
