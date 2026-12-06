#!/usr/bin/env node
// One picture strip of one action of a man's body, from the player's seat (the lead's order B520, proof).
//   node pipeline/look/bench/men_pace/strip.mjs --man Vince --action laugh [--seed 9] [--tier rough] [--steps 6] [--nth 1] [--fov 40] [--down 0.22] [--aside 0] [--cards 1] [--tag name]
// The page of the whole game is opened in capture on the named tier and the night `night.first` is played by
// the made-up player, tick by tick and undrawn, until the man begins the named action for the nth time. Then
// the frame is drawn at `steps` ticks spread evenly from the action's first tick to its last, from the seat's
// eye, aimed at the man and narrowed so that he fills the tile (`--fov`, degrees; 40 unless given: 26.28 is the
// seat's view narrowed 3 times), `--down` metres under his head's mount (0.22 unless given). Nothing else is
// changed in the page. `--aside` moves the aim that many metres along the room's z. `--cards 1` counts only the starts on which he has cards of his own in his hand (world.things:
// a card, where "man", owner his name). `--tag` is added to the files' names.
// Written to out/work/men_pace/<man>_<action>_<tier>_strip.png, with the numbers in a .json beside it and a
// record naming the commit.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const man = a.flag("man", "Vince");
const action = a.flag("action", "laugh");
const seed = Number(a.flag("seed", "9"));
const tier = a.flag("tier", "rough");
const steps = Number(a.flag("steps", "6"));
const nth = Number(a.flag("nth", "1"));
const limit = Number(a.flag("limit", "200000"));
const fovAsked = Number(a.flag("fov", "40"));
const down = Number(a.flag("down", "0.22"));
const aside = Number(a.flag("aside", "0"));
const cardsAsked = a.flag("cards", "0") === "1";
const tag = a.flag("tag", "");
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
  const got = await page.evaluate(async ({ man, action, seed, steps, nth, limit, fovAsked, down, aside, cardsAsked }) => {
    const v = window.vrPoker;
    v.reset(seed, "night.first");
    await v.ready;
    v.setAutoplay(true);
    let found = null;
    let seen = 0;
    let wasSince = -1;
    for (let i = 0; i < limit; i++) {
      const w = v.step(1);
      const s = w.men[man];
      if (s.action === action && s.actionSince !== wasSince) {
        wasSince = s.actionSince;
        const things = w.things?.list ?? [];
        const cards = things.filter((t) => t && t.kind === "card" && t.where === "man" && t.owner === man).length;
        if (cardsAsked && cards === 0) continue;
        seen += 1;
        if (seen === nth) { found = { tick: w.tick, since: s.actionSince, until: s.actionUntil, variant: s.variant, cards, line: s.lineId ?? s.lastLineId ?? null }; break; }
      }
      if (w.game.over) break;
    }
    if (!found) return { found: null };
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const V3 = scene.position.constructor;
    const lower = man.toLowerCase();
    const built = scene.getObjectByName(`${lower}.built`);
    const mount = scene.getObjectByName(`${lower}_head_mount`);
    if (!built || !mount) throw new Error(`${lower}.built or ${lower}_head_mount is not in the scene`);
    let cam = null;
    let spy = null;
    built.traverse((o) => { if (!spy && o.isSkinnedMesh && o.visible) spy = o; });
    const before = spy.onBeforeRender;
    const culled = spy.frustumCulled;
    spy.frustumCulled = false;
    spy.onBeforeRender = (_r, _s, camera) => { cam = { place: camera.getWorldPosition(new V3()).toArray(), fov: camera.fov }; };
    v.setCamera(null);
    v.still("room.v1");
    const eye = cam.place;
    const head = mount.getWorldPosition(new V3()).toArray();
    const aim = [head[0], head[1] - down, head[2] + aside];
    const fov = fovAsked;
    const tiles = [];
    const span = found.until - found.since;
    let at = found.tick;
    for (let i = 0; i < steps; i++) {
      const want = found.since + Math.round((i * (span - 1)) / (steps - 1));
      if (want > at) { v.step(want - at); at = want; }
      v.setCamera(eye, aim, fov);
      const png = v.still("room.v1");
      const s = v.state().men[man];
      const hold = scene.getObjectByName(`${lower}_hold_R`);
      tiles.push({ tick: at, sinceStart: at - found.since, action: s.action, variant: s.variant, holdR: hold ? hold.getWorldPosition(new V3()).toArray() : null, png });
    }
    v.setCamera(null);
    spy.onBeforeRender = before;
    spy.frustumCulled = culled;
    // the strip: the tiles side by side, each with its tick under it
    const one = await Promise.all(tiles.map((t) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = t.png; })));
    const w = one[0].width, h = one[0].height, cols = 3, rows = Math.ceil(tiles.length / cols), bar = 34;
    const c = document.createElement("canvas");
    c.width = cols * w;
    c.height = rows * (h + bar);
    const g = c.getContext("2d");
    g.fillStyle = "#111";
    g.fillRect(0, 0, c.width, c.height);
    g.font = "20px monospace";
    tiles.forEach((t, i) => {
      const x = (i % cols) * w, y = Math.floor(i / cols) * (h + bar);
      g.drawImage(one[i], x, y);
      g.fillStyle = "#eee";
      g.fillText(`${i + 1}/${tiles.length}  tick ${t.tick}  +${t.sinceStart} ticks  ${t.action} v${t.variant}`, x + 10, y + h + 23);
    });
    return { found, eye, aim, fov, tiles: tiles.map(({ png, ...rest }) => rest), strip: c.toDataURL("image/png") };
  }, { man, action, seed, steps, nth, limit, fovAsked, down, aside, cardsAsked });
  if (!got.found) throw new Error(`${man} did not begin "${action}" ${nth} time(s) in ${limit} ticks of night.first, seed ${seed}`);
  const drawSeconds = seconds(started);
  const name = `${man.toLowerCase()}_${action.replace(/ /g, "-")}_${tier}_strip${tag ? `_${tag}` : ""}`;
  const out = join(outDir, `${name}.png`);
  writeFileSync(out, pngOf(got.strip));
  const { strip, ...numbers } = got;
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify({ man, action, seed, tier, preset: "night.first", nth, tile: { width, height }, ...numbers }, null, 1) + "\n");
  const men = await page.evaluate(() => { const o = {}; for (const [n, v] of Object.entries(window.vrPoker.info().men ?? {})) o[n] = v; return o; });
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `${man}'s "${action}" from the seat, ${steps} steps, ${tier} tier`, tier, samples: info.samples, format: { width, height }, seed, preset: "night.first", found: got.found, loadSeconds, drawSeconds, men });
  console.log(`${relative(root, out)}: ${man} "${action}" v${got.found.variant}, cards in his hand at its start ${got.found.cards}, ticks ${got.found.since} to ${got.found.until}, ${drawSeconds.toFixed(1)} s; commit ${commitAtStart}`);
  for (const t of got.tiles) console.log(`  tick ${t.tick} (+${t.sinceStart}): ${t.action} v${t.variant}; hold R ${t.holdR ? t.holdR.map((x) => x.toFixed(3)).join(", ") : "-"}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
