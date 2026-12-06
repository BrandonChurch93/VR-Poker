// B1112 (2): is a fresh page byte-steady? Opens --pages fresh pages one after another on one frozen site; on each
// the take is made and loaded and each view is drawn --draws times; the sha256 of every drawing is kept, and the
// PNG of every drawing whose bytes are not those of the first page's same drawing (and the first page's own).
// So it says two things apart: whether the 1st, 2nd, 3rd drawing of one page differ (something late on the page)
// and whether the same drawing differs from page to page.
// --pick "room.v1:1785,1464;room.v2:365,1584": on the last page, what draws at a pixel: each shape of the game is
// hidden in turn, from the top of the tree down, and the path of names whose hiding changes that pixel is printed
// with what the shape is (instanced or not, its count, its material and whether its pictures are loaded).
// A reading: nothing is cut or changed in the game.
//   node <this> [--tier rough] [--size 3840x2160] [--preset hand.before-draw] [--frame 33] [--views room.v1,room.v2,room.v3]
//        [--pages 3] [--draws 3] [--pick "..."] --out dir
import { resolve, join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const preset = a.flag("preset", "hand.before-draw");
const frame = Number(a.flag("frame", "33"));
const views = a.flag("views", "room.v1,room.v2,room.v3").split(",").filter(Boolean);
const pages = Number(a.flag("pages", "3"));
const draws = Number(a.flag("draws", "3"));
const picks = a.flag("pick", "").split(";").filter(Boolean).map((s) => { const [view, xy] = s.split(":"); const [x, y] = xy.split(",").map(Number); return { view, x, y }; });
const out = resolve(a.flag("out", "out/work/fresh"));
mkdirSync(out, { recursive: true });
const pngOf = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
const sha = (b) => createHash("sha256").update(b).digest("hex");
const rows = [];
const first = {};
for (let p = 1; p <= pages; p++) {
  const t0 = Date.now();
  const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
  try {
    await page.evaluate(async ({ seed, preset }) => {
      const v = window.vrPoker;
      const t = await v.makeTake({ preset, seed });
      await v.loadTake(t.text);
    }, { seed: cfg.seed, preset });
    for (let d = 1; d <= draws; d++) {
      for (const view of views) {
        const url = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
        const png = pngOf(url);
        const sum = sha(png);
        const key = `${view}.d${d}`;
        if (p === 1) first[key] = sum;
        const same = sum === first[key];
        if (p === 1 || !same) writeFileSync(join(out, `p${p}.${key}.png`), png);
        rows.push({ page: p, draw: d, view, sha256: sum, sameAsPage1: same, sameAsThisPagesDraw1: sum === rows.find((r) => r.page === p && r.view === view && r.draw === 1)?.sha256 || d === 1, seconds: Math.round((Date.now() - t0) / 1000) });
        console.log(JSON.stringify(rows[rows.length - 1]));
        writeFileSync(join(out, "rows.json"), JSON.stringify(rows, null, 1));
      }
    }
    if (p === pages) {
      for (const pick of picks) {
        const got = await page.evaluate(async ({ view, frame, x, y }) => {
          const v = window.vrPoker;
          let scene = window.vrPokerWorld.lights.group;
          while (scene.parent) scene = scene.parent;
          const game = scene.getObjectByName("the game");
          const px = async () => {
            const url = v.still(view, frame);
            const img = new Image();
            await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
            const c = document.createElement("canvas"); c.width = 3; c.height = 3;
            const g = c.getContext("2d"); g.drawImage(img, x - 1, y - 1, 3, 3, 0, 0, 3, 3);
            return Array.from(g.getImageData(1, 1, 1, 1).data.slice(0, 3));
          };
          const ref = await px();
          const path = [];
          let at = game;
          for (;;) {
            let found = null;
            for (const c of at.children) {
              if (!c.visible) continue;
              c.visible = false;
              const now = await px();
              c.visible = true;
              if (now.some((n, i) => n !== ref[i])) { found = { c, now }; break; }
            }
            if (!found) break;
            const c = found.c;
            const m = Array.isArray(c.material) ? c.material[0] : c.material;
            const pic = (t) => (t ? { name: t.name || null, loaded: !!(t.image && (t.image.width || t.image.data)), size: t.image ? [t.image.width, t.image.height] : null } : null);
            path.push({ name: c.name || "(no name)", type: c.type, instanced: !!c.isInstancedMesh, count: c.count ?? null, children: c.children.length, pixelWithItHidden: found.now,
              material: m ? { name: m.name || null, type: m.type, alphaTest: m.alphaTest, transparent: m.transparent, map: pic(m.map), alphaMap: pic(m.alphaMap), normalMap: pic(m.normalMap) } : null });
            at = c;
          }
          return { pixel: ref, path };
        }, { view: pick.view, frame, x: pick.x, y: pick.y });
        console.log(JSON.stringify({ pick, ...got }));
        writeFileSync(join(out, `pick.${pick.view}.${pick.x}.${pick.y}.json`), JSON.stringify({ pick, ...got }, null, 1));
      }
    }
  } finally { await close(); }
}
