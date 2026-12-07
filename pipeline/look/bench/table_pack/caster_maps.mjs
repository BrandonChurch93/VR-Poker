// B2408 (3): for each casting light and each group of casters, what the group costs in that light's shadow map
// and whether leaving it out of that map moves a px of the picture. One page, one take; only numbers leave the
// page and no picture is written.
// The census (always, on the first still of each frame, state A): every shape of the scene gets a hook, and the
// renderer's own `renderBufferDirect` is wrapped; for each draw of a shadow pass the renderer's own counts of
// calls and triangles are read before and after, so the cost of each shape in each light's map is the
// renderer's number and not an estimate. Shapes are put into groups by their path in the scene (GROUPS below).
// The states: for each pair (light, group) that costs a draw, the group is left out of that light's map alone,
// as the far table's caster does it: in the shape's own onBeforeShadow, after the shape's own hook, the
// geometry's draw range is set past its end when the shadow camera is that light's, and put back in
// onAfterShadow before the shape's own hook, so three leaves before the draw. Nothing else is set. Then A again.
// For each state against A: the px that differ, the largest step of 255 on a channel, the clumps (px touching,
// corners too), the largest clump's box, the draws and triangles of the still by the page's own count.
//   node <this> [--tier film] [--preset hand.whole] [--frames 1500,3174] [--size 1280x720] [--view room.v1]
//               [--census] (no state but A) [--pairs "light|group;light|group"] (only these) [--paths] --out file.json
import { resolve } from "node:path";
import { writeFileSync, appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frames = a.flag("frames", "1500").split(",").map(Number);
const censusOnly = process.argv.includes("--census");
const paths = process.argv.includes("--paths");
const only = a.flag("pairs", "") ? a.flag("pairs", "").split(";") : null;
const seed = Number(a.flag("seed", String(cfg.seed)));
const out = resolve(a.flag("out", "out/work/caster_maps.json"));
// A group is the first of these whose pattern meets the shape's path. The order matters.
const GROUPS = [
  ["Sal's head", "sal\\.built/.*sal_head_mount/"],
  ["Vince's head", "vince\\.built/.*vince_head_mount/"],
  ["Donnie's head", "donnie\\.built/.*donnie_head_mount/"],
  ["Sal's body", "sal\\.built/"],
  ["Vince's body", "vince\\.built/"],
  ["Donnie's body", "donnie\\.built/"],
  ["the hands and sleeves", "hands\\.built\\."],
  ["the table", "^the game/table/Scene/"],
  ["the things on the table", "^the game/table/every "],
  ["the watch on the wrist (ui)", "^the game/ui\\.watch/"],
  ["the shop's house card", "shop\\.scene/"],
  ["the words (ui)", "^the game/ui\\.words/"],
  ["the table's far caster", "^the game/table\\.caster"],
  ["the table's other shapes (none casts)", "^the game/table/"],
  ["the room", "room"],
];
// The plan (B2408 (3)), to spare stills: a top light's map holds much that is not its own man's. For each top
// light, first ONE still with everything but its own man's head and body left out of its map. Shadow maps only
// take light away (PCF, type 1), so if that still is the same bytes as A, each of its pairs alone is too; that
// is said as "read together". If it moves a px, each of its pairs is read alone. Every other pair is read alone.
const plan = !process.argv.includes("--singly");
// --top-others: only the pairs of a top light with what is not its own man's. --again-last: "A again" on the last frame alone.
const topOthers = process.argv.includes("--top-others");
const againLast = process.argv.includes("--again-last");
const thingsFirst = process.argv.includes("--things-first");
const { page, close } = await openPage({ width, height, tier, seed, query: { preset } });
const sums = [];
try {
  const t0 = Date.now();
  await page.exposeFunction("casterMapsLine", (line, url) => {
    if (url) { const s = createHash("sha256").update(Buffer.from(url.slice(url.indexOf(",") + 1), "base64")).digest("hex"); line.sha256 = s; sums.push({ frame: line.frame, state: line.state, sha256: s }); }
    console.log(JSON.stringify(line));
    appendFileSync(out + ".lines", JSON.stringify(line) + "\n");
  });
  const got = await page.evaluate(async ({ seed, PRESET, view, frames, GROUPS, censusOnly, only, paths, plan, topOthers, againLast, thingsFirst }) => {
    const v = window.vrPoker;
    if (v.ready) await v.ready;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const pats = GROUPS.map(([name, re]) => [name, new RegExp(re)]);
    const groupOf = (p) => (pats.find(([, re]) => re.test(p)) ?? ["in no group"])[0];
    let renderer = null;
    const sceneBefore = scene.onBeforeRender;
    let wrap = null, direct = null, ownDirect = false;
    scene.onBeforeRender = function (...given) {
      if (!renderer) {
        renderer = given[0]; direct = renderer.renderBufferDirect;
        ownDirect = Object.prototype.hasOwnProperty.call(renderer, "renderBufferDirect");
        renderer.renderBufferDirect = wrap;
      }
      return sceneBefore.apply(this, given);
    };
    // A light is looked up when its shadow camera is first met (the men's top lights are not there at the start).
    const lightNames = new Map();
    const lights = { get: (cam) => { if (!lightNames.has(cam)) { let name = null; scene.traverse((o) => { if (o.isLight && o.shadow && o.shadow.camera === cam) name = o.name || o.type; }); if (name === null) return undefined; lightNames.set(cam, name); } return lightNames.get(cam); } };
    // Hooks on every shape.
    const info = new Map(); // shape -> { path, group }
    let mark = null, leave = new Set(), census = null, leftOut = {};
    const undo = [];
    scene.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine)) return;
      const p = path(o); const rec = { path: p, group: groupOf(p), castShadow: o.castShadow };
      info.set(o, rec);
      const hadB = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), b0 = o.onBeforeShadow;
      const hadA = Object.prototype.hasOwnProperty.call(o, "onAfterShadow"), a0 = o.onAfterShadow;
      let kept = null;
      o.onBeforeShadow = function (...given) {
        const given0 = b0.apply(this, given);
        const light = lights.get(given[3]) ?? "a shadow camera of no light found";
        mark = { o, light };
        const k = `${light}|${rec.group}`;
        if (leave.has(k)) {
          const g = given[4] ?? o.geometry; kept = [g, g.drawRange.start, g.drawRange.count];
          g.setDrawRange((g.index ? g.index.count : g.attributes.position.count) + 3, 0);
          leftOut[k] = (leftOut[k] ?? 0) + 1;
        }
        return given0;
      };
      o.onAfterShadow = function (...given) {
        if (kept) { kept[0].setDrawRange(kept[1], kept[2]); kept = null; }
        return a0.apply(this, given);
      };
      undo.push(() => { if (hadB) o.onBeforeShadow = b0; else delete o.onBeforeShadow; if (hadA) o.onAfterShadow = a0; else delete o.onAfterShadow; });
    });
    wrap = function (camera, sc, geometry, material, object, group) {
      const m = mark; mark = null;
      if (!census || !m || m.o !== object) return direct.call(this, camera, sc, geometry, material, object, group);
      const c0 = renderer.info.render.calls, t0 = renderer.info.render.triangles;
      const given = direct.call(this, camera, sc, geometry, material, object, group);
      const row = (census.get(object) ?? census.set(object, {}).get(object));
      const cell = (row[m.light] ??= { asked: 0, draws: 0, triangles: 0 });
      cell.asked++; cell.draws += renderer.info.render.calls - c0; cell.triangles += renderer.info.render.triangles - t0;
      return given;
    };
    const pixels = async (url) => {
      const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return { w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
    };
    const compare = (P, Q) => {
      const W = P.w, H = P.h;
      const step = new Uint8Array(W * H); let all = 0, largest = 0;
      for (let i = 0, k = 0; k < W * H; i += 4, k++) {
        const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
        if (!d) continue; step[k] = d; all++; if (d > largest) largest = d;
      }
      const seen = new Uint8Array(W * H); const clumps = [];
      for (let k = 0; k < W * H; k++) {
        if (!step[k] || seen[k]) continue;
        const stack = [k]; seen[k] = 1; const c = { px: 0, box: [W, H, -1, -1], largestStep: 0 };
        while (stack.length) {
          const q = stack.pop(); const x = q % W, y = (q - x) / W;
          c.px++; if (step[q] > c.largestStep) c.largestStep = step[q];
          if (x < c.box[0]) c.box[0] = x; if (y < c.box[1]) c.box[1] = y; if (x > c.box[2]) c.box[2] = x; if (y > c.box[3]) c.box[3] = y;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const n = ny * W + nx; if (step[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
          }
        }
        clumps.push(c);
      }
      clumps.sort((p, q) => q.px - p.px);
      return { px: all, of: W * H, largestStep: largest, clumps: clumps.length, clumpsOf10OrMore: clumps.filter((c) => c.px >= 10).length, largestClumps: clumps.slice(0, 5) };
    };
    const byFrame = []; let firstA = null;
    for (const frame of frames) {
      // A, with the census.
      census = new Map(); leave = new Set(); leftOut = {};
      const t1 = performance.now();
      const urlA = v.still(view, frame);
      const sA = v.stats();
      firstA ??= urlA;
      const msA = Math.round(performance.now() - t1);
      const cen = census; census = null;
      const passes = sA.samples ?? null;
      // By light and group.
      const cost = {}; const shapes = [];
      for (const [o, row] of cen) {
        const rec = info.get(o);
        for (const [light, c] of Object.entries(row)) {
          const k = `${light}|${rec.group}`;
          const s = (cost[k] ??= { light, group: rec.group, shapes: 0, asked: 0, draws: 0, triangles: 0 });
          s.shapes++; s.asked += c.asked; s.draws += c.draws; s.triangles += c.triangles;
        }
        shapes.push({ path: rec.path, group: rec.group, frustumCulled: o.frustumCulled, skinned: !!o.isSkinnedMesh, instanced: !!o.isInstancedMesh, byLight: row });
      }
      const never = []; for (const [o, rec] of info) if (o.castShadow && o.visible && !cen.has(o)) never.push(rec.path);
      const groupsOfAll = {}; for (const [o, rec] of info) if (o.castShadow) groupsOfAll[rec.group] = (groupsOfAll[rec.group] ?? 0) + 1;
      const shapesByGroup = {}; for (const [, rec] of info) { const g = (shapesByGroup[rec.group] ??= { shapes: 0, casting: 0 }); g.shapes++; if (rec.castShadow) g.casting++; }
      const noGroupTops = {}; for (const [, rec] of info) if (rec.group === "in no group") { const k = rec.path.split("/").slice(0, 2).join("/"); const g = (noGroupTops[k] ??= { shapes: 0, casting: 0 }); g.shapes++; if (rec.castShadow) g.casting++; }
      const lineA = { frame, state: "A as it is", draws: sA.calls, triangles: sA.triangles, passes, ms: msA };
      await window.casterMapsLine(lineA, urlA);
      const pairs = Object.values(cost).filter((c) => c.draws > 0).sort((p, q) => q.triangles - p.triangles);
      for (const c of Object.values(cost).sort((p, q) => q.triangles - p.triangles)) await window.casterMapsLine({ frame, census: `${c.light}|${c.group}`, shapes: c.shapes, drawsAStill: c.draws, trianglesAStill: c.triangles, askedAndNotDrawn: c.asked - c.draws });
      const states = [];
      if (!censusOnly) {
        const A = await pixels(urlA);
        const key = (c) => `${c.light}|${c.group}`;
        const sum = (list) => ({ draws: list.reduce((n, c) => n + c.draws, 0), triangles: list.reduce((n, c) => n + c.triangles, 0) });
        const single = (c) => ({ name: `${c.group} left out of ${c.light}'s map`, light: c.light, group: c.group, members: [c] });
        let todo = [];
        const own = (c) => { const m = /man-top-(\w+)/.exec(c.light); if (!m) return null; const Who = m[1][0].toUpperCase() + m[1].slice(1); return c.group === `${Who}'s head` || c.group === `${Who}'s body`; };
        const picked = pairs.filter((c) => (!only || only.includes(key(c))) && (!topOthers || own(c) === false));
        if (plan) {
          const tops = [...new Set(picked.map((c) => c.light))].filter((l) => /man-top-/.test(l));
          const inUnion = new Set();
          for (const l of tops) {
            const who = /man-top-(\w+)/.exec(l)[1]; const Who = who[0].toUpperCase() + who.slice(1);
            const others = picked.filter((c) => c.light === l && c.group !== `${Who}'s head` && c.group !== `${Who}'s body`);
            if (others.length < 2) continue;
            others.forEach((c) => inUnion.add(key(c)));
            todo.push({ name: `all but ${Who}'s own head and body left out of ${l}'s map`, light: l, group: `all but ${Who}'s own (${others.length} groups)`, members: others, union: true });
          }
          todo.sort((p, q) => sum(q.members).triangles - sum(p.members).triangles);
          todo = todo.concat(picked.filter((c) => !inUnion.has(key(c))).map(single));
        } else todo = picked.map(single);
        for (let i = 0; i < todo.length; i++) {
          const S = todo[i]; const c = { ...sum(S.members), light: S.light, group: S.group };
          const k = S.members.map(key).join(" + ");
          leave = new Set(S.members.map(key)); leftOut = {};
          const t2 = performance.now();
          const url = v.still(view, frame);
          const s = v.stats();
          leave = new Set();
          const cmp = url === urlA ? { px: 0, of: A.w * A.h, largestStep: 0, clumps: 0, clumpsOf10OrMore: 0, largestClumps: [] } : compare(A, await pixels(url));
          const row = { frame, state: S.name, light: c.light, group: c.group, readTogether: S.union ? S.members.map((m) => ({ group: m.group, draws: m.draws, triangles: m.triangles })) : null, sameBytesAsA: url === urlA, px: cmp.px, of: cmp.of, largestStep: cmp.largestStep, clumps: cmp.clumps, clumpsOf10OrMore: cmp.clumpsOf10OrMore, largestClumps: cmp.largestClumps, draws: s.calls, triangles: s.triangles, drawsFewer: sA.calls - s.calls, trianglesFewer: sA.triangles - s.triangles, censusDraws: c.draws, censusTriangles: c.triangles, hookLeftOut: Object.values(leftOut).reduce((n, x) => n + x, 0), ms: Math.round(performance.now() - t2) };
          // A union that moved a px: each of its pairs alone, next.
          // --things-first (B2425 (1), to spare stills): the things on the table alone, then the rest together; the
          // rest's pairs alone only if the rest together moves a px.
          if (S.union && cmp.px > 0) {
            const th = S.members.filter((m) => m.group === "the things on the table"), rest = S.members.filter((m) => m.group !== "the things on the table");
            if (thingsFirst && th.length === 1 && rest.length > 1) todo.splice(i + 1, 0, single(th[0]), { name: `all but its own man's and the things on the table left out of ${S.light}'s map`, light: S.light, group: `all but its own and the things (${rest.length} groups)`, members: rest, union: true });
            else todo.splice(i + 1, 0, ...S.members.map(single));
          }
          states.push(row);
          await window.casterMapsLine(row, url);
        }
        if (!againLast || frame === frames[frames.length - 1]) {
          const t3 = performance.now();
          const urlB = v.still(view, frame); const sB = v.stats();
          const rowB = { frame, state: "A again", sameBytesAsA: urlB === urlA, draws: sB.calls, triangles: sB.triangles, ms: Math.round(performance.now() - t3) };
          states.push(rowB);
          await window.casterMapsLine(rowB, urlB);
        }
      }
      byFrame.push({ frame, A: lineA, passes, cost: Object.values(cost), shapes: paths ? shapes : shapes.filter((s) => s.group === "in no group"), castersNeverDrawnInAnyMap: never.length, castersNeverDrawnPaths: paths ? never : never.slice(0, 40), castersByGroup: groupsOfAll, shapesByGroup, shapesInNoGroupByTop: noGroupTops, states });
    }
    if (!renderer) return { error: "the scene's hook was not called" };
    if (ownDirect) renderer.renderBufferDirect = direct; else delete renderer.renderBufferDirect;
    scene.onBeforeRender = sceneBefore;
    for (const u of undo) u();
    // With every hook off again, the first frame once more (the census only: it costs a still).
    const hooksOff = censusOnly ? v.still(view, frames[0]) === firstA : null;
    return { frames: v.info().take.frames, lights: [...lightNames.values()], shadowType: renderer.shadowMap.type, hooksOffSameAsHooksOn: hooksOff, byFrame };
  }, { seed, PRESET: preset, view, frames, GROUPS, censusOnly, only, paths, plan, topOthers, againLast, thingsFirst });
  if (got.error) throw new Error(got.error);
  got.ms = Date.now() - t0;
  got.sums = sums;
  got.what = { tier, width, height, preset, view, frames, seed, censusOnly, only, plan, topOthers, againLast, groups: GROUPS };
  writeFileSync(out, JSON.stringify(got, null, 1));
  console.log(JSON.stringify({ done: true, ms: got.ms, lights: got.lights, shadowType: got.shadowType, hooksOffSameAsHooksOn: got.hooksOffSameAsHooksOn }));
} finally { await close(); }
