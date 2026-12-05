#!/usr/bin/env node
// One still of the game's page with a head file of mine in Donnie's place, and a record that says what the page
// GAVE, not only what was asked (B923 (2)): a fallback the page prints ("preset=X is not usable; using Y") goes into
// the record as presetGiven, with every other line the page wrote (the 404 lines counted, and the addresses the
// page asked for and did not get, named).
//
//   node pipeline/look/bench/donnie_hair/tools/game_still.mjs --join /tmp/join --head <donnie-head.rough.glb> \
//       --view room.v1 --preset night.later --seed 1987 --tier rough --format 1920x1080 --out <file.png>
//   a free camera in place of a named view: --place x,y,z --aim x,y,z --fov degrees   (the view drawn is then "eyes")
//
// --join is a worktree of agent/whole-game (never committed to, never pushed). The page's own route is used
// (tools/lib/page.mjs: openPage, makeTake, loadTake, setCamera, still), imported from that tree, not copied.
// --head is copied over public/assets/men/donnie-head.<tier>.glb of that tree before the page is built, and the
// file that lay there is put back afterwards.
import { copyFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf("--" + name);
  return i >= 0 && i + 1 < argv.length ? argv[i + 1] : fallback;
};
const joinDir = resolve(flag("join", "/tmp/join"));
const tier = flag("tier", "rough");
const view = flag("view", "room.v1");
const frame = Number(flag("frame", "33"));
const preset = flag("preset", "night.later");
const seed = Number(flag("seed", "1987"));
const out = resolve(flag("out", "game.png"));
const [width, height] = flag("format", "1920x1080").split("x").map(Number);
const three = (text) => (text ? text.split(",").map(Number) : null);
const place = three(flag("place"));
const aim = three(flag("aim"));
const fov = flag("fov") ? Number(flag("fov")) : undefined;
const head = flag("head") ? resolve(flag("head")) : null;
const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const git = (...a) => execFileSync("git", ["-C", joinDir, ...a], { encoding: "utf8" }).trim();

const seat = join(joinDir, "public", "assets", "men", `donnie-head.${tier}.glb`);
const kept = join(tmpdir(), `game_still.kept.donnie-head.${tier}.glb`);   // outside the tree, so that nothing of mine is served or left in it
let headSha = null;
if (head) {
  if (!existsSync(kept)) copyFileSync(seat, kept);
  copyFileSync(head, seat);
  headSha = sha(head);
}
const { openPage, pngOf } = await import(join(joinDir, "tools", "lib", "page.mjs"));
let code = 0;
const opened = await openPage({ width, height, tier, seed, query: { preset } });
const { page, close, consoleLines, missing } = opened;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
  }, { preset, seed });
  if (place && aim) await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  const drawn = place && aim ? "eyes" : view;
  // drawn twice with a wait between, the second kept: the men's heads are loaded after the first drawing asks for them
  await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view: drawn, frame });
  await new Promise((done) => setTimeout(done, Number(flag("wait", "5")) * 1000));
  const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view: drawn, frame });
  writeFileSync(out, pngOf(dataUrl));
  const lines = consoleLines || [];
  const notFound = lines.filter((l) => /status of 404/.test(l)).length;
  const said = lines.filter((l) => !/status of 404/.test(l));
  // what the page fell back to, by its own words
  const repaired = {};
  for (const l of said) {
    const m = /VR Poker: (\w+)=(\S+) is not usable; using (\S+?)\.?$/.exec(l) || /(\w+)=(\S+) is not usable; using (\S+?)\.?$/.exec(l);
    if (m) repaired[m[1]] = { asked: m[2], given: m[3] };
    const v = /view (\S+) does not exist; drew (\S+?)\.?$/.exec(l);
    if (v) repaired.view = { asked: v[1], given: v[2] };
  }
  const record = {
    what: "a still of the game's page with Donnie's head file swapped for mine (tools/game_still.mjs)",
    made: execFileSync("date", ["+%b %-d, %Y, %-I:%M:%S %p MT"], { encoding: "utf8", env: { ...process.env, TZ: "America/Boise" } }).trim(),
    joinTree: { branch: "agent/whole-game", commit: git("rev-parse", "--short=8", "HEAD"), changed: git("status", "--porcelain", "--untracked-files=no").split("\n").filter(Boolean) },
    headFile: head ? { tier, sha256: headSha } : "the tree's own",
    asked: { view: drawn, preset, seed, tier, frame, format: { width, height }, place, aim, fov: fov ?? null },
    given: {
      preset: repaired.preset ? repaired.preset.given : preset,
      view: repaired.view ? repaired.view.given : drawn,
      fellBack: repaired,
      note: Object.keys(repaired).length ? "the page did NOT give what was asked: see fellBack (the page's own words are in pageSaid)" : "the page printed no fallback",
    },
    pageSaid: said,
    notFoundLines: notFound,
    addressesNotGot: missing ? [...missing] : null,
    samples: info.samples,
    renderer: info.renderer,
    standIns: info.standIns,
    stats: await page.evaluate(() => window.vrPoker.stats()),
  };
  writeFileSync(out + ".record.json", JSON.stringify(record, null, 1) + "\n");
  console.log(`STILL ${out} asked ${preset} given ${record.given.preset}; view ${record.given.view}; 404 lines ${notFound}; page said ${said.length} other lines`);
} catch (e) {
  code = 1;
  console.error("STILL FAILED " + e.message);
  for (const l of (consoleLines || []).filter((l) => !/status of 404/.test(l)).slice(-12)) console.error("  page " + l);
} finally {
  await close();
  if (head && existsSync(kept)) {
    copyFileSync(kept, seat);
    unlinkSync(kept);
  }
}
process.exit(code);
