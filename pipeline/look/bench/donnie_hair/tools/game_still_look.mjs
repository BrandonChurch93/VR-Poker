#!/usr/bin/env node
// Stills of the game's page, in the game's own shader, of ONE man with a head file of mine in his place and his
// look turned to points I name (B1435 (4): the slit under Sal's left lobe is read on the game's own still from the
// seat turned to Vince, not on a still that draws back faces). The way is the faces' owner's
// (tools/faces_head_measure.mjs at 75462fa5 on agent/tripo-heads-in-game): the head file is given to the page by
// page.route (no file of the tree is written), the game is stepped 60 ticks, the man's look is written into the
// state (lookPoint, lookFromPoint, lookFromEyes, lookFromShoulders, lookFromStand, lookSince = tick - 120), the free
// camera is set and vrPoker.still("eyes") is taken.
//
//   node pipeline/look/bench/donnie_hair/tools/game_still_look.mjs --join /tmp/join --man Sal --tier rough \
//       --head <sal-head.rough.glb> --place 0,1.25,0.898 --format 1920x1080 --preset night.open --seed 1987 \
//       --shots "rest:0,1.25,0.898:0,1.20,-0.859:9.6;toVince:-0.859,1.23,0:0,1.20,-0.859:9.6" --out /tmp/x/sal.rough
//   a shot is name:lookPoint:cameraAim:fov ; the picture is <out>.<name>.png, the record <out>.record.json
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf("--" + name);
  return i >= 0 && i + 1 < argv.length ? argv[i + 1] : fallback;
};
const joinDir = resolve(flag("join", "/tmp/join"));
const man = flag("man", "Sal");
const tier = flag("tier", "rough");
const preset = flag("preset", "night.open");
const seed = Number(flag("seed", "1987"));
const out = resolve(flag("out", "game_look"));
const [width, height] = flag("format", "1920x1080").split("x").map(Number);
const three = (text) => text.split(",").map(Number);
const place = three(flag("place", "0,1.25,0.898"));
const head = flag("head") ? resolve(flag("head")) : null;
const shots = flag("shots", "").split(";").filter(Boolean).map((s) => {
  const [name, look, aim, fov] = s.split(":");
  return { name, look: three(look), aim: three(aim), fov: Number(fov) };
});
const git = (...a) => execFileSync("git", ["-C", joinDir, ...a], { encoding: "utf8" }).trim();
const { openPage, pngOf } = await import(join(joinDir, "tools", "lib", "page.mjs"));
let code = 0;
const { page, close, consoleLines } = await openPage({ width, height, tier, seed, query: { preset } });
const asked = [];
try {
  page.on("request", (r) => { if (/-head\./.test(r.url())) asked.push(r.url().replace(/^https?:\/\/[^/]+/, "")); });
  let served = 0;
  if (head) {
    const body = readFileSync(head);
    await page.route(`**/assets/men/${man.toLowerCase()}-head.${tier}.glb`, async (route) => {
      served++;
      await route.fulfill({ status: 200, contentType: "model/gltf-binary", body });
    });
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(() => window.vrPoker.step(60));
  const made = [];
  for (const shot of shots) {
    const take = () => page.evaluate(({ man, place, shot }) => {
      const w = window.vrPoker.state();
      const m = w.men[man];
      m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
      m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
      m.lookPoint = shot.look; m.lookFromPoint = shot.look; m.lookFromEyes = shot.look;
      m.lookFromShoulders = shot.look; m.lookFromStand = shot.look; m.lookSince = w.tick - 120;
      window.vrPoker.setCamera(place, shot.aim, shot.fov);
      return { url: window.vrPoker.still("eyes"), tick: w.tick, lookAt: String(m.lookAt) };
    }, { man, place, shot });
    await take();                                    // drawn twice with a wait between, the second kept
    await new Promise((done) => setTimeout(done, 4000));
    const got = await take();
    const file = `${out}.${shot.name}.png`;
    writeFileSync(file, pngOf(got.url));
    made.push({ ...shot, file, tick: got.tick });
    console.log(`STILL ${file}`);
  }
  const lines = consoleLines || [];
  const info = await page.evaluate(() => window.vrPoker.info());
  writeFileSync(out + ".record.json", JSON.stringify({
    what: `stills of the game's page in its own shader, ${man}'s head file given by page.route, his look written into the state (tools/game_still_look.mjs)`,
    made: execFileSync("date", ["+%b %-d, %Y, %-I:%M:%S %p MT"], { encoding: "utf8", env: { ...process.env, TZ: "America/Boise" } }).trim(),
    joinTree: { commit: git("rev-parse", "--short=8", "HEAD"), changed: git("status", "--porcelain", "--untracked-files=no").split("\n").filter(Boolean) },
    headFile: head ? { man, tier, sha256: createHash("sha256").update(readFileSync(head)).digest("hex"), timesServedByRoute: served } : "the tree's own",
    headAddressesAsked: asked,
    asked: { preset, seed, tier, format: { width, height }, place, steppedTicks: 60 },
    shots: made,
    pageSaid: lines.filter((l) => !/status of 404/.test(l)),
    notFoundLines: lines.filter((l) => /status of 404/.test(l)).length,
    samples: info.samples, renderer: info.renderer, standIns: info.standIns,
  }, null, 1) + "\n");
} catch (e) {
  code = 1;
  console.error("STILL FAILED " + e.message);
  for (const l of (consoleLines || []).filter((l) => !/status of 404/.test(l)).slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
