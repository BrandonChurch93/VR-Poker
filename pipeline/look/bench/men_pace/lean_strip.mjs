#!/usr/bin/env node
// One strip of a man from the player's seat: his rest, a lean in, a lean back, the laugh's farthest frame and
// one tell (the lead's rulings B607 (2) and B611: "a named action is drawn as it is named").
//   node pipeline/look/bench/men_pace/lean_strip.mjs --man Vince --name before [--seed 9] [--tier rough] [--limit 200000]
// The page of the whole game is opened in capture on the named tier and the night `night.first` is played by
// the made-up player, tick by tick and undrawn. Five things are taken as the night comes to them:
//   rest       the first tick on which he has been idle for `restTicks` ticks and shows no tell;
//   lean in, lean back, laugh
//              the first time he begins each after the rest was taken: the frame is drawn on every puppet step
//              of the action and the one on which the head's mount stands farthest from its place in the rest
//              is kept;
//   tell       the first tick on which a tell of his has shown for `tellTicks` ticks.
// Every frame is drawn from the seat's eye, aimed below the rest's head and narrowed so that he fills the tile:
// the same view for all five, so the head's travel is seen against a still frame. Nothing else is changed in
// the page. The head's travel toward the table is its place less its place in the rest, along the level way
// from the rest's head to the table's middle, in mm.
// Written to out/work/men_pace/<man>_lean_<name>_<tier>_strip.png, each tile beside it
// (<man>_lean_<name>_<tier>_<tile>.png), the numbers in a .json and a record naming the commit.
// It measures and draws; it judges nothing.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const man = a.flag("man", "Vince");
const name = a.flag("name", "now");
const seed = Number(a.flag("seed", "9"));
const tier = a.flag("tier", "rough");
const limit = Number(a.flag("limit", "200000"));
const restTicks = Number(a.flag("rest-ticks", "200"));
const tellTicks = Number(a.flag("tell-ticks", "30"));
const width = 640;
const height = 720;
const outDir = join(root, "out", "work", "men_pace");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const commitAtStart = fullCommit();
const opened = now();
const { page, close } = await openPage({ width, height, tier, seed, query: { preset: "night.first" } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const started = now();
  const got = await page.evaluate(async ({ man, seed, limit, restTicks, tellTicks }) => {
    const v = window.vrPoker;
    v.reset(seed, "night.first");
    await v.ready;
    v.setAutoplay(true);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const V3 = scene.position.constructor;
    const lower = man.toLowerCase();
    const built = scene.getObjectByName(`${lower}.built`);
    const mount = scene.getObjectByName(`${lower}_head_mount`);
    if (!built || !mount) throw new Error(`${lower}.built or ${lower}_head_mount is not in the scene`);
    const stepTicks = Math.round(v.info().tickHz / v.info().stepHz) || 4;
    let view = null;
    let rest = null;
    const headNow = () => mount.getWorldPosition(new V3()).toArray();
    // The seat's eye, read once from the camera the page draws with.
    const seatEye = () => {
      let cam = null;
      let spy = null;
      built.traverse((o) => { if (!spy && o.isSkinnedMesh && o.visible) spy = o; });
      const before = spy.onBeforeRender;
      const culled = spy.frustumCulled;
      spy.frustumCulled = false;
      spy.onBeforeRender = (_r, _s, camera) => { cam = camera.getWorldPosition(new V3()).toArray(); };
      v.setCamera(null);
      v.still("room.v1");
      spy.onBeforeRender = before;
      spy.frustumCulled = culled;
      return cam;
    };
    const draw = () => {
      v.setCamera(view.eye, view.aim, view.fov);
      const png = v.still("room.v1");
      v.setCamera(null);
      return png;
    };
    const travelOf = (head) => {
      const way = [-rest[0], 0, -rest[2]];
      const n = Math.hypot(way[0], way[2]) || 1;
      return (((head[0] - rest[0]) * way[0] + (head[2] - rest[2]) * way[2]) / n) * 1000;
    };
    const farOf = (head) => Math.hypot(head[0] - rest[0], head[1] - rest[1], head[2] - rest[2]) * 1000;
    const tiles = {};
    const wanted = ["lean in", "lean back", "laugh"];
    const since = {};
    let w = null;
    let tick = 0;
    for (let i = 0; i < limit; i++) {
      w = v.step(1);
      tick = w.tick;
      const s = w.men[man];
      if (!tiles.rest) {
        if (s.action === "idle" && tick - s.actionSince >= restTicks && s.tells.length === 0) {
          const eye = seatEye();
          const head = headNow();
          view = { eye, aim: [head[0], head[1] - 0.22, head[2]], fov: 40 };
          const png = draw();
          rest = headNow();
          tiles.rest = { tile: "rest", tick, action: s.action, variant: s.variant, sinceStart: tick - s.actionSince, head: rest, travelMm: 0, farMm: 0, frames: 1, png };
        }
        if (w.game.over) break;
        continue;
      }
      if (!tiles.tell && s.tells.length > 0) {
        const on = Math.min(...s.tells.map((t) => s.tellSince[t] ?? tick));
        if (tick - on >= tellTicks) {
          const png = draw();
          const head = headNow();
          tiles.tell = { tile: "tell", tick, action: s.action, variant: s.variant, sinceStart: tick - s.actionSince, tells: [...s.tells], shownFor: tick - on, head, travelMm: travelOf(head), farMm: farOf(head), frames: 1, png };
        }
      }
      const kind = wanted.find((k) => k === s.action && !tiles[k] && since[k] !== s.actionSince);
      if (kind && s.actionSince === tick) {
        since[kind] = s.actionSince;
        let best = null;
        let frames = 0;
        const until = s.actionUntil;
        const rows = [];
        for (;;) {
          const now = w.men[man];
          if (now.action !== kind || now.actionSince !== since[kind]) break;
          const png = draw();
          const head = headNow();
          frames += 1;
          const row = { tick, sinceStart: tick - since[kind], travelMm: travelOf(head), farMm: farOf(head) };
          rows.push(row);
          if (!best || row.farMm > best.farMm) best = { tile: kind, ...row, action: now.action, variant: now.variant, line: now.lineId ?? now.lastLineId ?? null, head, png };
          if (tick + stepTicks >= until) break;
          w = v.step(stepTicks);
          tick = w.tick;
        }
        if (best) tiles[kind] = { ...best, frames, until, steps: rows.map((r) => [r.sinceStart, Math.round(r.travelMm * 10) / 10]) };
      }
      if (tiles.rest && tiles.tell && wanted.every((k) => tiles[k])) break;
      if (w.game.over) break;
    }
    const order = ["rest", "lean in", "lean back", "laugh", "tell"];
    const have = order.filter((k) => tiles[k]).map((k) => tiles[k]);
    const one = await Promise.all(have.map((t) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = t.png; })));
    const wPx = one[0].width, hPx = one[0].height, bar = 34;
    const c = document.createElement("canvas");
    c.width = have.length * wPx;
    c.height = hPx + bar;
    const g = c.getContext("2d");
    g.fillStyle = "#111";
    g.fillRect(0, 0, c.width, c.height);
    g.font = "20px monospace";
    have.forEach((t, i) => {
      g.drawImage(one[i], i * wPx, 0);
      g.fillStyle = "#eee";
      g.fillText(`${t.tile}: tick ${t.tick}, head ${t.travelMm >= 0 ? "+" : ""}${t.travelMm.toFixed(0)} mm to the table`, i * wPx + 10, hPx + 23);
    });
    return { endedAt: tick, over: w ? w.game.over : false, missing: order.filter((k) => !tiles[k]), view, tiles: have, strip: c.toDataURL("image/png") };
  }, { man, seed, limit, restTicks, tellTicks });
  const drawSeconds = seconds(started);
  const base = `${man.toLowerCase()}_lean_${name}_${tier}`;
  const out = join(outDir, `${base}_strip.png`);
  writeFileSync(out, pngOf(got.strip));
  for (const t of got.tiles) writeFileSync(join(outDir, `${base}_${t.tile.replace(/ /g, "-")}.png`), pngOf(t.png));
  const numbers = { ...got, strip: undefined, tiles: got.tiles.map(({ png, ...rest }) => rest) };
  writeFileSync(join(outDir, `${base}_strip.json`), JSON.stringify({ man, name, seed, tier, preset: "night.first", restTicks, tellTicks, tile: { width, height }, ...numbers }, null, 1) + "\n");
  const men = await page.evaluate(() => { const o = {}; for (const [n, v] of Object.entries(window.vrPoker.info().men ?? {})) o[n] = v; return o; });
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `${man}'s rest, lean in, lean back, laugh and tell from the seat, ${tier} tier (${name})`, tier, samples: info.samples, format: { width, height }, seed, preset: "night.first", loadSeconds, drawSeconds, men });
  console.log(`${relative(root, out)}: ${man}, ${got.tiles.length} tiles, night played to tick ${got.endedAt}, ${drawSeconds.toFixed(1)} s; commit ${commitAtStart}${got.missing.length ? `; NOT FOUND: ${got.missing.join(", ")}` : ""}`);
  for (const t of got.tiles) console.log(`  ${t.tile}: tick ${t.tick} (+${t.sinceStart}) ${t.action} v${t.variant}; head ${t.travelMm.toFixed(1)} mm toward the table, ${t.farMm.toFixed(1)} mm from its rest place; ${t.frames} frame(s) drawn`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
