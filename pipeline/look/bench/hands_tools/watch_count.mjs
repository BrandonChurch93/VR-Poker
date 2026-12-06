#!/usr/bin/env node
// HOW MANY WATCHES THE PAGE DRAWS ON THE LEFT WRIST, AND WHERE (ruling B561, 2).
//
//   node pipeline/look/bench/hands_tools/watch_count.mjs --out <folder> [--tier rough] [--preset hand.before-draw] [--trial 1]
//
// The page's own code runs: the built site in live play (mouse hands), the watch brought up by the mouse hands' own
// key (W), the frame drawn by the page. Nothing of the page is changed, hidden or moved. After the frame is drawn the
// scene is read as it stands (reached through the room's live lights, window.vrPokerWorld.lights, whose parent chain
// ends at the scene) and every drawn thing that is a watch is listed with its place in the LEFT WRIST'S FRAME, in mm
// (x to the thumb's side of the left hand's own frame as the game has it, y out of the back of the hand, -z toward
// the fingers; the wrist's pose is world.hands.left.wrist of the same tick):
//   - the hands' own watch: the strap's and the case's vertices of the built left hand (src/hands/built.ts), where
//     the skin puts them on this frame;
//   - the words' watch: on the film tier the group "ui.watch" (src/ui/watch3d.ts); on the rough tier the vertices of
//     the one lit batch "ui.words.rough.lit" (src/ui/roughbatch.ts) that stand within NEAR_MM of the place the
//     words' code puts its watch: the wrist's pose and WATCH_LOCAL_POS, read from src/ui/watch3d.ts as text, where
//     that file still has it; where it seats its case at watchSeat(wrist) instead (src/hands/watch-seat.ts), that
//     seat for the raised wrist, worked out by the game's own code (tsx) and turned into the wrist's frame;
//   - anything else in the scene whose name says watch.
// Two pictures: the player's own view, and the same eye with a third of the field aimed at the wrist.
// A proof is made from a clean commit: the tool refuses a tree with changes unless --trial 1 is given.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/watch_count"));
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const trial = a.flag("trial", "0") === "1";
const NEAR_MM = 40;
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
if (dirty && !trial) {
  console.error("watch_count: the tree has changes; commit first, or give --trial 1 (a trial is never a proof).");
  process.exit(2);
}
// the record is taken before anything is written, so that a proof written into the repo names its commit clean
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });

const text = readFileSync(join(root, "src/ui/watch3d.ts"), "utf8");
const m = /WATCH_LOCAL_POS = new THREE\.Vector3\(([-\d.e]+),\s*([-\d.e]+),\s*([-\d.e]+)\)/.exec(text);
const bySeat = !m && /watchSeat\(/.test(text);
if (!m && !bySeat) throw new Error("watch_count: src/ui/watch3d.ts gives neither WATCH_LOCAL_POS as three numbers nor a seat by watchSeat()");
/** Where the words' code puts its watch, in the left wrist's own frame, metres. */
const wordsAtOf = (wrist) => {
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  const file = join(mkdtempSync(join(tmpdir(), "watch_count_")), "seat.mts");
  writeFileSync(file, `const { watchSeat } = await import(${JSON.stringify(join(root, "src/hands/watch-seat.ts"))});
const { rot, sub, qConj } = await import(${JSON.stringify(join(root, "src/hands/math.ts"))});
const w = JSON.parse(process.env.WATCH_COUNT_WRIST); const s = watchSeat(w);
console.log(JSON.stringify(rot(qConj(w.q), sub(s.p, w.p))));
`);
  const said = execFileSync("npx", ["tsx", file], { cwd: root, encoding: "utf8", env: { ...process.env, WATCH_COUNT_WRIST: JSON.stringify({ p: wrist.p, q: wrist.q }) } });
  return JSON.parse(said.trim().split("\n").pop());
};

const size = { width: 1360, height: 765 };
const { page, close } = await openPage({ ...size, tier, query: { mode: "live", preset } });
let code = 0;
try {
  const raised = await page.evaluate(async () => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    v.step(30);
    const hz = 60;
    const took = v.mouse({ type: "key", code: "KeyW", down: true });
    v.step(1);
    v.mouse({ type: "key", code: "KeyW", down: false });
    let ticks = 1;
    // until the hands' own reading says the watch is up, and then until the wrist stands still
    let last = null;
    for (; ticks < 6 * hz; ticks++) {
      const w = v.step(1);
      const p = w.hands.left.wrist.p;
      const still = last && Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]) < 1e-6;
      last = [...p];
      if (w.ui.watchUp && still) break;
    }
    const w = v.state();
    return { took, ticks, tick: w.tick, watchUp: w.ui.watchUp, helpOpen: w.ui.helpOpen, wrist: w.hands.left.wrist, head: w.head ?? null };
  });
  const wordsAt = wordsAtOf(raised.wrist);
  const eyes = await page.evaluate(() => window.vrPoker.still("eyes"));
  writeFileSync(join(out, `watch_raised_eyes_${tier}.png`), pngOf(eyes));

  const read = await page.evaluate(({ wrist, wordsAt, NEAR_MM }) => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights;
    if (!lights || !lights.group) return { error: "the room's live lights are not on the page" };
    let top = lights.group;
    while (top.parent) top = top.parent;
    // the wrist's frame: a point of the room into the wrist's own axes, mm
    const [qx, qy, qz, qw] = wrist.q;
    const inv = (p) => {
      const v = [p[0] - wrist.p[0], p[1] - wrist.p[1], p[2] - wrist.p[2]];
      // turn by the conjugate of q
      const x = -qx, y = -qy, z = -qz, w = qw;
      const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
      return [(v[0] + w * tx + (y * tz - z * ty)) * 1000, (v[1] + w * ty + (z * tx - x * tz)) * 1000, (v[2] + w * tz + (x * ty - y * tx)) * 1000];
    };
    const shown = (o) => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; };
    const under = (o, name) => { for (let n = o; n; n = n.parent) if (n.name === name) return true; return false; };
    const box = (pts) => {
      if (pts.length === 0) return null;
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
      const r = (n) => Math.round(n * 10) / 10;
      return { vertices: pts.length, lowMm: lo.map(r), highMm: hi.map(r), middleMm: lo.map((l, i) => r((l + hi[i]) / 2)) };
    };
    /** The vertices a mesh draws on this frame, each where its skin and its place in the scene put it, in the wrist's frame. */
    const drawn = (mesh, keep) => {
      const geo = mesh.geometry;
      const pos = geo.getAttribute("position");
      const idx = geo.index;
      const from = Math.max(0, geo.drawRange.start);
      const count = Math.min(geo.drawRange.count, (idx ? idx.count : pos.count) - from);
      const seen = new Set();
      for (let i = from; i < from + count; i++) seen.add(idx ? idx.getX(i) : i);
      const v = mesh.position.clone();
      const pts = [];
      for (const i of seen) {
        if (keep && !keep(i)) continue;
        v.fromBufferAttribute(pos, i);
        if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v);
        v.applyMatrix4(mesh.matrixWorld);
        pts.push(inv([v.x, v.y, v.z]));
      }
      return pts;
    };
    const found = [];
    const others = [];
    top.traverse((o) => {
      const inHand = under(o, "hands.built.left");
      if (o.isMesh && inHand) {
        const part = o.geometry.getAttribute("_part");
        const colourOff = o.material && o.material.colorWrite === false;
        if (part) {
          const strap = drawn(o, (i) => Math.round(part.getX(i)) === 4);
          const cas = drawn(o, (i) => Math.round(part.getX(i)) === 5);
          if (strap.length + cas.length > 0) found.push({ whose: "hands", mesh: o.name, shown: shown(o), drawsColour: !colourOff, strap: box(strap), case: box(cas) });
        } else if (/watch/i.test(o.name)) {
          found.push({ whose: "hands", mesh: o.name, shown: shown(o), drawsColour: !colourOff, [/strap/i.test(o.name) ? "strap" : "case"]: box(drawn(o, null)) });
        }
        return;
      }
      if (o.name === "ui.watch") {
        const pts = [];
        o.traverse((c) => { if (c.isMesh) pts.push(...drawn(c, null)); });
        found.push({ whose: "words", mesh: o.name, shown: shown(o), drawsColour: true, groupAtMm: inv([o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]]).map((n) => Math.round(n * 10) / 10), all: box(pts) });
        return;
      }
      if (o.isMesh && o.name === "ui.words.rough.lit") {
        const near = drawn(o, null).filter((p) => Math.hypot(p[0] - wordsAt[0] * 1000, p[1] - wordsAt[1] * 1000, p[2] - wordsAt[2] * 1000) <= NEAR_MM);
        found.push({ whose: "words", mesh: o.name, shown: shown(o), drawsColour: true, nearMm: NEAR_MM, all: box(near) });
        return;
      }
      if (/watch/i.test(o.name) && !under(o.parent, "ui.watch") && !inHand) others.push({ name: o.name, shown: shown(o), isMesh: !!o.isMesh });
    });
    return { found, others };
  }, { wrist: raised.wrist, wordsAt, NEAR_MM });

  // the same eye, a third of the field, aimed at the wrist
  const close3 = await page.evaluate(({ wrist }) => {
    const v = window.vrPoker;
    const w = v.state();
    const place = (w.head && w.head.p) || [0, 1.2, 0.9];
    v.setCamera(place, wrist.p, 20);
    const url = v.still("eyes");
    v.setCamera(null);
    return { url, place };
  }, { wrist: raised.wrist });
  writeFileSync(join(out, `watch_raised_x3_${tier}.png`), pngOf(close3.url));

  // one watch for each builder whose case or dial is drawn on this frame (the hands' case and dial are two meshes of one watch)
  const drawnWatches = [...new Set((read.found ?? []).filter((f) => f.shown && f.drawsColour && ((f.case && f.case.vertices > 0) || (f.all && f.all.vertices > 0))).map((f) => f.whose))];
  const result = {
    ...made,
    what: "the watches the page draws with the watch raised, and where each stands in the left wrist's frame",
    tier,
    preset,
    size,
    how: "live play, mouse hands, the key W; the frame drawn by the page; nothing hidden or moved",
    raised,
    wordsWatchPlacedBy: bySeat ? "watchSeat(wrist), src/hands/watch-seat.ts" : "WATCH_LOCAL_POS, src/ui/watch3d.ts",
    wordsWatchLocalPosM: wordsAt,
    wordsWatchLocalPosMm: wordsAt.map((n) => n * 1000),
    eyeOfTheCloseFrame: close3.place,
    watchesDrawn: drawnWatches.length,
    drawnBy: drawnWatches,
    found: read.found ?? null,
    othersNamedWatch: read.others ?? null,
    error: read.error ?? null,
  };
  const text2 = JSON.stringify(result, null, 1);
  writeFileSync(join(out, `watch_raised_${tier}.json`), text2);
  for (const n of [`watch_raised_eyes_${tier}.png`, `watch_raised_x3_${tier}.png`]) writeFileSync(join(out, `${n}.record.json`), JSON.stringify({ ...made, what: n, tier, preset, raised, see: `watch_raised_${tier}.json` }, null, 1));
  console.log(JSON.stringify({ commit: result.commit, raised: { took: raised.took, ticks: raised.ticks, watchUp: raised.watchUp }, watchesDrawn: result.watchesDrawn, found: result.found, others: result.othersNamedWatch, error: result.error }));
} catch (e) {
  console.error(String(e && e.stack ? e.stack : e));
  code = 1;
} finally {
  await close();
}
process.exit(code);
