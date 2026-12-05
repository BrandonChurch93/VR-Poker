#!/usr/bin/env node
// The rough frame's picture memory, whole and by owner (the lead's ruling B709, item 5 ii, Dec 5, 2026), against
// budgets.rough.textureMb. Run from the repository's root:
//   node pipeline/look/bench/table_pack/texmem.mjs [--out out/work/table_pack/texmem.json]
// Method, the same sum pack_rough.mjs makes of a file's pictures (the 76.25 MB): every picture counted once at
// width x height x 4 bytes, times 4/3 where it has smaller copies (mips). Here the pictures are read from the page:
// the rough tier draws the take's frame from the seat (view room.v1, preset hand.before-draw, frame 33) as
// drawlines.mjs does, and every shape under "the game" (drawn or hidden, said apart) gives the textures its
// materials hold: every property of a material that is a texture, and every uniform of a shader material that is
// one. A picture is one `texture.source`; two textures on one source are one picture. Bytes a pixel: 4, or 8 for
// half-float and 16 for float RGBA; a cube is six faces. The owner is drawlines.mjs's (room, table, Sal, Vince,
// Donnie, hands, shop, smoke, the page's words). A picture two owners hold is counted once in the whole and to the
// owner met first; it is listed. Apart from the shapes: the scene's environment and background, and each light's
// shadow map (a render target, not a picture from a file).
// NOT counted: a texture a shader holds only in a closure (no property, no uniform), the renderer's own targets
// (the frame, the bending pass), and what the GPU pads or compresses. It is a sum of sizes, not a reading of the GPU.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/texmem.json"));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const out = await page.evaluate(async ({ seed }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 33);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const OWNER = (path) => {
      const topName = path[0];
      const man = /^(sal|vince|donnie)\.built$/.exec(topName)?.[1];
      if (man) return man[0].toUpperCase() + man.slice(1);
      if (topName === "table") return "table";
      if (topName === "room.smoke-in-the-room") return "smoke";
      if (topName.startsWith("room.")) return "room";
      if (topName.startsWith("hands.")) return "hands";
      if (topName.startsWith("shop.")) return "shop";
      if (topName.startsWith("ui.")) return "the page's words";
      return `other (${topName})`;
    };
    const pictures = new Map();
    const textures = new Set(); // every texture object met (two on one source are one picture, yet two to the renderer's count)
    const sizeOf = (tex) => {
      const im = tex.image ?? {};
      const cube = !!tex.isCubeTexture || Array.isArray(im);
      const one = cube && Array.isArray(im) ? im[0] ?? {} : im;
      const w = one.width ?? one.videoWidth ?? 0, h = one.height ?? one.videoHeight ?? 0, d = one.depth ?? 1;
      const per = tex.type === 1015 ? 16 : tex.type === 1016 ? 8 : 4; // FloatType, HalfFloatType, else a byte a channel
      const mips = (tex.mipmaps && tex.mipmaps.length > 1) || (tex.generateMipmaps && tex.minFilter !== 1003 && tex.minFilter !== 1006);
      const bytes = w * h * d * per * (cube ? 6 : 1) * (mips ? 4 / 3 : 1);
      return { w, h, per, cube, mips: !!mips, bytes };
    };
    const note = (tex, owner, where, drawn) => {
      if (!tex || !tex.isTexture) return;
      if (drawn) textures.add(tex.uuid);
      const key = tex.source?.uuid ?? tex.uuid;
      const had = pictures.get(key);
      if (had) { had.owners.add(owner); had.uses++; had.drawn ||= drawn; return; }
      pictures.set(key, { name: tex.name || tex.image?.src?.split("/").pop()?.slice(0, 60) || "", where, owner, owners: new Set([owner]), uses: 1, drawn, target: !!tex.isRenderTargetTexture, ...sizeOf(tex) });
    };
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
        const owner = OWNER(p);
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const k of Object.keys(m)) note(m[k], owner, `${p.join("/")} ${m.name || m.type}.${k}`, here);
          if (m.uniforms) for (const [k, u] of Object.entries(m.uniforms)) note(u?.value, owner, `${p.join("/")} ${m.name || m.type} uniform ${k}`, here);
        }
      }
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    // What else the scene holds outside "the game" (its owner is then "outside the game (<its top name>)").
    const outside = (o, top, seen) => {
      if (o === game) return;
      const here = seen && o.visible;
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
        for (const m of [o.material].flat()) {
          if (!m) continue;
          for (const k of Object.keys(m)) note(m[k], `outside the game (${top})`, `${top}/${o.name} ${m.name || m.type}.${k}`, here);
          if (m.uniforms) for (const [k, u] of Object.entries(m.uniforms)) note(u?.value, `outside the game (${top})`, `${top}/${o.name} ${m.name || m.type} uniform ${k}`, here);
        }
      }
      for (const c of o.children) outside(c, top, here);
    };
    for (const c of scene.children) outside(c, c.name || `(${c.type})`, scene.visible);
    // The renderer's own count of textures it holds, taken from the renderer as it draws the frame once more.
    let held = null;
    let hooked = null;
    game.traverse((o) => { if (!hooked && o.isMesh && o.visible) hooked = o; });
    if (hooked) { const own = hooked.onBeforeRender; hooked.onBeforeRender = function (r, ...rest) { held = r.info.memory.textures; return own.call(this, r, ...rest); }; v.still("room.v1", 33); hooked.onBeforeRender = own; }
    note(scene.environment, "the frame's own", "scene.environment", true);
    note(scene.background, "the frame's own", "scene.background", true);
    scene.traverse((o) => { if (o.isLight && o.shadow?.map) note(o.shadow.map.texture, "the frame's own", `shadow map of ${o.name || o.type}`, true); if (o.isLight && o.map) note(o.map, "the frame's own", `light picture of ${o.name || o.type}`, true); });
    const list = [...pictures.values()].map((p) => ({ ...p, owners: [...p.owners] }));
    return { list, renderer: { textures: held }, textureObjectsOnDrawnShapes: textures.size, sceneChildren: scene.children.map((c) => c.name || `(${c.type})`) };
  }, { seed: cfg.seed });
  const MB = (b) => +(b / 1048576).toFixed(2);
  const owners = {};
  for (const p of out.list) { const o = (owners[p.owner] ??= { pictures: 0, bytes: 0, drawnBytes: 0 }); o.pictures++; o.bytes += p.bytes; if (p.drawn) o.drawnBytes += p.bytes; }
  const whole = out.list.reduce((n, p) => n + p.bytes, 0), drawn = out.list.reduce((n, p) => n + (p.drawn ? p.bytes : 0), 0);
  const result = {
    commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), budgetMb: cfg.budgets?.rough?.textureMb ?? null,
    wholeMb: MB(whole), heldByShapesDrawnInTheFrameMb: MB(drawn), pictures: out.list.length, rendererTextures: out.renderer.textures, textureObjectsOnDrawnShapes: out.textureObjectsOnDrawnShapes, sceneChildren: out.sceneChildren,
    byOwner: Object.entries(owners).map(([owner, o]) => ({ owner, pictures: o.pictures, mb: MB(o.bytes), drawnMb: MB(o.drawnBytes) })).sort((x, y) => y.mb - x.mb),
    shared: out.list.filter((p) => p.owners.length > 1).map((p) => ({ name: p.name, owners: p.owners, mb: MB(p.bytes) })),
    list: out.list.sort((x, y) => y.bytes - x.bytes).map((p) => ({ owner: p.owner, mb: MB(p.bytes), size: `${p.w}x${p.h}${p.cube ? " x6" : ""}`, bytesAPixel: p.per, mips: p.mips, drawn: p.drawn, target: p.target, uses: p.uses, name: p.name, where: p.where })),
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(result, null, 1) + "\n");
  console.log(`${result.commit}: ${result.pictures} pictures, ${result.wholeMb} MB of ${result.budgetMb} (held by shapes drawn in the frame: ${result.heldByShapesDrawnInTheFrameMb} MB); the renderer says ${result.rendererTextures} textures, ${result.textureObjectsOnDrawnShapes} texture objects met on drawn shapes`);
  for (const o of result.byOwner) console.log(`  ${String(o.mb).padStart(8)} MB  ${String(o.pictures).padStart(3)} pictures  ${o.owner}  (drawn ${o.drawnMb})`);
  for (const s of result.shared) console.log(`  shared: ${s.name} ${s.mb} MB by ${s.owners.join(", ")}`);
} finally {
  await close();
}
