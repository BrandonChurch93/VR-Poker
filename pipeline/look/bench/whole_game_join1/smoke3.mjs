#!/usr/bin/env node
// The smoke three ways (the lead's ruling B449, 3): the whole frame, film tier, room.v1, take
// hand.before-draw, frame 33, the lamp on.
//
//   node pipeline/look/bench/whole_game_join1/smoke3.mjs --draw join            (a) the tree as it is
//   node pipeline/look/bench/whole_game_join1/smoke3.mjs --draw none            (c) the same tree, the group
//        room.smoke-in-the-room left out of the drawing by its shapes' layers (layers.mask = 0)
//   node pipeline/look/bench/whole_game_join1/smoke3.mjs --draw trial --changed "smoke.sheet.density 0.058 to 0.03; ..."
//        (b) a tree whose config/look.json was changed by hand for the trial and NOT committed: the record
//        then names the commit with "+changes" and the keys given in --changed. Asked for so by the lead.
//   node pipeline/look/bench/whole_game_join1/smoke3.mjs --row --approved /tmp/approved [--trial trial]
//        the row: join, trial, none, then the copy of the approved V1, left to right, each at 1360x765,
//        with the numbers under each and nothing else written. The numbers are of the pictures at
//        2720x1530: the mean luma (0.2126 R + 0.7152 G + 0.0722 B of the 8-bit picture) of the whole frame
//        and of the box x 161-1105, y 0-555 of a 1280x720 frame scaled to this size (x 342-2348, y 0-1179).
//
// Pictures go to out/work/whole_game_join1/smoke3_<draw>_film.png with a .record.json.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const W = 2720;
const H = 1530;
const BOX = { x0: Math.round((161 * W) / 1280), x1: Math.round((1105 * W) / 1280), y0: 0, y1: Math.round((555 * H) / 720) };

if (a.has("row")) {
  const approvedDir = resolve(a.flag("approved", "/tmp/approved"));
  if (approvedDir.startsWith(resolve(root, "references", "approved"))) throw new Error("Give copies of the approved pictures, outside references/approved/.");
  const manifest = Object.fromEntries(readFileSync(join(approvedDir, "MANIFEST.sha256"), "utf8").split("\n").filter(Boolean).map((l) => [l.slice(66), l.slice(0, 64)]));
  const v1 = join(approvedDir, "R4_V1.png");
  if (manifest["VR Poker - R4 V1 - 2720x1530.png"] !== sha256(v1)) throw new Error("R4_V1.png is not a copy of the approved V1: its hash is not the manifest's.");
  const trial = a.flag("trial", "trial");
  const files = [join(outDir, "smoke3_join_film.png"), join(outDir, `smoke3_${trial}_film.png`), join(outDir, "smoke3_none_film.png"), v1];
  const out = join(outDir, `smoke3_row_${trial}_film.jpg`);
  const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
files = json.loads(sys.argv[1]); out = sys.argv[2]; box = json.loads(sys.argv[3])
W, H, w, h, band = ${W}, ${H}, 1360, 765, 64
def mean_luma(im, crop=None):
    im = im.convert("RGB")
    if crop: im = im.crop(crop)
    hist = im.histogram()
    n = im.size[0] * im.size[1]
    m = [sum(i * c for i, c in enumerate(hist[k * 256:(k + 1) * 256])) / n for k in range(3)]
    return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]
row = Image.new("RGB", (w * len(files), h + band), (0, 0, 0))
draw = ImageDraw.Draw(row)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 26)
except Exception: font = ImageFont.load_default()
nums = []
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB")
    if im.size != (W, H): im = im.resize((W, H), Image.LANCZOS)
    whole = mean_luma(im); inbox = mean_luma(im, (box["x0"], box["y0"], box["x1"], box["y1"]))
    nums.append({"wholeFrameMeanLuma": round(whole, 2), "boxMeanLuma": round(inbox, 2)})
    row.paste(im.resize((w, h), Image.LANCZOS), (i * w, 0))
    draw.text((i * w + 16, h + 16), "whole frame %.2f    box %.2f" % (whole, inbox), fill=(255, 255, 255), font=font)
row.save(out, quality=93, subsampling=0)
print(json.dumps(nums))
`;
  const nums = JSON.parse(execFileSync("python3", ["-c", py, JSON.stringify(files), out, JSON.stringify(BOX)], { encoding: "utf8" }));
  const rec = (f) => JSON.parse(readFileSync(f + ".record.json", "utf8"));
  writeRecord(out, {
    commit: fullCommit(),
    what: "the smoke three ways and the approved V1, one row, each at 1360x765: left to right the join as it is, the trial, no smoke, the copy of the approved V1; under each the mean luma of the whole frame and of the box, measured at 2720x1530",
    box: { ...BOX, of: "x 161-1105, y 0-555 of a 1280x720 frame, scaled to 2720x1530" },
    luma: "0.2126 R + 0.7152 G + 0.0722 B of the 8-bit picture",
    pictures: files.map((f, i) => ({ file: i < 3 ? relative(root, f) : "a copy of references/approved/VR Poker - R4 V1 - 2720x1530.png", sha256: sha256(f), ...(i < 3 ? { commit: rec(f).commit, changedKeys: rec(f).changedKeys ?? null, smokeLeftOut: rec(f).smokeLeftOut ?? null } : {}), ...nums[i] })),
    sha256: sha256(out),
  });
  console.log(relative(root, out));
  for (const [i, n] of nums.entries()) console.log(`  ${["join", trial, "none", "V1"][i]}: whole frame ${n.wholeFrameMeanLuma}, box ${n.boxMeanLuma}`);
  process.exit(0);
}

const drawName = a.flag("draw", "join");
const cfg = config();
const SEED = cfg.seed;
const HAND = "hand.before-draw";
const FRAME = 33;
const opened = now();
const { page, close, consoleLines } = await openPage({ width: W, height: H, tier: "film", seed: SEED, query: { preset: HAND } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const takeSha256 = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset: HAND, seed: SEED });
  let smokeLeftOut = null;
  if (drawName === "none") {
    smokeLeftOut = await page.evaluate(({ frame }) => {
      window.vrPoker.still("room.v1", frame);
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const smoke = scene.getObjectByName("room.smoke-in-the-room");
      const names = [];
      smoke.traverse((o) => {
        if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
        names.push(o.name || o.type);
        o.layers.mask = 0;
      });
      return names;
    }, { frame: FRAME });
  }
  const lamp = await page.evaluate(() => window.vrPoker.state?.().room?.lamp ?? null).catch(() => null);
  const started = now();
  const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
  const drawSeconds = seconds(started);
  const stats = await page.evaluate(() => window.vrPoker.stats());
  const out = join(outDir, `smoke3_${drawName}_film.png`);
  writeFileSync(out, pngOf(dataUrl));
  const look = JSON.parse(readFileSync(join(root, "config", "look.json"), "utf8")).smoke;
  writeRecord(out, {
    commit: fullCommit(),
    what: `the smoke three ways: ${drawName}`,
    tier: "film",
    samples: info.samples,
    format: { width: W, height: H, name: "2720x1530" },
    seed: SEED,
    view: "room.v1",
    preset: HAND,
    frame: FRAME,
    takeSha256,
    lamp,
    smokeLeftOut,
    changedKeys: a.flag("changed") ?? null,
    smokeSheetOfThisTree: look.sheet,
    loadSeconds,
    drawSeconds,
    stats,
    renderer: info.renderer,
  });
  console.log(`${relative(root, out)}  ${drawSeconds.toFixed(1)} s  ${stats.triangles} triangles in ${stats.calls} draws  lamp ${JSON.stringify(lamp)}  left out ${JSON.stringify(smokeLeftOut)}`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-12)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Capture failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
