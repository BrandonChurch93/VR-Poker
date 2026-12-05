#!/usr/bin/env node
// The memory of the pictures (textures) the page holds on one frame from the seat, by owner (the lead's ruling B682,
// item 3, Dec 5, 2026), against budgets.<tier>.textureMb of config/showcase.json.
//   node pipeline/look/bench/whole_game_join1/pictures.mjs [--tier rough|film] [--preset hand.before-draw --frame 33] [--top 15]
// Run from the repository's root. Nothing is cut or changed by it. It is a bench command: no part of `npm test`.
// Method: the page's own capture draws the take's frame from the seat (view room.v1), as drawlines.mjs does. Then
// every shape of the scene is walked, SEEN OR NOT (a picture is held whether or not its shape is drawn), and every
// picture a material names is counted ONCE by its source (two materials with one image are one picture), on the
// first owner met in this order: table, men (bodies and what they hold), heads (under <man>_head_mount), room,
// smoke, shop, words, hands, other. The owners are drawlines.mjs's own split, by the same names of shapes.
// "light" holds what no shape owns: every picture a material names as lightMap (the baked light), the scene's
// environment and background, and each light's shadow map with its depth.
// A picture's bytes are read from its size AS THE PAGE HOLDS IT (texture.image / source.data, after any load-time
// resize): width x height x layers x bytes a texel (channels by format, bytes by type), times 4/3 when it has
// mips (generateMipmaps with a mip filter, or more than one stored level). A compressed picture is the sum of the
// bytes of its stored levels. Given apart, because they are tables of numbers and not pictures, yet live in the
// same memory: each skinned shape's bone table and each shape's table of morph shapes (three.js keeps the latter
// inside the renderer; it is computed here by the renderer's own rule: one RGBA float texel for each of position,
// normal and colour that the shapes move, a vertex, a layer for each shape).
// NOT counted: the frame's own render targets (the anti-aliased buffers, the bending pass's copy of the frame).
// 1 MB here is 1,048,576 bytes. Writes out/work/whole_game_join1/pictures_<tier>.json and its .record.json.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, writeRecord } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const width = Number(a.flag("width", "1280"));
const height = Number(a.flag("height", "720"));
const preset = a.flag("preset", "hand.before-draw");
const frame = Number(a.flag("frame", "33"));
const top = Math.max(1, Math.round(Number(a.flag("top", "15"))));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, PRESET, FRAME, VIEW }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still(VIEW, FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const ORDER = ["table", "men", "heads", "room", "smoke", "shop", "words", "hands", "other", "light"];
    const OWNER = (path) => {
      const [topName] = path;
      const whole = path.join("/");
      if (/^(sal|vince|donnie)\.built$/.test(topName ?? "")) return /head_mount|standin_head/.test(whole) ? "heads" : "men";
      if (topName === "table") return "table";
      if (topName === "room.smoke-in-the-room") return "smoke";
      if ((topName ?? "").startsWith("room.")) return "room";
      if ((topName ?? "").startsWith("hands.")) return "hands";
      if ((topName ?? "").startsWith("shop.")) return "shop";
      if ((topName ?? "").startsWith("ui.")) return "words";
      return "other";
    };
    const CHANNELS = { 1028: 1, 1029: 1, 1030: 2, 1031: 2, 1024: 1, 1025: 2, 1021: 1, 1026: 1, 1027: 1 };
    const BYTES = { 1009: 1, 1010: 1, 1011: 2, 1012: 2, 1013: 4, 1014: 4, 1015: 4, 1016: 2, 1017: 2, 1018: 2, 1020: 4 };
    const sizeOf = (tex) => {
      const img = tex.isCubeTexture ? (tex.image?.[0] ?? tex.source?.data?.[0]) : (tex.image ?? tex.source?.data);
      const w = img?.width ?? img?.videoWidth ?? 0;
      const h = img?.height ?? img?.videoHeight ?? 0;
      const layers = (img?.depth ?? 1) * (tex.isCubeTexture ? 6 : 1);
      const stored = Array.isArray(tex.mipmaps) ? tex.mipmaps.length : 0;
      if (tex.isCompressedTexture) {
        const levels = (tex.mipmaps ?? []).map((m) => m?.data?.byteLength ?? 0);
        return { w, h, layers, compressed: true, mips: stored > 1, bytes: levels.reduce((n, b) => n + b, 0), unknown: levels.length === 0 || levels.some((b) => b === 0) };
      }
      const depthFormat = tex.format === 1026 || tex.format === 1027;
      const texel = depthFormat ? 4 : (CHANNELS[tex.format] ?? 4) * (BYTES[tex.type] ?? 1);
      const mipFilter = tex.minFilter !== 1003 && tex.minFilter !== 1006;
      const mips = stored > 1 || (tex.generateMipmaps && mipFilter);
      return { w, h, layers, compressed: false, mips, bytes: Math.round(w * h * layers * texel * (mips ? 4 / 3 : 1)), unknown: w === 0 || h === 0 };
    };
    const pictures = new Map();
    const tables = [];
    const seenGeometry = new Set();
    const put = (tex, owner, how, shape, seen) => {
      if (!tex || !tex.isTexture) return;
      const key = tex.source?.uuid ?? tex.uuid;
      const had = pictures.get(key);
      if (had) {
        if (!had.owners.includes(owner)) had.owners.push(owner);
        had.uses += 1;
        had.seen = had.seen || seen;
        if (ORDER.indexOf(owner) < ORDER.indexOf(had.owner)) had.owner = owner;
        return;
      }
      pictures.set(key, { owner, owners: [owner], as: how, shape, name: tex.name || "", uses: 1, seen, ...sizeOf(tex) });
    };
    const walk = (o, path, seen, inGame) => {
      const here = seen && o.visible;
      const p = o === game ? [] : [...path, o.name || `(${o.type})`];
      const within = inGame || o === game;
      const owner = within && o !== game ? OWNER(p) : "other";
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const [k, val] of Object.entries(m)) {
            if (val && val.isTexture) put(val, k === "lightMap" ? "light" : owner, k, p.join("/"), here);
          }
          for (const [k, u] of Object.entries(m.uniforms ?? {})) {
            if (u && u.value && u.value.isTexture) put(u.value, owner, `uniform ${k}`, p.join("/"), here);
          }
        }
        if (o.isSkinnedMesh && o.skeleton?.boneTexture) {
          const s = sizeOf(o.skeleton.boneTexture);
          const key = o.skeleton.boneTexture.uuid;
          if (!seenGeometry.has(key)) {
            seenGeometry.add(key);
            tables.push({ owner, what: "bones", shape: p.join("/"), w: s.w, h: s.h, layers: 1, bytes: s.bytes });
          }
        }
        const g = o.geometry;
        const morph = g?.morphAttributes;
        const shapesN = morph ? Math.max(0, ...Object.values(morph).map((list) => list.length)) : 0;
        if (g && shapesN > 0 && !seenGeometry.has(g.uuid)) {
          seenGeometry.add(g.uuid);
          const kinds = (morph.position ? 1 : 0) + (morph.normal ? 1 : 0) + (morph.color ? 1 : 0);
          const verts = g.attributes.position.count;
          let w = verts * kinds;
          let h = 1;
          const max = 16384;
          if (w > max) {
            h = Math.ceil(w / max);
            w = max;
          }
          tables.push({ owner, what: "morph shapes", shape: p.join("/"), w, h, layers: shapesN, bytes: w * h * shapesN * 16 });
        }
      }
      if (o.isLight && o.shadow?.map) {
        const map = o.shadow.map;
        const s = sizeOf(map.texture);
        pictures.set(`shadow ${o.uuid}`, { owner: "light", owners: ["light"], as: "shadow map", shape: p.join("/") || o.name, name: o.name || "", uses: 1, seen: true, ...s, w: map.width, h: map.height, bytes: Math.round(map.width * map.height * ((CHANNELS[map.texture.format] ?? 4) * (BYTES[map.texture.type] ?? 1))), unknown: false });
        if (map.depthBuffer) pictures.set(`shadow depth ${o.uuid}`, { owner: "light", owners: ["light"], as: "shadow map's depth", shape: p.join("/") || o.name, name: o.name || "", uses: 1, seen: true, w: map.width, h: map.height, layers: 1, compressed: false, mips: false, bytes: map.width * map.height * 4, unknown: false });
      }
      for (const c of o.children) walk(c, p, here, within);
    };
    walk(scene, [], true, false);
    put(scene.environment, "light", "the scene's environment", "(scene)", true);
    if (scene.background && scene.background.isTexture) put(scene.background, "light", "the scene's background", "(scene)", true);
    const st = v.stats();
    return { pictures: [...pictures.values()], tables, rendererTextures: st.textures ?? null, info: { samples: v.info().samples } };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame, VIEW: "room.v1" });
  const MB = (b) => Math.round((b / 1048576) * 100) / 100;
  const ORDER = ["table", "men", "heads", "room", "smoke", "light", "shop", "words", "hands", "other"];
  const byOwner = ORDER.map((owner) => {
    const mine = out.pictures.filter((p) => p.owner === owner);
    const tabs = out.tables.filter((p) => p.owner === owner);
    return {
      owner,
      pictures: mine.length,
      bytes: mine.reduce((n, p) => n + p.bytes, 0),
      mb: MB(mine.reduce((n, p) => n + p.bytes, 0)),
      mbOnShapesNotSeenInTheFrame: MB(mine.filter((p) => !p.seen).reduce((n, p) => n + p.bytes, 0)),
      alsoNamedByAnotherOwner: mine.filter((p) => p.owners.length > 1).length,
      sizeUnknown: mine.filter((p) => p.unknown).length,
      tables: tabs.length,
      tablesMb: MB(tabs.reduce((n, p) => n + p.bytes, 0)),
    };
  });
  const sum = out.pictures.reduce((n, p) => n + p.bytes, 0);
  const sumTables = out.tables.reduce((n, p) => n + p.bytes, 0);
  const budget = cfg.budgets?.[tier]?.textureMb ?? null;
  out.pictures.sort((x, y) => y.bytes - x.bytes);
  const result = {
    tier, preset, frame, view: "room.v1", budgetMb: budget,
    sumMb: MB(sum), sumOfTablesMb: MB(sumTables), sumWithTablesMb: MB(sum + sumTables),
    picturesCounted: out.pictures.length, tablesCounted: out.tables.length, texturesTheRendererSaysItHolds: out.rendererTextures,
    byOwner, largest: out.pictures.slice(0, 40).map((p) => ({ ...p, mb: MB(p.bytes) })), tables: out.tables.map((p) => ({ ...p, mb: MB(p.bytes) })), pictures: out.pictures,
  };
  const file = join(outDir, `pictures_${tier}${preset === "hand.before-draw" && frame === 33 ? "" : `_${preset}_${frame}`}.json`);
  writeFileSync(file, JSON.stringify(result, null, 1) + "\n");
  writeRecord(file, { commit: fullCommit(), what: "whole-game join: the memory of the pictures the page holds on one frame from the seat, by owner", tier, format: { width, height }, seed: cfg.seed, view: "room.v1", preset, frame, samples: out.info.samples });
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${tier} ${width}x${height}, ${preset} frame ${frame}: ${result.picturesCounted} pictures, ${result.sumMb} MB${budget === null ? "" : ` of ${budget} (${result.sumMb > budget ? "OVER" : "within"})`}; the tables of numbers apart: ${result.tablesCounted}, ${result.sumOfTablesMb} MB; both ${result.sumWithTablesMb} MB. The renderer says it holds ${result.texturesTheRendererSaysItHolds} textures.`);
  console.log(`${pad("owner", 8)}${pad("pictures", 10)}${pad("MB", 10)}${pad("not seen", 10)}${pad("shared", 8)}${pad("unknown", 9)}${pad("tables", 8)}tables MB`);
  for (const o of byOwner) console.log(`${pad(o.owner, 8)}${pad(o.pictures, 10)}${pad(o.mb, 10)}${pad(o.mbOnShapesNotSeenInTheFrame, 10)}${pad(o.alsoNamedByAnotherOwner, 8)}${pad(o.sizeUnknown, 9)}${pad(o.tables, 8)}${o.tablesMb}`);
  console.log(`the largest ${Math.min(top, result.largest.length)}:`);
  for (const p of result.largest.slice(0, top)) console.log(`${pad(p.mb, 8)}${pad(`${p.w}x${p.h}${p.layers > 1 ? `x${p.layers}` : ""}`, 14)}${pad(p.compressed ? "compressed" : p.mips ? "mips" : "no mips", 12)}${pad(p.owner, 8)}${pad(p.as, 22)}${p.shape.slice(0, 80)}`);
  console.log(`wrote ${file}`);
} finally {
  await close();
}
