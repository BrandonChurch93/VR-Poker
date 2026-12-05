#!/usr/bin/env node
// One picture from the player's seat at 3 times the seat view's size, on one tick of a whole night: a man's
// push on the tick of its release's mark (the lead's ruling B775 (2)(b), Dec 5, 2026).
//   node pipeline/look/bench/men_pace/push_mark.mjs --man Vince --seed 2 --action raise --variant 1 --at 0.86 [--nth 1] --aim x,y,z --name vince_raise [--tier rough] [--out out/work/men_pace]
//   (or --tick <n> for a tick of the page's own night)
// The page of the whole game is opened in capture on the named tier; the night `night.first` is played by the
// made-up player, undrawn, to the tick; one still is drawn with the free camera at the seat's own eye place
// (room.v1: [0, 1.2, 0.9], upright field of view 70 degrees), aimed at --aim, with the field of view that makes
// everything 3 times as large (the way of pipeline/look/bench/shop_tools/seat3x.mjs). No text is drawn in it.
// Beside it a .json (the man's slice on that tick, where his built right hold stands, the camera) and a
// record naming the commit. It draws; it judges nothing.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const man = a.flag("man", "Vince");
const seed = Number(a.flag("seed", "2"));
const tick = Number(a.flag("tick", "0"));
const name = a.flag("name", `${man.toLowerCase()}_push`);
const tier = a.flag("tier", "rough");
const action = a.flag("action", "");
// --variant any takes his first of any variant; --at is then one share of the action for each variant, e.g. 0.8,0.86,0.81.
const variant = a.flag("variant", "0") === "any" ? -1 : Number(a.flag("variant", "0"));
const markAt = a.flag("at", "0").split(",").map(Number);
const nth = Number(a.flag("nth", "1"));
const limit = Number(a.flag("limit", "200000"));
const aim = a.flag("aim", "0,0.76,0").split(",").map(Number);
const outDir = resolve(a.flag("out", join(root, "out", "work", "men_pace")));
mkdirSync(outDir, { recursive: true });
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const width = 1280, height = 720;
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain", "--untracked-files=no").length > 0 ? "+changes" : "");
const commitAtStart = fullCommit();
const opened = now();
const { page, close } = await openPage({ width, height, tier, seed, query: { preset: "night.first" } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const got = await page.evaluate(async ({ man, seed, tick, eye, aim, fov, action, variant, markAt, nth, limit }) => {
    const v = window.vrPoker;
    v.reset(seed, "night.first");
    await v.ready;
    v.setAutoplay(true);
    let w = null;
    let at = 0;
    let skipped = -1;
    const cuts = [];
    // One tick a call. With --action the night is played to the first time the man begins that action with
    // that variant, then on to the tick of the mark: actionSince + round(at x the action's length), as
    // `marksOf` (src/scenes/sal/puppet/api.ts) counts it. The page's night is not the night of `startNight`
    // in the tests tick for tick (MEASURED Dec 5: on the page Vince stands idle on seed 2's tick 29,732, where
    // the tests' night has his raise's second release; so with steps of 1 as with steps of 500), so a tick
    // read off the tests' night is not asked of the page.
    let begun = null;
    let want = action ? null : tick;
    for (let i = 0; i < limit; i++) {
      w = v.step(1);
      at = w.tick;
      const s = w.men[man];
      if (action && want === null && s.action === action && (variant < 0 || s.variant === variant) && s.actionSince !== skipped) {
        if (nth > 1) { nth -= 1; skipped = s.actionSince; continue; }
        begun = s.actionSince;
        want = s.actionSince + Math.round((markAt[variant < 0 ? s.variant : 0] ?? markAt[0]) * (s.actionUntil - s.actionSince));
      }
      // Cut before its mark (he began another action): that one is passed over and the next is looked for.
      if (action && want !== null && s.actionSince !== begun) { cuts.push(begun); skipped = begun; begun = null; want = null; continue; }
      if (want !== null && at >= want) break;
      if (w.game.over) break;
    }
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const V3 = scene.position.constructor;
    const lower = man.toLowerCase();
    v.setCamera(eye, aim, fov);
    const png = v.still("room.v1");
    v.setCamera(null);
    const hold = scene.getObjectByName(`${lower}_hold_R`);
    const s = w.men[man];
    return { begun, cuts, markTick: want, tick: w.tick, over: w.game.over, png, hold: hold ? hold.getWorldPosition(new V3()).toArray() : null, slice: { action: s.action, variant: s.variant, args: s.args, actionSince: s.actionSince, actionUntil: s.actionUntil, busyUntil: s.busyUntil, lineId: s.lineId } };
  }, { man, seed, tick, eye: EYE, aim, fov: fov3, action, variant, markAt, nth, limit });
  const out = join(outDir, `${name}_${tier}_3x.png`);
  writeFileSync(out, pngOf(got.png));
  const camera = { place: EYE, aim, fov: fov3, times: TIMES, of: "room.v1, upright field of view 70 degrees" };
  writeFileSync(join(outDir, `${name}_${tier}_3x.json`), JSON.stringify({ man, seed, tier, preset: "night.first", asked: action ? { action, variant, at: markAt, nth } : { tick }, actionBegan: got.begun, cutBeforeTheirMark: got.cuts, markTick: got.markTick, tick: got.tick, over: got.over, slice: got.slice, builtHoldR: got.hold, camera, format: { width, height } }, null, 1) + "\n");
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `${man} on tick ${got.tick} of night.first seed ${seed} from the seat at 3 times the seat view's size, ${tier} tier`, tier, samples: info.samples, format: { width, height }, seed, preset: "night.first", tick: got.tick, camera, seconds: seconds(opened), approved: false });
  console.log(`${relative(root, out)}: ${man} tick ${got.tick} ${got.slice.action} v${got.slice.variant} (+${got.tick - got.slice.actionSince}); built hold R ${got.hold ? got.hold.map((x) => x.toFixed(3)).join(", ") : "not found"}; ${seconds(opened).toFixed(1)} s; commit ${commitAtStart}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
