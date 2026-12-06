// B1045 (2): the heads out of the lamp's pass. For each frame asked, the seat's view is drawn twice in the page:
// with castShadow off on every casting shape under a man's head mount (sal_head_mount, vince_head_mount,
// donnie_head_mount), and as it stands. The two pictures are the page's own PNGs; where their bytes are the same
// no pixel differs; where they are not, both are written (<out>/f<frame>.off.png and .on.png) for far_diff.py.
// One JSON line a frame is appended to <out>/rows.jsonl as it is drawn, so a run can be read while it goes and
// taken up again (--from). A reading: nothing is cut or changed in the game.
// --not <regex>: a node under a mount whose name matches is left as it is, with all under it (Sal's cigar is a node
// of his head file and is not his head: --not "^cigar"). Each row says the names of the shapes switched.
//   node <this> [--tier rough] [--preset hand.whole] [--frames 0:3420:10 | 33,260] [--size 3840x2160] [--view room.v1] [--not regex] --out dir
import { resolve, join } from "node:path";
import { writeFileSync, appendFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const spec = a.flag("frames", "0:3420:10");
const frames = spec.includes(":") ? (() => { const [f, t, s] = spec.split(":").map(Number); const o = []; for (let i = f; i <= t; i += s) o.push(i); return o; })() : spec.split(",").map(Number);
const not = a.flag("not", "");
// --only <regex>: of the casting shapes under a mount, only those whose own name matches are switched (place 2's
// own rule is --only "^(head|eyeball_[LR](_\d+)?)$"). --query "headsCast=1": more of the page's address, for a tree
// that holds place 2 (there the heads cast only when asked back).
const only = a.flag("only", "");
const more = Object.fromEntries(a.flag("query", "").split("&").filter(Boolean).map((kv) => kv.split("=")));
const out = resolve(a.flag("out", "out/work/ledger/heads"));
mkdirSync(out, { recursive: true });
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset, ...more } });
const pngOf = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
try {
  const first = await page.evaluate(async ({ seed, PRESET }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still("room.v1", 0);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    window.__lh = { game: scene.getObjectByName("the game") };
    return { frames: v.info().take.frames };
  }, { seed: cfg.seed, PRESET: preset });
  console.log(`${tier} ${width}x${height} ${preset} (${first.frames} frames), view ${view}: ${frames.length} frames asked`);
  let differ = 0;
  for (const f of frames) {
    if (f > first.frames - 1) break;
    const t0 = Date.now();
    const got = await page.evaluate(async ({ f, view, not, only }) => {
      const v = window.vrPoker;
      const heads = [];
      // The shapes are found again at each frame: a head or what hangs under its mount may be swapped by the game.
      const walk = (o, under) => {
        if (under && not && new RegExp(not).test(o.name)) return;
        const u = under || /^(sal|vince|donnie)_head_mount$/.test(o.name);
        if (u && (o.isMesh || o.isPoints || o.isLine) && o.castShadow && (!only || new RegExp(only).test(o.name))) heads.push(o);
        for (const c of o.children) walk(c, u);
      };
      walk(window.__lh.game, false);
      v.still(view, f);
      for (const o of heads) o.castShadow = false;
      const off = v.still(view, f);
      const offCount = v.stats();
      for (const o of heads) o.castShadow = true;
      const on = v.still(view, f);
      const onCount = v.stats();
      const same = off === on;
      return { same, shapes: heads.length, names: heads.map((o) => o.name || (o.parent && o.parent.name) || "?"), off, on: same ? null : on, bytes: on.length,
        drawsOn: onCount.calls, trianglesOn: onCount.triangles, drawsOff: offCount.calls, trianglesOff: offCount.triangles };
    }, { f, view, not, only });
    // The sha256 of the picture with the heads out, kept for every frame: two tips' rows can then be set side by side.
    const offSha = createHash("sha256").update(pngOf(got.off)).digest("hex");
    if (!got.same) { differ++; writeFileSync(join(out, `f${f}.off.png`), pngOf(got.off)); writeFileSync(join(out, `f${f}.on.png`), pngOf(got.on)); }
    appendFileSync(join(out, "rows.jsonl"), JSON.stringify({ frame: f, sameBytes: got.same, headShapesThatCast: got.shapes, names: got.names.join(","), drawsOn: got.drawsOn, trianglesOn: got.trianglesOn, drawsOff: got.drawsOff, trianglesOff: got.trianglesOff, offSha256: offSha, ms: Date.now() - t0 }) + "\n");
  }
  console.log(`done: ${differ} frame(s) where the two pictures are not the same bytes`);
} finally { await close(); }
