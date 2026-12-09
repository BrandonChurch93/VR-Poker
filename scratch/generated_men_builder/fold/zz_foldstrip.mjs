// SCRATCH TOOL, never committed (the lead's B4341 (3), (4), (5)): one man over a row whose first tick is KNOWN
// (`--since`), from the seat's eye, tiles at the ticks `--offs` (counted from the row's first tick; +0 is its first),
// every strip on ONE aim (`--aim x,y,z`; if not given, the head's mount on the tick before the row, `--down` m lower:
// printed, to be given to the other strips). `--trace 1`: on EVERY tick from the first tile to the last the page
// draws and the head's bone, the chest's bone, the holds and every weight of the face are read (JSON beside the png).
// `--hide x0,y0,x1,y1,tile`: on that tile (0-based) the things of the scene are hidden one by one, level by level,
// and the ones whose hiding changes the patch of the tile are named (which draw writes those pixels).
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const man = a.flag("man", "Vince");
const rowId = a.flag("row", "D2.r04");
const since = Number(a.flag("since", "0"));
const offs = a.flag("offs", "0,4,8,12,16,20,24,28,32").split(",").map(Number);
const aimAsked = a.flag("aim", "") ? a.flag("aim", "").split(",").map(Number) : null;
const eyeAsked = a.flag("eye", "") ? a.flag("eye", "").split(",").map(Number) : null;
const seed = Number(a.flag("seed", "1987"));
const tier = a.flag("tier", "film");
const fov = Number(a.flag("fov", "40"));
const down = Number(a.flag("down", "0.22"));
const trace = a.flag("trace", "0") === "1";
const hide = a.flag("hide", "") ? a.flag("hide", "").split(",").map(Number) : null;
const tag = a.flag("tag", "");
const preset = a.flag("preset", "night.first");
const width = Number(a.flag("w", "480"));
const height = Number(a.flag("h", "540"));
const outDir = join(root, "out", "work", "men_pace");
mkdirSync(outDir, { recursive: true });
if (!(since > 0)) throw new Error("--since <the row's first tick> is needed");
const opened = now();
const { page, close } = await openPage({ width, height, tier, seed, query: { preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const started = now();
  const got = await page.evaluate(async ({ man, seed, since, offs, aimAsked, eyeAsked, fov, down, trace, hide, rowId, preset }) => {
    const v = window.vrPoker;
    v.reset(seed, preset);
    await v.ready;
    v.setAutoplay(true);
    v.setCaptions(false);
    let at = v.state().tick;
    const to = (want) => { while (at < want) { const n = Math.min(500, want - at); v.step(n); at += n; } };
    to(since - 1);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const V3 = scene.position.constructor;
    const lower = man.toLowerCase();
    const built = scene.getObjectByName(`${lower}.built`);
    const mount = scene.getObjectByName(`${lower}_head_mount`);
    if (!built || !mount) throw new Error(`${lower}.built or ${lower}_head_mount is not in the scene`);
    let cam = null, spy = null;
    built.traverse((o) => { if (!spy && o.isSkinnedMesh && o.visible) spy = o; });
    const before = spy.onBeforeRender, culled = spy.frustumCulled;
    spy.frustumCulled = false;
    spy.onBeforeRender = (_r, _s, camera) => { cam = { place: camera.getWorldPosition(new V3()).toArray(), fov: camera.fov }; };
    v.setCamera(null);
    v.still("room.v1");
    spy.onBeforeRender = before;
    spy.frustumCulled = culled;
    const eye = eyeAsked ?? cam.place;
    const head = mount.getWorldPosition(new V3()).toArray();
    const aim = aimAsked ?? [head[0], head[1] - down, head[2]];
    const bone = (n) => { let b = null; built.traverse((o) => { if (!b && o.name === n) b = o; }); return b; };
    const B = { head: bone("head"), neck: bone("neck"), chest: bone("chest") };
    const DEG = 180 / Math.PI;
    const elev = (o) => { if (!o) return null; const e = o.matrixWorld.elements; return Math.asin(e[9] / Math.hypot(e[8], e[9], e[10])) * DEG; };
    const yaw = (o) => { if (!o) return null; const e = o.matrixWorld.elements; return Math.atan2(e[8], e[10]) * DEG; };
    const place = (o) => (o ? o.getWorldPosition(new V3()).toArray() : null);
    const weights = () => {
      const out = {};
      const seen = new Set();
      for (const top of [built, mount]) top.traverse((o) => {
        if (seen.has(o) || !o.morphTargetDictionary || !o.morphTargetInfluences) return;
        seen.add(o);
        for (const [n, i] of Object.entries(o.morphTargetDictionary)) out[`${o.name}.${n}`] = Number(o.morphTargetInfluences[i].toFixed(4));
      });
      return out;
    };
    const read = () => {
      const s = v.state().men[man];
      return { tick: at, off: at - since, action: s.action, actionSince: s.actionSince, actionUntil: s.actionUntil, line: s.lineId, lineSince: s.lineSince,
        headElev: elev(B.head), headYaw: yaw(B.head), headAt: place(B.head), chestElev: elev(B.chest), chestAt: place(B.chest), mountAt: place(mount), mountElev: elev(mount),
        holdR: place(scene.getObjectByName(`${lower}_hold_R`)), holdL: place(scene.getObjectByName(`${lower}_hold_L`)), w: weights() };
    };
    const img = (png) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = png; });
    const tiles = [], traced = [];
    let hidden = null;
    for (let i = 0; i < offs.length; i++) {
      const want = since + offs[i];
      if (trace && i > 0) while (at < want - 1) { v.step(1); at += 1; v.setCamera(eye, aim, fov); v.still("room.v1"); traced.push(read()); }
      to(want);
      v.setCamera(eye, aim, fov);
      const png = v.still("room.v1");
      const r = read();
      traced.push(r);
      tiles.push({ ...r, png });
      if (hide && hide[4] === i) {
        const [x0, y0, x1, y1] = hide;
        const cv = document.createElement("canvas");
        const patchOf = async (p) => { const im = await img(p); cv.width = im.width; cv.height = im.height; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1).data; };
        const base = await patchOf(png);
        const diffOf = (d) => { let s = 0, m = 0; for (let k = 0; k < d.length; k += 4) { const e = Math.abs(d[k] - base[k]) + Math.abs(d[k + 1] - base[k + 1]) + Math.abs(d[k + 2] - base[k + 2]); s += e; if (e > m) m = e; } return { mean: s / (d.length / 4) / 3, most: m / 3 }; };
        let rgb = [0, 0, 0], top = [0, 0, 0], topSum = -1;
        for (let k = 0; k < base.length; k += 4) { rgb[0] += base[k]; rgb[1] += base[k + 1]; rgb[2] += base[k + 2]; const sum = base[k] + base[k + 1] + base[k + 2]; if (sum > topSum) { topSum = sum; top = [base[k], base[k + 1], base[k + 2]]; } }
        rgb = rgb.map((x) => Math.round(x / (base.length / 4)));
        // the patch and its surround, 8 times larger, for the builder's own look
        const zoomOf = async (p) => { const im = await img(p); const z = document.createElement("canvas"); const m = 44; z.width = (x1 - x0 + 1 + 2 * m) * 6; z.height = (y1 - y0 + 1 + 2 * m) * 6; const g = z.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(im, x0 - m, y0 - m, x1 - x0 + 1 + 2 * m, y1 - y0 + 1 + 2 * m, 0, 0, z.width, z.height); g.strokeStyle = "#0f0"; g.strokeRect(m * 6 - 1, m * 6 - 1, (x1 - x0 + 1) * 6 + 2, (y1 - y0 + 1) * 6 + 2); return z.toDataURL("image/png"); };
        let stills = 0;
        const again = diffOf(await patchOf(v.still("room.v1")));
        const found = [];
        const pathOf = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join(" / "); };
        const say = (o, d) => ({ path: pathOf(o), type: o.type, light: !!o.isLight, mean: Number(d.mean.toFixed(2)), most: Number(d.most.toFixed(1)), material: o.material ? [].concat(o.material).map((m) => `${m.name || "(no name)"} [${m.type}${m.transparent ? ", transparent" : ""}${m.side === 2 ? ", two sides" : ""}]`).join("; ") : null, vertices: o.geometry?.attributes?.position?.count ?? null, children: o.children.length });
        const down1 = async (node, depth) => {
          const hits = [];
          for (const c of node.children.slice()) {
            if (!c.visible || stills > 900) continue;
            c.visible = false;
            const d = diffOf(await patchOf(v.still("room.v1")));
            stills += 1;
            c.visible = true;
            if (d.most > 6) hits.push([c, d]);
          }
          for (const [c, d] of hits) {
            found.push({ depth, ...say(c, d) });
            if (c.children.length && depth < 14) await down1(c, depth + 1);
          }
        };
        await down1(scene, 0);
        const zoom = await zoomOf(v.still("room.v1"));
        hidden = { tile: i, tick: at, box: [x0, y0, x1, y1], patchMeanRgb: rgb, patchBrightestRgb: top, sameStillAgain: again, stills, found, zoom };
      }
    }
    v.setCamera(null);
    const one = await Promise.all(tiles.map((t) => img(t.png)));
    const w = one[0].width, h = one[0].height, bar = 34;
    const c = document.createElement("canvas");
    c.width = tiles.length * w;
    c.height = h + bar;
    const g = c.getContext("2d");
    g.fillStyle = "#111";
    g.fillRect(0, 0, c.width, c.height);
    g.font = "20px monospace";
    tiles.forEach((t, i) => { g.drawImage(one[i], i * w, 0); g.fillStyle = "#eee"; g.fillText(`+${t.off}  tick ${t.tick}  ${t.action}`, i * w + 10, h + 23); });
    return { eye, aim, fov, headAtBefore: head, tiles: tiles.map(({ png, w: _w, ...rest }) => rest), traced, hidden, strip: c.toDataURL("image/png") };
  }, { man, seed, since, offs, aimAsked, eyeAsked, fov, down, trace, hide, rowId, preset });
  const drawSeconds = seconds(started);
  const name = `${man.toLowerCase()}_row-${rowId}_${tier}_strip3${tag ? `_${tag}` : ""}`;
  const out = join(outDir, `${name}.png`);
  writeFileSync(out, pngOf(got.strip));
  const { strip, hidden, traced, ...numbers } = got;
  if (hidden) { writeFileSync(join(outDir, `${name}.zoom.png`), pngOf(hidden.zoom)); delete hidden.zoom; }
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify({ man, row: rowId, since, offs, seed, tier, preset, tile: { width, height }, found: { since }, loadSeconds, drawSeconds, ...numbers, hidden }, null, 1) + "\n");
  if (trace) writeFileSync(join(outDir, `${name}.trace.json`), JSON.stringify(traced) + "\n");
  console.log(`${relative(root, out)}: ${man} row ${rowId} since ${since}, tiles at +${offs.join(", +")}; eye ${got.eye.map((x) => x.toFixed(4)).join(",")}; aim ${got.aim.map((x) => x.toFixed(4)).join(",")}; fov ${got.fov}; load ${loadSeconds.toFixed(1)} s, draw ${drawSeconds.toFixed(1)} s`);
  for (const t of got.tiles) console.log(`  tick ${t.tick} (+${t.off}): ${t.action} (${t.actionSince} to ${t.actionUntil}) line ${t.line} since ${t.lineSince}; head elev ${t.headElev?.toFixed(2)} yaw ${t.headYaw?.toFixed(2)} y ${t.headAt ? (t.headAt[1] * 1000).toFixed(1) : "-"} mm; chest y ${t.chestAt ? (t.chestAt[1] * 1000).toFixed(1) : "-"} mm; hold R ${t.holdR ? t.holdR.map((x) => x.toFixed(3)).join(", ") : "-"}; hold L ${t.holdL ? t.holdL.map((x) => x.toFixed(3)).join(", ") : "-"}`);
  if (hidden) {
    console.log(`  HIDE on tile ${hidden.tile} (tick ${hidden.tick}), box ${hidden.box.join(",")}: patch mean rgb ${hidden.patchMeanRgb.join(",")}, brightest ${hidden.patchBrightestRgb.join(",")}; the same still drawn again differs by ${hidden.sameStillAgain.most.toFixed(1)} at the most; ${hidden.stills} stills`);
    for (const f of hidden.found) console.log(`    ${"  ".repeat(f.depth)}${f.path} [${f.type}${f.light ? ", light" : ""}] most ${f.most} mean ${f.mean}${f.material ? `; material ${f.material}` : ""}${f.vertices ? `; ${f.vertices} vertices` : ""}`);
  }
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
