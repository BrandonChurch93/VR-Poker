#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/hover_idle.mjs --out <file.png> [--tier rough] [--hover 1|0] [--preset hand.before-draw] [--size 1360x765] [--seed n --ticks n] [--at-tick n]
// The page's own code in live play (mouse hands), nothing held and no key pressed: one still from the eyes once both
// wrists stand still, the pointer never moved. --hover 1 or 0 asks the page for the idle hover on or off by its
// address (?handsHover=1 or 0, src/hands/sources/mouse.ts, HOVER.onArm); left out, the page is as it is by itself
// (on since B1256, 3). Nothing of the page is changed,
// hidden or moved. Writes the PNG and its record (both wrists' places in the room, metres).
// --down <degrees>: one still more from the seat's eye place (0, 1.2, 0.9), field of view 70, looking that many
// degrees below level toward the table (vrPoker.setCamera, set back after): it holds both sleeves at rest. It is
// written beside the first as <out less .png>_down<degrees>.png with its own record.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";
const a = args();
const out = resolve(a.flag("out", "out/work/hover/hover.png"));
const tier = a.flag("tier", "rough");
const hoverAsked = a.flag("hover", "");
const hover = hoverAsked === "" ? "as the page is" : hoverAsked === "1" ? "1" : "0";
const preset = a.flag("preset", "hand.before-draw");
const down = Number(a.flag("down", "0"));
// the picture's size, px (the 1 px checker on the sleeve is read at more sizes than one: the lead's B4141, B4167 (5))
// --ticks n (with --seed): no seat taken and no wait for still wrists: the preset is played n ticks as the page plays it
// (no mode asked) and the still is taken there (m287's own view: hand.whole, seed 1987, 2065 ticks, the cards held).
const ticksAsked = Number(a.flag("ticks", "0"));
const seedAsked = a.flag("seed", "");
// --at-tick n (live play only): once the wrists stand still the page is stepped on to the world's tick n and the stills
// are taken there, so two runs and two trees are read at one tick (the page comes ready at a tick that differs run to
// run with the time the load took: MEASURED 4661 and 4786 on film). The tick before and after each still is in the record.
const atTick = Number(a.flag("at-tick", "0"));
const size = a.flag("size", "1360x765");
const [width, height] = size.split("x").map(Number);
if (!(width > 0) || !(height > 0)) { console.error(`--size ${size}: not a width x height`); process.exit(1); }
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(dirname(out), { recursive: true });
const { page, close } = await openPage({ width, height, tier, ...(seedAsked === "" ? {} : { seed: Number(seedAsked) }), query: { ...(ticksAsked > 0 ? {} : { mode: "live" }), preset, ...(hoverAsked === "" ? {} : { handsHover: hover }) } });
let code = 0;
try {
  const idle = await page.evaluate(async ({ played, at }) => {
    const v = window.vrPoker;
    await v.ready;
    if (played > 0) {
      for (let done = 0; done < played; done += 100) v.step(Math.min(100, played - done));
      const w = v.state();
      return { ticks: played, tick: w.tick, leftWrist: w.hands.left.wrist.p, rightWrist: w.hands.right.wrist.p, leftHolds: w.hands.left.holds, rightHolds: w.hands.right.holds, watchUp: w.ui.watchUp };
    }
    v.sit();
    let ticks = 0, last = null;
    for (; ticks < 600; ticks++) {
      const w = v.step(1);
      const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
      const still = last && now.every((n, i) => Math.abs(n - last[i]) < 1e-6);
      last = now;
      if (ticks > 60 && still) break;
    }
    const stoodAt = v.state().tick;
    if (at > 0) {
      if (stoodAt > at) throw new Error(`--at-tick ${at}: the wrists stood still only at tick ${stoodAt}`);
      for (let t = stoodAt; t < at; t = v.state().tick) v.step(Math.min(100, at - t));
    }
    const w = v.state();
    return { ticks, stoodAt, tick: w.tick, leftWrist: w.hands.left.wrist.p, rightWrist: w.hands.right.wrist.p, leftHolds: w.hands.left.holds, rightHolds: w.hands.right.holds, watchUp: w.ui.watchUp };
  }, { played: ticksAsked, at: atTick });
  const shot = await page.evaluate(async () => { const before = window.vrPoker.state().tick; const png = await window.vrPoker.still("eyes"); return { png, before, after: window.vrPoker.state().tick }; });
  const eyes = shot.png;
  idle.stillTicks = [shot.before, shot.after];
  writeFileSync(out, pngOf(eyes));
  writeFileSync(out + ".record.json", JSON.stringify({ ...made, what: ticksAsked > 0 ? `the preset played ${ticksAsked} ticks as the page plays it, seed ${seedAsked === "" ? "the config's" : seedAsked}: one still from the eyes` : "live play, nothing held, no key pressed, the pointer never moved: one still from the eyes once the wrists stand still", tier, preset, format: size, handsHover: hover, idle }, null, 1));
  if (down > 0) {
    const r = (down * Math.PI) / 180;
    const shotDown = await page.evaluate(async (c) => { const before = window.vrPoker.state().tick; window.vrPoker.setCamera(c.place, c.aim, 70); const p = await window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return { png: p, before, after: window.vrPoker.state().tick }; }, { place: [0, 1.2, 0.9], aim: [0, 1.2 - Math.sin(r), 0.9 - Math.cos(r)] });
    const png = shotDown.png;
    idle.downStillTicks = [shotDown.before, shotDown.after];
    const downOut = out.replace(/\.png$/, "") + `_down${down}.png`;
    writeFileSync(downOut, pngOf(png));
    writeFileSync(downOut + ".record.json", JSON.stringify({ ...made, what: `live play, nothing held, no key pressed, the pointer never moved: one still from the seat's eye place (0, 1.2, 0.9), field of view 70, looking ${down} degrees below level toward the table, once the wrists stand still`, tier, preset, format: size, handsHover: hover, idle }, null, 1) + "\n");
  }
  console.log(`still after ${idle.ticks} ticks, tier ${tier}, hover ${hover}, right wrist ${idle.rightWrist.map((n) => n.toFixed(3)).join(" ")}, ${out}`);
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; } finally { await close(); }
process.exit(code);
